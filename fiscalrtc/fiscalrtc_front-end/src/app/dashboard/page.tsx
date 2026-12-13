'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  FileCode2,
  FileSpreadsheet,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  DashboardHeader,
  DashboardSidebar,
} from '@/components/dashboard/DashboardSidebar';
import { OverviewTab } from '@/components/dashboard/OverviewTab';
import { KeysMcpTab } from '@/components/dashboard/KeysMcpTab';
import { ToolsPlaygroundTab } from '@/components/dashboard/ToolsPlaygroundTab';
import { AuditLogsTab } from '@/components/dashboard/AuditLogsTab';
import {
  AuditLogEntry,
  DashboardOverviewData,
  DashboardTab,
  DEFAULT_TOOLS_CATALOG,
  SimulatorMode,
} from '@/components/dashboard/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const TAB_TITLES: Record<DashboardTab, { title: string; subtitle: string }> = {
  overview: {
    title: 'Visão Geral Fiscal & Reforma Tributária',
    subtitle:
      'Resumo de apurações CBS/IBS, alertas preventivos em notas fiscais e área rápida para importar XMLs e planilhas.',
  },
  simulator: {
    title: 'Importar & Auditar Notas Fiscais (LC 214/2025)',
    subtitle:
      'Suba um arquivo XML (NF-e/NFS-e), importe uma planilha CSV do Excel ou simule em 4 campos e exporte o Parecer Fiscal.',
  },
  logs: {
    title: 'Histórico de Auditorias & Memórias de Cálculo',
    subtitle:
      'Registro completo de todas as notas verificadas, simulações tributárias e consultas realizadas pelo escritório.',
  },
  keys: {
    title: 'Integrações com Assistentes de IA & ERPs',
    subtitle:
      'Conecte o fiscalRTC ao Claude, ChatGPT, Antigravity (@fiscalrtc/mcp) ou integre via API REST ao seu sistema.',
  },
};

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [simulatorMode, setSimulatorMode] = useState<SimulatorMode>('xml');
  const [preloadedUpload, setPreloadedUpload] = useState<{
    mode: 'xml' | 'csv';
    content: string;
    fileName?: string;
  } | null>(null);
  const [overview, setOverview] = useState<DashboardOverviewData | null>(null);
  const [apiOnline, setApiOnline] = useState(false);
  const [runningTool, setRunningTool] = useState(false);
  const [testOutput, setTestOutput] = useState<string | null>(null);
  const [lastExecutionMeta, setLastExecutionMeta] = useState<{
    tool: string;
    status: number;
    latencyMs: number;
  } | null>(null);
  const [sessionLogs, setSessionLogs] = useState<AuditLogEntry[]>([]);

  const globalXmlInputRef = useRef<HTMLInputElement>(null);
  const globalCsvInputRef = useRef<HTMLInputElement>(null);

  const handleOpenSimulatorMode = useCallback(
    (
      mode: SimulatorMode,
      preloaded?: { mode: 'xml' | 'csv'; content: string; fileName?: string },
    ) => {
      setSimulatorMode(mode);
      if (preloaded) {
        setPreloadedUpload(preloaded);
      }
      setActiveTab('simulator');
    },
    [],
  );

  const handleTriggerQuickUpload = useCallback((mode: 'xml' | 'csv') => {
    if (mode === 'xml') {
      globalXmlInputRef.current?.click();
    } else {
      globalCsvInputRef.current?.click();
    }
  }, []);

  const handleGlobalFileSelected = async (
    file: File | undefined,
    mode: 'xml' | 'csv',
  ) => {
    if (!file) return;
    const text = await file.text();
    handleOpenSimulatorMode(mode, {
      mode,
      content: text,
      fileName: file.name,
    });
  };

  const fetchOverview = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/dashboard/overview`);
      if (res.ok) {
        const data = (await res.json()) as DashboardOverviewData;
        setOverview(data);
        setApiOnline(true);
        return;
      }
      setApiOnline(false);
    } catch {
      setApiOnline(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const userName = overview?.user?.name || 'Conta fiscalRTC';
  const userEmail = overview?.user?.email || 'escritorio@fiscalrtc.com.br';
  const rawKey = overview?.primaryKey?.rawKey || 'rtc_live_aguardando_api';
  const sandboxKey = overview?.sandboxKey?.rawKey || 'rtc_free_aguardando_api';
  const monthlyUsage = overview?.primaryKey?.monthlyUsage ?? 3420;
  const monthlyLimit = overview?.plan?.monthlyLimit ?? 10000;
  const planName = overview?.plan?.name ?? 'Pro';
  const maxSuiteUnlocked = overview?.plan?.maxSuiteUnlocked ?? 2;

  const tools = useMemo(() => {
    if (overview?.tools && overview.tools.length > 0) {
      return overview.tools;
    }
    return DEFAULT_TOOLS_CATALOG.map((t) => ({
      ...t,
      unlocked: t.suite <= maxSuiteUnlocked,
    }));
  }, [overview?.tools, maxSuiteUnlocked]);

  const unlockedToolsCount = tools.filter((t) =>
    t.unlocked !== undefined ? t.unlocked : t.suite <= maxSuiteUnlocked,
  ).length;

  const auditLogs = useMemo(() => {
    const apiLogs = overview?.auditLogs ?? [];
    return [...sessionLogs, ...apiLogs];
  }, [overview?.auditLogs, sessionLogs]);

  const handleExecuteTool = async (
    toolName: string,
    args: Record<string, unknown>,
    useBlockedFreeKey = false,
  ) => {
    const keyToUse = useBlockedFreeKey ? sandboxKey : rawKey;
    setRunningTool(true);
    const start = performance.now();

    try {
      const res = await fetch(`${API_URL}/api/mcp/call`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': keyToUse,
          'x-harness-client': 'fiscalRTC Simulador Web',
        },
        body: JSON.stringify({
          tool: toolName,
          arguments: args,
        }),
      });

      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      const data = await res.json();
      const outputText =
        data.content?.[0]?.text || JSON.stringify(data, null, 2);

      setTestOutput(outputText);
      setLastExecutionMeta({ tool: toolName, status: res.status, latencyMs });
      setSessionLogs((prev) => [
        {
          id: `session_${Date.now()}`,
          timestamp: new Date().toISOString(),
          tool: toolName,
          harnessClient: 'fiscalRTC Simulador Web',
          engineRepo:
            DEFAULT_TOOLS_CATALOG.find((t) => t.name === toolName)?.engineRepo ||
            'rtc-gateway',
          httpStatus: res.status,
          latencyMs,
          summary:
            data.summary ||
            (res.ok
              ? 'Execução concluída via Simulador Web'
              : data.errorCode || 'Bloqueado pelo Gatekeeper'),
        },
        ...prev,
      ]);
      fetchOverview();
    } catch {
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      setLastExecutionMeta({ tool: toolName, status: 503, latencyMs });
      setTestOutput(
        `// Gateway API indisponível em ${API_URL}.\n// Inicie o serviço fiscalrtc_api na porta 4000 para executar chamadas ao vivo nos motores oficiais da RFB.`,
      );
    } finally {
      setRunningTool(false);
    }
  };

  const currentHeader = TAB_TITLES[activeTab];

  return (
    <div className="h-screen overflow-hidden bg-[#F5F7FA] text-[#141E44] flex flex-col">
      {/* Hidden Global File Inputs for 1-Click Action from Sidebar & Action Toolbar */}
      <input
        ref={globalXmlInputRef}
        type="file"
        accept=".xml,text/xml,application/xml"
        onChange={(e) => handleGlobalFileSelected(e.target.files?.[0], 'xml')}
        className="hidden"
      />
      <input
        ref={globalCsvInputRef}
        type="file"
        accept=".csv,.txt,text/csv"
        onChange={(e) => handleGlobalFileSelected(e.target.files?.[0], 'csv')}
        className="hidden"
      />

      {/* GMAIL-STYLE INTEGRATED TOP HEADER (Hamburger + Brand + Omnibox Search + Account on Right) */}
      <DashboardHeader
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSimulatorMode={handleOpenSimulatorMode}
        userName={userName}
        userEmail={userEmail}
        planName={planName}
        monthlyUsage={monthlyUsage}
        monthlyLimit={monthlyLimit}
        unlockedToolsCount={unlockedToolsCount}
        totalToolsCount={tools.length}
        apiOnline={apiOnline}
        onRefresh={fetchOverview}
        tools={tools}
        auditLogs={auditLogs}
      />

      {/* INTEGRATED BODY: Collapsible Sidebar + Rounded White Workspace Container */}
      <div className="flex-1 flex flex-col lg:flex-row min-w-0 min-h-0 overflow-hidden">
        <DashboardSidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenSimulatorMode={handleOpenSimulatorMode}
          onTriggerQuickUpload={handleTriggerQuickUpload}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          userName={userName}
          userEmail={userEmail}
          planName={planName}
          unlockedToolsCount={unlockedToolsCount}
          totalToolsCount={tools.length}
          logsCount={auditLogs.length}
          alertsCount={4}
          apiOnline={apiOnline}
        />

        <div className="flex-1 px-3 pb-3.5 lg:pr-3.5 lg:pl-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          <main className="flex-1 flex flex-col w-full min-h-0 bg-white rounded-[20px] border border-[#E2E8F0] shadow-[0_8px_30px_rgba(20,30,68,0.05)] overflow-hidden">
            {/* GMAIL-STYLE TOP ACTION BAR ("Parte de Ação" inside the Workspace Card) */}
            <div className="shrink-0 px-4 md:px-7 py-2.5 bg-[#FCFDFE] border-b border-[#E6ECF5] flex flex-wrap items-center justify-between gap-3">
              {/* Left Action Cluster: Quick Actions + Refresh */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={fetchOverview}
                  title="Sincronizar dados e tabelas RFB"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#475569] hover:text-[#141E44] hover:bg-[#E9EEF6] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>

                <span className="h-4 w-[1px] bg-[#E2E8F0] mx-0.5 hidden sm:inline-block" />

                <button
                  type="button"
                  onClick={() => handleTriggerQuickUpload('xml')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EEF2FA] hover:bg-[#DCE6F7] text-[#141E44] text-xs font-bold transition-colors cursor-pointer"
                >
                  <FileCode2 className="w-3.5 h-3.5 text-[#141E44]" />
                  <span>Subir XML</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTriggerQuickUpload('csv')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FEF7E6] hover:bg-[#F9EBC8] border border-[#D4A843]/40 text-[#141E44] text-xs font-bold transition-colors cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#9A741B]" />
                  <span>Importar CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenSimulatorMode('quick')}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#F5F7FA] border border-[#D8E1EE] text-[#475569] hover:text-[#141E44] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#B4851E]" />
                  <span>Simular 4 Campos</span>
                </button>
              </div>

              {/* Right Action Cluster: Counter + Upgrade CTA */}
              <div className="flex items-center gap-2 sm:gap-3 ml-auto">
                <span className="hidden md:inline-block font-mono text-xs text-[#64748B]">
                  {monthlyUsage.toLocaleString('pt-BR')}–
                  {monthlyLimit.toLocaleString('pt-BR')} análises •{' '}
                  <strong className="text-[#141E44]">
                    {unlockedToolsCount} de {tools.length} tools
                  </strong>
                </span>

                <Link
                  href="/checkout?plan=ENTERPRISE"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#141E44] text-white text-xs font-bold hover:bg-[#1D2B5E] transition-colors"
                >
                  <span>Fazer Upgrade</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#D4A843]" />
                </Link>
              </div>
            </div>

            {/* WORKSPACE CONTENT BODY (Only this internal container scrolls) */}
            <div className="flex-1 overflow-y-auto min-h-0 p-5 md:px-9 lg:px-10 lg:py-7 flex flex-col gap-6">
              {/* Contextual Section Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E6ECF5]">
                <div className="flex flex-col gap-0.5">
                  <h1 className="text-[#141E44] text-xl md:text-2xl font-bold tracking-[-0.02em]">
                    {currentHeader.title}
                  </h1>
                  <p className="text-xs md:text-sm text-[#64748B]">
                    {currentHeader.subtitle}
                  </p>
                </div>
                {searchQuery.trim() && (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EEF2FA] border border-[#D8E2F4] text-xs text-[#141E44] w-fit">
                    <span>
                      Filtro ativo: <strong>&ldquo;{searchQuery}&rdquo;</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="font-bold text-[#64748B] hover:text-[#141E44] cursor-pointer"
                    >
                      Limpar
                    </button>
                  </div>
                )}
              </div>

              {activeTab === 'overview' && (
                <OverviewTab
                  planName={planName}
                  monthlyUsage={monthlyUsage}
                  monthlyLimit={monthlyLimit}
                  auditLogs={auditLogs}
                  onNavigateTab={setActiveTab}
                  onOpenSimulatorMode={handleOpenSimulatorMode}
                />
              )}

              {activeTab === 'simulator' && (
                <ToolsPlaygroundTab
                  tools={tools}
                  maxSuiteUnlocked={maxSuiteUnlocked}
                  runningTool={runningTool}
                  testOutput={testOutput}
                  lastExecutionMeta={lastExecutionMeta}
                  initialMode={simulatorMode}
                  externalSearchQuery={searchQuery}
                  preloadedUpload={preloadedUpload}
                  onConsumePreloadedUpload={() => setPreloadedUpload(null)}
                  onExecuteTool={handleExecuteTool}
                />
              )}

              {activeTab === 'keys' && (
                <KeysMcpTab
                  rawKey={rawKey}
                  sandboxKey={sandboxKey}
                  planName={planName}
                  apiUrl={API_URL}
                />
              )}

              {activeTab === 'logs' && (
                <AuditLogsTab
                  logs={auditLogs}
                  onRefresh={fetchOverview}
                  externalSearchQuery={searchQuery}
                />
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
