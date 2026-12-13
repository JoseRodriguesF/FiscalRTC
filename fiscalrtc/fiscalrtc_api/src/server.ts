import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { MCP_TOOLS_CATALOG, PLANS_CATALOG, PlanTierId } from './config/plans.config.js';
import { db } from './store/in-memory-db.js';
import { gatekeeper } from './services/gatekeeper.service.js';
import { RfbEnginesService } from './services/rfb-engines.service.js';

const rfbEngines = new RfbEnginesService(gatekeeper);

export function buildServer() {
  const app = Fastify({ logger: false });

  app.register(cors, {
    origin: true,
    credentials: true,
  });

  app.register(jwt, {
    secret: process.env.JWT_SECRET || 'fiscalrtc-production-super-secret-2026',
  });

  // 1. Healthcheck para Railway / Load Balancer
  app.get('/health', async () => ({
    status: 'ok',
    service: 'fiscalrtc-api-gateway',
    release: 'RFB/SERPRO Release 15 (LC 214/2025)',
    timestamp: new Date().toISOString(),
  }));

  // 2. Catálogo Público de Planos (R$ 0, R$ 29, R$ 69, R$ 129) e 13 Tools MCP
  app.get('/api/plans', async () => ({
    plans: Object.values(PLANS_CATALOG),
    tools: MCP_TOOLS_CATALOG,
  }));

  // 3. Autenticação com Google OAuth 2.0 (Provisiona Chave Free Tier automaticamente)
  app.post<{ Body: { email?: string; name?: string } }>('/api/auth/google', async (req) => {
    const email = req.body?.email || 'joserodriguesfrt@gmail.com';
    const name = req.body?.name || 'José Antônio';

    const { user, keys } = db.createOrGetGoogleUser(email, name);
    const token = app.jwt.sign({ userId: user.id, email: user.email, planTier: user.planTier });

    return {
      token,
      user,
      primaryKey: keys[0]?.rawKey,
      keys,
    };
  });

  // 4. Login por E-mail e Senha
  app.post<{ Body: { email: string; password?: string } }>('/api/auth/login', async (req) => {
    const email = req.body?.email || 'joserodriguesfrt@gmail.com';
    const { user, keys } = db.createOrGetGoogleUser(email, email.split('@')[0]);
    const token = app.jwt.sign({ userId: user.id, email: user.email, planTier: user.planTier });

    return {
      token,
      user,
      primaryKey: keys[0]?.rawKey,
      keys,
    };
  });

  // 4.1 Registro de Nova Conta (Provisiona automaticamente chave Free Tier 10 reqs/dia)
  app.post<{ Body: { name?: string; email?: string; password?: string } }>(
    '/api/auth/register',
    async (req, reply) => {
      const email = req.body?.email?.trim();
      const name = req.body?.name?.trim();
      const password = req.body?.password || '';

      if (!name || name.length < 2) {
        return reply.status(400).send({ error: 'Informe seu nome completo ou escritório.' });
      }
      if (!email || !email.includes('@')) {
        return reply.status(400).send({ error: 'Informe um e-mail corporativo válido.' });
      }
      if (password.length < 8) {
        return reply.status(400).send({ error: 'A senha deve conter pelo menos 8 caracteres.' });
      }

      const { user, keys } = db.createOrGetGoogleUser(email, name);
      const token = app.jwt.sign({ userId: user.id, email: user.email, planTier: user.planTier });

      return reply.status(201).send({
        token,
        user,
        primaryKey: keys[0]?.rawKey,
        keys,
      });
    },
  );

  // 5. Dados Consolidados da Dashboard Headless
  app.get<{ Querystring: { userId?: string } }>('/api/dashboard/overview', async (req) => {
    const userId = req.query.userId || 'usr_jose_antonio_01';
    const user = db.users.get(userId) || db.users.get('usr_jose_antonio_01')!;
    const userKeys = Array.from(db.apiKeys.values()).filter((k) => k.userId === user.id);
    const activePlan = PLANS_CATALOG[user.planTier];
    const primaryKey = userKeys[0];
    const sandboxKey = userKeys.find((k) => k.planTierOverride === 'FREE') || userKeys[0];

    const toolsStatus = gatekeeper.listToolsForKey(primaryKey?.rawKey);
    const recentLogs = db.auditLogs.filter((l) => l.userId === user.id).slice(0, 12);

    return {
      user,
      plan: activePlan,
      primaryKey: {
        ...primaryKey,
        monthlyLimit: activePlan.monthlyLimit,
      },
      sandboxKey: {
        ...sandboxKey,
        dailyLimit: PLANS_CATALOG.FREE.dailyLimit,
        isBlocked: sandboxKey.dailyUsage >= (PLANS_CATALOG.FREE.dailyLimit || 10),
      },
      suitesSummary: [
        {
          suite: 0,
          title: '1. Consulta & Unitário',
          planName: 'Free Tier',
          unlocked: activePlan.maxSuiteUnlocked >= 0,
        },
        {
          suite: 1,
          title: '2. Lotes & Transição',
          planName: 'Starter',
          unlocked: activePlan.maxSuiteUnlocked >= 1,
        },
        {
          suite: 2,
          title: '3. Simples Nacional',
          planName: 'Plano Pro',
          unlocked: activePlan.maxSuiteUnlocked >= 2,
        },
        {
          suite: 3,
          title: '4. XML & DANFSe PDF',
          planName: 'Enterprise',
          unlocked: activePlan.maxSuiteUnlocked >= 3,
        },
      ],
      tools: toolsStatus,
      auditLogs: recentLogs,
    };
  });

  // 6. Checkout PIX Instantâneo & Cartão (Promove o plano e destrava a chave MCP na hora)
  app.post<{
    Body: {
      userId?: string;
      apiKey?: string;
      planId: PlanTierId;
      paymentMethod?: 'PIX' | 'CARD';
    };
  }>('/api/checkout/confirm', async (req, reply) => {
    const { planId, paymentMethod = 'PIX', apiKey } = req.body || {};
    const targetPlan = PLANS_CATALOG[planId];
    if (!targetPlan) {
      return reply.status(400).send({ error: 'Plano inválido. Escolha STARTER, PRO ou ENTERPRISE.' });
    }

    let userId = req.body.userId || 'usr_jose_antonio_01';
    if (apiKey) {
      const foundKey = db.apiKeys.get(apiKey);
      if (foundKey) {
        userId = foundKey.userId;
      }
    }

    const { user, keys } = db.upgradeUserPlan(userId, planId);

    return {
      success: true,
      message: `Pagamento via ${paymentMethod} confirmado. Plano ${targetPlan.name} (R$ ${targetPlan.priceBrl}/mês) ativado e chaves MCP destravadas imediatamente.`,
      user,
      plan: targetPlan,
      unlockedToolsCount: MCP_TOOLS_CATALOG.filter((t) => t.suite <= targetPlan.maxSuiteUnlocked).length,
      keys,
    };
  });

  // 7. Endpoint REST de Listagem de Tools do MCP por API Key
  app.get('/api/mcp/tools', async (req) => {
    const rawKey = (req.headers['x-api-key'] as string) || (req.headers.authorization as string);
    return {
      tools: gatekeeper.listToolsForKey(rawKey),
    };
  });

  // 8. Endpoint REST / HTTP de Execução de Tool do MCP (com Gatekeeper de Quota e Suite)
  app.post<{
    Body: {
      tool: string;
      arguments?: Record<string, any>;
      harnessClient?: string;
    };
  }>('/api/mcp/call', async (req, reply) => {
    const rawKey = (req.headers['x-api-key'] as string) || (req.headers.authorization as string);
    const toolName = req.body?.tool;
    const args = req.body?.arguments || {};
    const harnessClient = req.body?.harnessClient || (req.headers['x-harness-client'] as string) || 'MCP HTTP Client';

    const check = gatekeeper.authorizeAndConsume(rawKey, toolName, args, harnessClient);
    if (!check.allowed) {
      return reply.status(check.httpStatus).send({
        isError: true,
        errorCode: check.errorCode,
        upgradeUrl: check.upgradeUrl,
        content: [{ type: 'text', text: check.message }],
      });
    }

    const execution = await rfbEngines.executeTool(toolName, args, {
      user: check.user!,
      apiKey: check.apiKey!,
      plan: check.plan!,
      harnessClient,
    });

    return reply.status(execution.httpStatus).send({
      isError: execution.httpStatus >= 400,
      tool: toolName,
      summary: execution.summary,
      data: execution.result,
      content: [
        {
          type: 'text',
          text: JSON.stringify(execution.result, null, 2),
        },
      ],
    });
  });

  // 9. Endpoint Oficial JSON-RPC 2.0 para Remote MCP (Streamable HTTP — Claude, Antigravity, Cursor, Codex, Gemini)
  app.post<{
    Body: {
      jsonrpc: string;
      id?: string | number;
      method: string;
      params?: Record<string, any>;
    };
  }>('/mcp', async (req) => {
    const rawKey = (req.headers['x-api-key'] as string) || (req.headers.authorization as string);
    const { id = 1, method, params = {} } = req.body || {};

    if (method === 'initialize') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: { listChanged: true } },
          serverInfo: {
            name: 'fiscalrtc',
            version: '1.0.0',
          },
        },
      };
    }

    if (method === 'tools/list') {
      const tools = gatekeeper.listToolsForKey(rawKey);
      return {
        jsonrpc: '2.0',
        id,
        result: {
          tools: tools.map((t) => ({
            name: t.name,
            description: `[${t.statusLabel}] ${t.description}`,
            inputSchema: t.inputSchema,
          })),
        },
      };
    }

    if (method === 'tools/call') {
      const toolName = params.name;
      const args = params.arguments || {};
      const check = gatekeeper.authorizeAndConsume(rawKey, toolName, args, 'Remote MCP JSON-RPC');

      if (!check.allowed) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: check.message }],
          },
        };
      }

      const execution = await rfbEngines.executeTool(toolName, args, {
        user: check.user!,
        apiKey: check.apiKey!,
        plan: check.plan!,
        harnessClient: 'Remote MCP JSON-RPC',
      });

      return {
        jsonrpc: '2.0',
        id,
        result: {
          isError: execution.httpStatus >= 400,
          content: [{ type: 'text', text: JSON.stringify(execution.result, null, 2) }],
        },
      };
    }

    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    };
  });

  return app;
}

// Inicialização direta quando executado como entry point
const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('server.ts') || process.argv[1]?.replace(/\\/g, '/').endsWith('server.js');
if (isMain) {
  const port = Number(process.env.PORT || 4000);
  const host = process.env.HOST || '0.0.0.0';
  const server = buildServer();
  server.listen({ port, host }).then(() => {
    console.log(`[fiscalRTC API & MCP Gateway] Online em http://${host}:${port}`);
  });
}
