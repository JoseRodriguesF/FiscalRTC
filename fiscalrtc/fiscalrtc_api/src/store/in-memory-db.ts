import crypto from 'node:crypto';
import { PlanTierId } from '../config/plans.config.js';

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  googleId?: string;
  planTier: PlanTierId;
  createdAt: string;
}

export interface StoredApiKey {
  id: string;
  userId: string;
  rawKey: string;
  keyPrefix: string;
  keyHash: string;
  label: string;
  planTierOverride?: PlanTierId; // Permite demonstrar uma chave Sandbox Free Tier ao lado de uma chave Pro na mesma conta
  isActive: boolean;
  dailyUsage: number;
  monthlyUsage: number;
  lastDailyReset: string;
  lastMonthlyReset: string;
  lastUsedAt?: string;
  lastHarness?: string;
}

export interface StoredAuditLog {
  id: string;
  userId: string;
  apiKeyId: string;
  toolName: string;
  suiteNumber: number;
  itemsCount: number;
  httpStatus: number;
  latencyMs: number;
  harnessClient: string;
  errorCode?: string;
  summary: string;
  createdAt: string;
}

export function hashKey(rawKey: string): string {
  return crypto.createHash('sha256').update(rawKey).digest('hex');
}

export function getTodayBrt(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getCurrentMonthBrt(): string {
  return new Date().toISOString().slice(0, 7);
}

class InMemoryDatabase {
  public users = new Map<string, StoredUser>();
  public apiKeys = new Map<string, StoredApiKey>(); // key = rawKey
  public auditLogs: StoredAuditLog[] = [];

  constructor() {
    this.seedDemoAccount();
  }

  private seedDemoAccount() {
    const today = getTodayBrt();
    const month = getCurrentMonthBrt();

    const demoUser: StoredUser = {
      id: 'usr_jose_antonio_01',
      email: 'joserodriguesfrt@gmail.com',
      name: 'José Antônio',
      googleId: 'google_oauth_10928471928',
      planTier: 'PRO',
      createdAt: new Date().toISOString(),
    };

    this.users.set(demoUser.id, demoUser);

    // 1. Chave de Produção (Plano Pro Ativo - 3.420 / 10.000 reqs)
    const proRawKey = 'rtc_live_98a7c402e19b88f31c';
    this.apiKeys.set(proRawKey, {
      id: 'key_pro_01',
      userId: demoUser.id,
      rawKey: proRawKey,
      keyPrefix: 'rtc_live_98a7...f31c',
      keyHash: hashKey(proRawKey),
      label: 'Produção — Escritório & ERP',
      planTierOverride: 'PRO',
      isActive: true,
      dailyUsage: 42,
      monthlyUsage: 3420,
      lastDailyReset: today,
      lastMonthlyReset: month,
      lastUsedAt: new Date().toISOString(),
      lastHarness: 'Google Antigravity IDE',
    });

    // 2. Chave de Teste Sandbox (Free Tier - 10 / 10 reqs diárias esgotadas -> demonstra Hard-Lock HTTP 429)
    const freeLockedRawKey = 'rtc_free_12b4a901d77c41e09a';
    this.apiKeys.set(freeLockedRawKey, {
      id: 'key_free_locked_02',
      userId: demoUser.id,
      rawKey: freeLockedRawKey,
      keyPrefix: 'rtc_free_12b4...e09a',
      keyHash: hashKey(freeLockedRawKey),
      label: 'Chave de Teste (Free Tier Diário)',
      planTierOverride: 'FREE',
      isActive: true,
      dailyUsage: 10,
      monthlyUsage: 10,
      lastDailyReset: today,
      lastMonthlyReset: month,
      lastUsedAt: new Date().toISOString(),
      lastHarness: 'Claude Desktop',
    });

    // 3. Chave Free Tier com saldo disponível (7/10 reqs hoje) para testes de consumo até bloquear na 11ª
    const freeActiveRawKey = 'rtc_free_test_active_7of10';
    this.apiKeys.set(freeActiveRawKey, {
      id: 'key_free_active_03',
      userId: demoUser.id,
      rawKey: freeActiveRawKey,
      keyPrefix: 'rtc_free_test...7of10',
      keyHash: hashKey(freeActiveRawKey),
      label: 'Sandbox Free Tier (7/10 usados)',
      planTierOverride: 'FREE',
      isActive: true,
      dailyUsage: 7,
      monthlyUsage: 7,
      lastDailyReset: today,
      lastMonthlyReset: month,
      lastUsedAt: new Date().toISOString(),
      lastHarness: 'Claude Code CLI',
    });

    this.auditLogs.push(
      {
        id: 'log_01',
        userId: demoUser.id,
        apiKeyId: 'key_pro_01',
        toolName: 'rtc_comparar_simples_vs_regular',
        suiteNumber: 2,
        itemsCount: 42,
        httpStatus: 200,
        latencyMs: 16,
        harnessClient: 'Google Antigravity IDE',
        summary: '42 itens • Crédito B2B +R$ 3.184,20 (Optante Regular vs Simples)',
        createdAt: new Date(Date.now() - 120_000).toISOString(),
      },
      {
        id: 'log_02',
        userId: demoUser.id,
        apiKeyId: 'key_pro_01',
        toolName: 'rtc_calcular_base_unificada',
        suiteNumber: 1,
        itemsCount: 1,
        httpStatus: 200,
        latencyMs: 14,
        harnessClient: 'Claude Desktop (MCP)',
        summary: 'NF-e Mod 55 • Ano 2027 (RS) • PIS/COFINS expurgados',
        createdAt: new Date(Date.now() - 340_000).toISOString(),
      },
      {
        id: 'log_03',
        userId: demoUser.id,
        apiKeyId: 'key_pro_01',
        toolName: 'rtc_auditar_operacao_observabilidade',
        suiteNumber: 1,
        itemsCount: 4,
        httpStatus: 422,
        latencyMs: 18,
        harnessClient: 'Claude Code CLI',
        errorCode: 'REG-011',
        summary: 'Item #4: NCM 02013000 não vinculada à cClassTrib 200035',
        createdAt: new Date(Date.now() - 780_000).toISOString(),
      },
      {
        id: 'log_04',
        userId: demoUser.id,
        apiKeyId: 'key_free_locked_02',
        toolName: 'rtc_calcular_tributo_unitario',
        suiteNumber: 0,
        itemsCount: 1,
        httpStatus: 429,
        latencyMs: 2,
        harnessClient: 'Claude Desktop (MCP)',
        errorCode: 'FREE_TIER_DAILY_LIMIT',
        summary: 'Limite diário 10/10 atingido no Free Tier',
        createdAt: new Date(Date.now() - 1_200_000).toISOString(),
      }
    );
  }

  public createOrGetGoogleUser(email: string, name: string): { user: StoredUser; keys: StoredApiKey[] } {
    let existing = Array.from(this.users.values()).find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!existing) {
      const id = `usr_${crypto.randomBytes(6).toString('hex')}`;
      existing = {
        id,
        email,
        name,
        googleId: `google_${crypto.randomBytes(8).toString('hex')}`,
        planTier: 'FREE',
        createdAt: new Date().toISOString(),
      };
      this.users.set(id, existing);

      // Provisiona automaticamente 1 chave Free Tier (10 reqs/dia)
      const rawKey = `rtc_live_${crypto.randomBytes(10).toString('hex')}`;
      const today = getTodayBrt();
      const month = getCurrentMonthBrt();
      this.apiKeys.set(rawKey, {
        id: `key_${crypto.randomBytes(5).toString('hex')}`,
        userId: id,
        rawKey,
        keyPrefix: `${rawKey.slice(0, 13)}...${rawKey.slice(-4)}`,
        keyHash: hashKey(rawKey),
        label: 'Chave Principal MCP (Free Tier)',
        isActive: true,
        dailyUsage: 0,
        monthlyUsage: 0,
        lastDailyReset: today,
        lastMonthlyReset: month,
      });
    }

    const keys = Array.from(this.apiKeys.values()).filter((k) => k.userId === existing!.id);
    return { user: existing, keys };
  }

  public upgradeUserPlan(userId: string, newPlan: PlanTierId): { user: StoredUser; keys: StoredApiKey[] } {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }
    user.planTier = newPlan;

    // Atualiza todas as chaves do usuário para o novo plano pago e destrava qualquer bloqueio do Free Tier
    const userKeys = Array.from(this.apiKeys.values()).filter((k) => k.userId === userId);
    for (const k of userKeys) {
      k.planTierOverride = newPlan;
    }

    return { user, keys: userKeys };
  }
}

export const db = new InMemoryDatabase();
