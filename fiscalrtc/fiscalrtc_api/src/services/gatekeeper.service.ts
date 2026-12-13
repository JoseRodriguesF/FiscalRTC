import { MCP_TOOLS_CATALOG, PLANS_CATALOG, PlanDefinition, PlanTierId } from '../config/plans.config.js';
import { db, getCurrentMonthBrt, getTodayBrt, StoredApiKey, StoredUser } from '../store/in-memory-db.js';

export interface GatekeeperCheckResult {
  allowed: boolean;
  httpStatus: number;
  errorCode?: 'INVALID_API_KEY' | 'FREE_TIER_DAILY_LIMIT' | 'MONTHLY_QUOTA_EXCEEDED' | 'PLAN_SUITE_LOCKED' | 'BATCH_LIMIT_EXCEEDED' | 'TOOL_NOT_FOUND';
  message: string;
  upgradeUrl?: string;
  user?: StoredUser;
  apiKey?: StoredApiKey;
  plan?: PlanDefinition;
}

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

export class GatekeeperService {
  /**
   * Resolve a chave de API e aplica o reset automático de contadores diários/mensais
   */
  public resolveApiKey(rawKey?: string): { user: StoredUser; apiKey: StoredApiKey; plan: PlanDefinition } | null {
    if (!rawKey) return null;
    const cleanKey = rawKey.replace(/^Bearer\s+/i, '').trim();
    const apiKey = db.apiKeys.get(cleanKey);
    if (!apiKey || !apiKey.isActive) return null;

    const user = db.users.get(apiKey.userId);
    if (!user) return null;

    const today = getTodayBrt();
    const month = getCurrentMonthBrt();

    if (apiKey.lastDailyReset !== today) {
      apiKey.dailyUsage = 0;
      apiKey.lastDailyReset = today;
    }
    if (apiKey.lastMonthlyReset !== month) {
      apiKey.monthlyUsage = 0;
      apiKey.lastMonthlyReset = month;
    }

    const effectiveTier: PlanTierId = apiKey.planTierOverride || user.planTier;
    const plan = PLANS_CATALOG[effectiveTier];

    return { user, apiKey, plan };
  }

  /**
   * Lista as 13 ferramentas MCP anotando quais estão liberadas e quais exigem upgrade
   */
  public listToolsForKey(rawKey?: string) {
    const resolved = this.resolveApiKey(rawKey);
    const maxSuite = resolved ? resolved.plan.maxSuiteUnlocked : 0;

    return MCP_TOOLS_CATALOG.map((tool) => {
      const isUnlocked = tool.suite <= maxSuite;
      const requiredPlanDef = PLANS_CATALOG[tool.requiredPlan];
      return {
        ...tool,
        isUnlocked,
        statusLabel: isUnlocked
          ? `Liberada (${requiredPlanDef.name})`
          : `Bloqueada — Requer Plano ${requiredPlanDef.name} (R$ ${requiredPlanDef.priceBrl}/mês)`,
      };
    });
  }

  /**
   * Valida se a API Key pode executar a ferramenta solicitada e contabiliza o uso
   */
  public authorizeAndConsume(
    rawKey: string | undefined,
    toolName: string,
    args: Record<string, unknown> = {},
    harnessClient = 'MCP Agent'
  ): GatekeeperCheckResult {
    const resolved = this.resolveApiKey(rawKey);
    if (!resolved) {
      return {
        allowed: false,
        httpStatus: 401,
        errorCode: 'INVALID_API_KEY',
        message:
          '⛔ [CHAVE MCP INVÁLIDA OU AUSENTE]\nEmita sua chave gratuita (10 usos/dia) com login Google em: ' +
          `${FRONTEND_URL}/login`,
      };
    }

    const { user, apiKey, plan } = resolved;
    const tool = MCP_TOOLS_CATALOG.find((t) => t.name === toolName);

    if (!tool) {
      return {
        allowed: false,
        httpStatus: 404,
        errorCode: 'TOOL_NOT_FOUND',
        message: `Ferramenta MCP '${toolName}' não encontrada no catálogo fiscalRTC.`,
      };
    }

    // `rtc_status_quota` é sempre gratuita e não consome a quota diária de 10 requisições
    if (tool.name === 'rtc_status_quota') {
      return {
        allowed: true,
        httpStatus: 200,
        message: 'OK',
        user,
        apiKey,
        plan,
      };
    }

    // 1. Verifica bloqueio do Free Tier Diário (10 requisições/dia)
    if (plan.dailyLimit !== null && apiKey.dailyUsage >= plan.dailyLimit) {
      const upgradeUrl = `${FRONTEND_URL}/checkout?key=${apiKey.rawKey}&plan=PRO`;
      this.recordAudit(user.id, apiKey.id, toolName, tool.suite, 1, 429, 2, harnessClient, 'FREE_TIER_DAILY_LIMIT', 'Limite diário 10/10 excedido no Free Tier');
      return {
        allowed: false,
        httpStatus: 429,
        errorCode: 'FREE_TIER_DAILY_LIMIT',
        upgradeUrl,
        user,
        apiKey,
        plan,
        message:
          `⛔ [LIMITE DIÁRIO DO FREE TIER ATINGIDO — 10/10 REQUISIÇÕES]\n` +
          `Sua chave gratuita (${apiKey.keyPrefix}) atingiu o limite de 10 requisições de hoje.\n\n` +
          `Para remover o bloqueio diário e liberar novas ferramentas oficiais da Receita Federal na mesma chave:\n` +
          `• Plano Starter (R$ 29/mês — ~$6): 1.500 reqs/mês + Lotes de 25 itens + Memória de Cálculo & Transição 2026–2033\n` +
          `• Plano Pro (R$ 69/mês — ~$15): 10.000 reqs/mês + Lotes de 100 itens + Simples Nacional (Fator R) & Comparador B2B\n` +
          `• Plano Enterprise (R$ 129/mês — ~$25): 50.000 reqs/mês + Lotes de 500 itens + Gerador XML, Validador XSD & DANFSe PDF\n\n` +
          `👉 Destrave agora via PIX Instantâneo em: ${upgradeUrl}`,
      };
    }

    // 2. Verifica se a ferramenta pertence a uma Suite superior ao plano atual (+1 Suite por Plano)
    if (tool.suite > plan.maxSuiteUnlocked) {
      const requiredPlan = PLANS_CATALOG[tool.requiredPlan];
      const upgradeUrl = `${FRONTEND_URL}/checkout?key=${apiKey.rawKey}&plan=${requiredPlan.id}`;
      this.recordAudit(
        user.id,
        apiKey.id,
        toolName,
        tool.suite,
        1,
        403,
        2,
        harnessClient,
        'PLAN_SUITE_LOCKED',
        `Requer Suite 0${tool.suite} (Plano ${requiredPlan.name})`
      );
      return {
        allowed: false,
        httpStatus: 403,
        errorCode: 'PLAN_SUITE_LOCKED',
        upgradeUrl,
        user,
        apiKey,
        plan,
        message:
          `🔒 [FERRAMENTA BLOQUEADA NO PLANO ${plan.name.toUpperCase()}]\n` +
          `A ferramenta '${tool.name}' (${tool.title}) pertence à Suite 0${tool.suite} e requer o Plano ${requiredPlan.name} (R$ ${requiredPlan.priceBrl}/mês).\n\n` +
          `👉 Faça o upgrade instantâneo da sua chave em: ${upgradeUrl}`,
      };
    }

    // 3. Verifica limite mensal do plano
    if (apiKey.monthlyUsage >= plan.monthlyLimit) {
      const upgradeUrl = `${FRONTEND_URL}/checkout?key=${apiKey.rawKey}&plan=ENTERPRISE`;
      return {
        allowed: false,
        httpStatus: 429,
        errorCode: 'MONTHLY_QUOTA_EXCEEDED',
        upgradeUrl,
        user,
        apiKey,
        plan,
        message: `⛔ [QUOTA MENSAL ATINGIDA (${apiKey.monthlyUsage}/${plan.monthlyLimit})]\nAmplie seu limite mensal em: ${upgradeUrl}`,
      };
    }

    // 4. Verifica limite de itens por lote (itens[])
    const itensArray = Array.isArray(args.itens) ? args.itens : [];
    const itemsCount = itensArray.length > 0 ? itensArray.length : 1;
    if (itemsCount > plan.maxItemsPerCall) {
      const upgradeUrl = `${FRONTEND_URL}/checkout?key=${apiKey.rawKey}&plan=PRO`;
      this.recordAudit(
        user.id,
        apiKey.id,
        toolName,
        tool.suite,
        itemsCount,
        422,
        2,
        harnessClient,
        'BATCH_LIMIT_EXCEEDED',
        `Lote de ${itemsCount} itens excede o limite de ${plan.maxItemsPerCall} do plano ${plan.name}`
      );
      return {
        allowed: false,
        httpStatus: 422,
        errorCode: 'BATCH_LIMIT_EXCEEDED',
        upgradeUrl,
        user,
        apiKey,
        plan,
        message:
          `⛔ [LIMITE DE ITENS POR CHAMADA EXCEDIDO]\n` +
          `Você enviou ${itemsCount} itens, mas o plano ${plan.name} permite no máximo ${plan.maxItemsPerCall} item(ns) por requisição.\n` +
          `👉 Desbloqueie lotes maiores em: ${upgradeUrl}`,
      };
    }

    // Consome 1 requisição atômica
    apiKey.dailyUsage += 1;
    apiKey.monthlyUsage += 1;
    apiKey.lastUsedAt = new Date().toISOString();
    apiKey.lastHarness = harnessClient;

    return {
      allowed: true,
      httpStatus: 200,
      message: 'OK',
      user,
      apiKey,
      plan,
    };
  }

  public recordAudit(
    userId: string,
    apiKeyId: string,
    toolName: string,
    suiteNumber: number,
    itemsCount: number,
    httpStatus: number,
    latencyMs: number,
    harnessClient: string,
    errorCode: string | undefined,
    summary: string
  ) {
    db.auditLogs.unshift({
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId,
      apiKeyId,
      toolName,
      suiteNumber,
      itemsCount,
      httpStatus,
      latencyMs,
      harnessClient,
      errorCode,
      summary,
      createdAt: new Date().toISOString(),
    });
    if (db.auditLogs.length > 100) {
      db.auditLogs.pop();
    }
  }
}

export const gatekeeper = new GatekeeperService();
