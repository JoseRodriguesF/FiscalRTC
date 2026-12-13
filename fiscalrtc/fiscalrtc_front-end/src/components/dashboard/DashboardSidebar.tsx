'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  Building2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  FileCode2,
  FileSearch,
  FileSpreadsheet,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  Lock,
  Menu,
  Plus,
  RefreshCw,
  ScrollText,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  AuditLogEntry,
  DashboardTab,
  DashboardTool,
  FRIENDLY_TOOL_NAMES,
  SimulatorMode,
} from './types';
import { RTCWordmarkGlyph } from '@/components/landing/AccountingSymbols';

export interface DashboardSidebarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  onOpenSimulatorMode?: (mode: SimulatorMode) => void;
  onTriggerQuickUpload?: (mode: 'xml' | 'csv') => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  userName: string;
  userEmail: string;
  planName: string;
  unlockedToolsCount: number;
  totalToolsCount: number;
  logsCount?: number;
  alertsCount?: number;
  apiOnline: boolean;
}

export interface DashboardHeaderProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  onOpenSimulatorMode: (mode: SimulatorMode) => void;
  userName: string;
  userEmail: string;
  planName: string;
  monthlyUsage: number;
  monthlyLimit: number;
  unlockedToolsCount: number;
  totalToolsCount: number;
  apiOnline: boolean;
  onRefresh: () => void;
  tools: DashboardTool[];
  auditLogs: AuditLogEntry[];
}

const PRIMARY_NAV: {
  id: DashboardTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: 'alerts' | 'xml' | 'logs' | 'tools';
}[] = [
  {
    id: 'overview',
    label: 'Visão Geral Fiscal',
    icon: LayoutDashboard,
    badgeKey: 'alerts',
  },
  {
    id: 'simulator',
    label: 'Importar & Auditar Notas',
    icon: UploadCloud,
    badgeKey: 'xml',
  },
  {
    id: 'logs',
    label: 'Histórico de Auditorias',
    icon: ScrollText,
    badgeKey: 'logs',
  },
  {
    id: 'keys',
    label: 'Integrações IA & ERP',
    icon: KeyRound,
    badgeKey: 'tools',
  },
];

const UPCOMING_ROADMAP = [
  { label: 'Captura DF-e & SPED (A1)', phase: 'R2.0', icon: FileSearch },
  { label: 'Multi-CNPJ & Obrigações', phase: 'R2.0', icon: Building2 },
  { label: 'Pareceres & Export ERPs', phase: 'R3.0', icon: Share2 },
];

const QUICK_NCM_SUGGESTIONS = [
  {
    code: 'NCM 2203.00.00',
    title: 'Cerveja de malte — Incidência Imposto Seletivo (IS)',
    mode: 'xml' as SimulatorMode,
  },
  {
    code: 'cClassTrib 200003',
    title: 'Cesta Básica Nacional — Alíquota Zero CBS/IBS (LC 214/2025)',
    mode: 'csv' as SimulatorMode,
  },
  {
    code: 'cClassTrib 200028',
    title: 'Serviços de Saúde & Educação — Redutor Constitucional de 60%',
    mode: 'quick' as SimulatorMode,
  },
  {
    code: 'Simples Nacional B2B',
    title: 'Comparativo DAS vs. Apuração CBS/IBS por fora (Transferência de Crédito)',
    mode: 'quick' as SimulatorMode,
  },
];

export function DashboardHeader({
  collapsed,
  onToggleCollapse,
  searchQuery,
  onSearchChange,
  onSelectTab,
  onOpenSimulatorMode,
  userName,
  userEmail,
  planName,
  monthlyUsage,
  monthlyLimit,
  unlockedToolsCount,
  totalToolsCount,
  apiOnline,
  onRefresh,
  tools,
  auditLogs,
}: DashboardHeaderProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filterScope, setFilterScope] = useState<'all' | 'ncm' | 'tools' | 'logs'>('all');
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showHelpPopover, setShowHelpPopover] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const accountContainerRef = useRef<HTMLDivElement>(null);
  const helpContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
        setShowFilters(false);
      }
      if (
        accountContainerRef.current &&
        !accountContainerRef.current.contains(e.target as Node)
      ) {
        setShowAccountMenu(false);
      }
      if (
        helpContainerRef.current &&
        !helpContainerRef.current.contains(e.target as Node)
      ) {
        setShowHelpPopover(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'FR';

  const usagePercent = Math.min(
    100,
    Math.round((monthlyUsage / Math.max(1, monthlyLimit)) * 100),
  );

  const q = searchQuery.trim().toLowerCase();

  const matchedNcms =
    filterScope === 'all' || filterScope === 'ncm'
      ? QUICK_NCM_SUGGESTIONS.filter(
          (item) =>
            !q ||
            item.code.toLowerCase().includes(q) ||
            item.title.toLowerCase().includes(q),
        ).slice(0, 3)
      : [];

  const matchedTools =
    filterScope === 'all' || filterScope === 'tools'
      ? tools
          .filter(
            (t) =>
              !q ||
              t.name.toLowerCase().includes(q) ||
              t.title.toLowerCase().includes(q) ||
              t.description.toLowerCase().includes(q),
          )
          .slice(0, 4)
      : [];

  const matchedLogs =
    filterScope === 'all' || filterScope === 'logs'
      ? auditLogs
          .filter(
            (l) =>
              !q ||
              l.tool.toLowerCase().includes(q) ||
              (FRIENDLY_TOOL_NAMES[l.tool] || '').toLowerCase().includes(q) ||
              l.summary.toLowerCase().includes(q),
          )
          .slice(0, 3)
      : [];

  return (
    <header className="w-full h-16 px-3 lg:px-4 bg-[#F5F7FA] flex items-center justify-between gap-3 shrink-0 select-none z-30">
      {/* Left Zone: Hamburger Menu + Brand Logo (Gmail Integrated Header Pattern) */}
      <div
        className={`flex items-center gap-2 shrink-0 transition-all duration-200 ${
          collapsed ? 'lg:w-[60px]' : 'lg:w-[244px]'
        }`}
      >
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
          aria-label="Alternar menu lateral"
          className="w-10 h-10 rounded-full flex items-center justify-center text-[#475569] hover:text-[#141E44] hover:bg-[#E2E8F0]/75 transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link
          href="/"
          className={`flex items-center gap-2 transition-opacity ${
            collapsed ? 'lg:hidden' : 'flex'
          }`}
        >
          <span className="inline-flex items-end gap-[2.5px] text-[#141E44] text-[22px] leading-[22px] font-semibold tracking-[-0.02em] [font-family:var(--font-chakra-petch)]">
            <span>Fiscal</span>
            <RTCWordmarkGlyph
              letterColor="#141E44"
              className="w-[27px] h-[19px] mb-[3px]"
            />
          </span>
        </Link>
      </div>

      {/* Center-Left Zone: Gmail-style Integrated Search Omnibox */}
      <div className="flex-1 flex items-center justify-between gap-3 min-w-0">
        <div
          ref={searchContainerRef}
          className="relative w-full max-w-[720px]"
        >
          <div
            className={`w-full h-12 rounded-full px-4 flex items-center gap-3 transition-all ${
              searchFocused || showFilters
                ? 'bg-white shadow-[0_2px_12px_rgba(20,30,68,0.12)] border border-[#D8E1EE] rounded-t-[24px]'
                : 'bg-[#E9EEF6] hover:bg-[#E2E9F3] border border-transparent'
            }`}
          >
            <Search className="w-4 h-4 text-[#475569] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Pesquisar no fiscalRTC (NCM, cClassTrib, NF-e, ferramenta ou histórico)"
              className="w-full bg-transparent text-sm text-[#141E44] placeholder:text-[#5F6368] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                title="Limpar pesquisa"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#141E44] hover:bg-[#F1F5F9] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setShowFilters((prev) => !prev);
                setSearchFocused(true);
              }}
              title="Opções de filtro fiscal"
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                showFilters || filterScope !== 'all'
                  ? 'bg-[#141E44] text-[#D4A843]'
                  : 'text-[#475569] hover:text-[#141E44] hover:bg-[#DCE3F0]/70'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>

          {/* Search Omnibox Dropdown / Filter Panel */}
          {(searchFocused || showFilters) && (
            <div className="absolute left-0 right-0 top-[52px] bg-white rounded-[20px] border border-[#D8E1EE] shadow-[0_14px_36px_rgba(20,30,68,0.16)] p-4 flex flex-col gap-3.5 z-50">
              {/* Filter Scope Pills */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E6ECF5]">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'Tudo no fiscalRTC' },
                      { id: 'ncm', label: 'NCM & cClassTrib' },
                      { id: 'tools', label: 'Motores & Simulador (13)' },
                      { id: 'logs', label: 'Histórico de Auditorias' },
                    ] as const
                  ).map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setFilterScope(pill.id)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        filterScope === pill.id
                          ? 'bg-[#141E44] text-white font-semibold'
                          : 'bg-[#F5F7FA] text-[#475569] hover:text-[#141E44]'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[10px] text-[#64748B]">
                  LC 214/2025 • RFB
                </span>
              </div>

              {/* Quick NCM / Classification Shortcuts */}
              {matchedNcms.length > 0 && (
                <div className="flex flex-col gap-1">
                  <span className="px-2 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                    Consultas Rápidas &amp; Classificação Tributária
                  </span>
                  {matchedNcms.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        onOpenSimulatorMode(item.mode);
                        setSearchFocused(false);
                        setShowFilters(false);
                      }}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded-[10px] hover:bg-[#F5F7FA] text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UploadCloud className="w-4 h-4 text-[#141E44] shrink-0" />
                        <div className="min-w-0">
                          <span className="font-mono text-xs font-bold text-[#141E44] mr-2">
                            {item.code}
                          </span>
                          <span className="text-xs text-[#475569] truncate">
                            {item.title}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] font-semibold text-[#141E44] bg-[#EEF2FA] px-2 py-0.5 rounded shrink-0">
                        Simular →
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Matched Tools */}
              {matchedTools.length > 0 && (
                <div className="flex flex-col gap-1">
                  <span className="px-2 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                    Ferramentas &amp; Motores Oficiais RFB
                  </span>
                  {matchedTools.map((tool) => (
                    <button
                      key={tool.name}
                      type="button"
                      onClick={() => {
                        onOpenSimulatorMode('mcp');
                        setSearchFocused(false);
                        setShowFilters(false);
                      }}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded-[10px] hover:bg-[#F5F7FA] text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <KeyRound className="w-4 h-4 text-[#B4851E] shrink-0" />
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-[#141E44] block truncate">
                            {tool.title}
                          </span>
                          <span className="font-mono text-[10px] text-[#64748B] block truncate">
                            {tool.name} • {tool.description}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#FEF7E6] text-[#9A741B] font-bold shrink-0">
                        Suite 0{tool.suite}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Matched Audit Logs */}
              {matchedLogs.length > 0 && (
                <div className="flex flex-col gap-1">
                  <span className="px-2 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                    Histórico Recente de Auditorias
                  </span>
                  {matchedLogs.map((log) => (
                    <button
                      key={log.id}
                      type="button"
                      onClick={() => {
                        onSelectTab('logs');
                        setSearchFocused(false);
                        setShowFilters(false);
                      }}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded-[10px] hover:bg-[#F5F7FA] text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ScrollText className="w-4 h-4 text-[#64748B] shrink-0" />
                        <div className="min-w-0">
                          <span className="text-xs font-semibold text-[#141E44] block truncate">
                            {FRIENDLY_TOOL_NAMES[log.tool] || log.tool}
                          </span>
                          <span className="text-[11px] text-[#64748B] block truncate">
                            {log.summary}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-[#64748B] shrink-0">
                        {log.latencyMs}ms
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Zone: Status, Quick Tools & Account Profile (Gmail Top-Right Cluster) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* RFB Connection Status + Sync Button */}
          <button
            type="button"
            onClick={onRefresh}
            title={
              apiOnline
                ? 'Conectado às tabelas oficiais da Receita Federal — Clique para sincronizar'
                : 'Modo demonstração local — Clique para tentar reconectar à API'
            }
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full font-mono text-[11px] font-bold border transition-colors cursor-pointer ${
              apiOnline
                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669] hover:bg-[#D1FAE5]'
                : 'bg-white border-[#D8E1EE] text-[#475569] hover:bg-[#EEF2FA]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                apiOnline ? 'bg-[#059669]' : 'bg-[#94A3B8]'
              }`}
            />
            <span>{apiOnline ? 'RFB ATIVA' : 'LOCAL'}</span>
            <RefreshCw className="w-3 h-3 ml-0.5" />
          </button>

          {/* Help / Guia LC 214/2025 Icon Button */}
          <div ref={helpContainerRef} className="relative">
            <button
              type="button"
              onClick={() => setShowHelpPopover((prev) => !prev)}
              title="Referência Rápida LC 214/2025 & Reforma Tributária"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#475569] hover:text-[#141E44] hover:bg-[#E2E8F0]/75 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            {showHelpPopover && (
              <div className="absolute right-0 top-12 w-[310px] bg-white rounded-[16px] border border-[#D8E1EE] shadow-[0_12px_32px_rgba(20,30,68,0.15)] p-4 flex flex-col gap-3 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-[#E6ECF5]">
                  <span className="text-xs font-bold text-[#141E44]">
                    Base Legal &amp; Motores Oficiais RFB
                  </span>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#EEF2FA] text-[#141E44]">
                    LC 214/2025
                  </span>
                </div>
                <p className="text-xs text-[#64748B] leading-4">
                  O fiscalRTC executa as regras determinísticas dos 3 motores oficiais da Receita Federal (Regime Regular, Simples Nacional e DANFSe) com tabelas vigentes de 2026 a 2033.
                </p>
                <div className="flex flex-col gap-1.5 text-[11px] text-[#475569] font-mono bg-[#F8FAFD] p-2.5 rounded-[10px] border border-[#E6ECF5]">
                  <span>• 2026: 0,9% CBS + 0,1% IBS (Teste)</span>
                  <span>• 2027: CBS Plena + Imposto Seletivo</span>
                  <span>• 2029–2032: Transição ICMS/ISS</span>
                  <span>• 2033: Vigência Integral IVA Dual</span>
                </div>
              </div>
            )}
          </div>

          {/* Settings / API Keys & MCP Shortcut */}
          <button
            type="button"
            onClick={() => onSelectTab('keys')}
            title="Integrações IA, Chaves MCP & API REST"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#475569] hover:text-[#141E44] hover:bg-[#E2E8F0]/75 transition-colors cursor-pointer"
          >
            <KeyRound className="w-5 h-5" />
          </button>

          {/* AI / Quick 4-Field Simulator Shortcut (Like Gmail's Gemini Sparkle Icon) */}
          <button
            type="button"
            onClick={() => onOpenSimulatorMode('quick')}
            title="Simulação Rápida em 4 Campos (CBS/IBS & Simples)"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#B4851E] hover:text-[#141E44] hover:bg-[#FEF7E6] transition-colors cursor-pointer"
          >
            <Sparkles className="w-5 h-5" />
          </button>

          {/* Account Pill & Avatar Dropdown on the far right (Gmail Account Switcher Pattern) */}
          <div ref={accountContainerRef} className="relative ml-0.5">
            <button
              type="button"
              onClick={() => setShowAccountMenu((prev) => !prev)}
              title={`Conta fiscalRTC: ${userName} (${userEmail})`}
              className="flex items-center gap-2.5 p-1 sm:pl-2.5 sm:pr-1.5 sm:py-1 rounded-full bg-white hover:bg-[#EEF2FA] border border-[#D8E1EE] shadow-[0_1px_2px_rgba(20,30,68,0.05)] transition-colors cursor-pointer"
            >
              <div className="hidden sm:flex flex-col items-end leading-tight">
                <span className="text-xs font-bold text-[#141E44] max-w-[120px] truncate">
                  {userName}
                </span>
                <span className="font-mono text-[10px] font-bold text-[#9A741B]">
                  Plano {planName}
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#141E44] text-[#D4A843] font-mono text-xs font-bold flex items-center justify-center ring-2 ring-[#D4A843]/70 shrink-0">
                {initials}
              </div>
            </button>

            {showAccountMenu && (
              <div className="absolute right-0 top-12 w-[320px] bg-[#EEF2FA] rounded-[24px] border border-[#D8E1EE] shadow-[0_16px_40px_rgba(20,30,68,0.18)] p-4 flex flex-col gap-3.5 z-50">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-medium text-[#475569] truncate">
                    {userEmail}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAccountMenu(false)}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[#64748B] hover:bg-white/80 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Inner White Account Card (Gmail Profile Card pattern) */}
                <div className="bg-white rounded-[18px] p-4 flex flex-col items-center text-center gap-2.5 border border-[#E2E8F0]">
                  <div className="w-14 h-14 rounded-full bg-[#141E44] text-[#D4A843] font-mono text-lg font-bold flex items-center justify-center ring-4 ring-[#FEF7E6]">
                    {initials}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-base font-bold text-[#141E44]">
                      Olá, {userName}!
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#9A741B] bg-[#FEF7E6] border border-[#D4A843]/40 px-2.5 py-0.5 rounded-full w-fit mx-auto">
                      Plano {planName} • {unlockedToolsCount}/{totalToolsCount} Tools
                    </span>
                  </div>

                  {/* Quota Bar inside Account Card */}
                  <div className="w-full pt-2 mt-1 border-t border-[#F1F5F9] flex flex-col gap-1.5 text-left">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#64748B]">Franquia Mensal</span>
                      <span className="font-mono font-bold text-[#141E44]">
                        {monthlyUsage.toLocaleString('pt-BR')} /{' '}
                        {monthlyLimit.toLocaleString('pt-BR')}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#EEF2FA] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#141E44]"
                        style={{ width: `${usagePercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Account Quick Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('keys');
                      setShowAccountMenu(false);
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-l-[14px] rounded-r-[6px] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#141E44] transition-colors cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#141E44]" />
                    Chaves &amp; MCP
                  </button>
                  <Link
                    href="/checkout?plan=ENTERPRISE"
                    onClick={() => setShowAccountMenu(false)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-r-[14px] rounded-l-[6px] bg-[#141E44] hover:bg-[#1D2B5E] text-xs font-bold text-white transition-colors"
                  >
                    Upgrade
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#D4A843]" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export function DashboardSidebar({
  activeTab,
  onSelectTab,
  onOpenSimulatorMode,
  onTriggerQuickUpload,
  collapsed = false,
  userName,
  planName,
  unlockedToolsCount,
  totalToolsCount,
  logsCount = 0,
  alertsCount = 4,
}: DashboardSidebarProps) {
  const [showMore, setShowMore] = useState(true);
  const [showComposeMenu, setShowComposeMenu] = useState(false);
  const composeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        composeMenuRef.current &&
        !composeMenuRef.current.contains(e.target as Node)
      ) {
        setShowComposeMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const getBadgeValue = (
    badgeKey?: 'alerts' | 'xml' | 'logs' | 'tools',
  ): string | undefined => {
    if (badgeKey === 'alerts') return String(alertsCount);
    if (badgeKey === 'xml') return 'XML/CSV';
    if (badgeKey === 'logs') return logsCount > 0 ? String(logsCount) : undefined;
    if (badgeKey === 'tools') return `${unlockedToolsCount}/${totalToolsCount}`;
    return undefined;
  };

  return (
    <aside
      className={`w-full ${
        collapsed ? 'lg:w-[72px]' : 'lg:w-[256px]'
      } lg:h-full bg-[#F5F7FA] flex flex-col justify-between shrink-0 transition-all duration-200 select-none`}
    >
      <div className="px-2 lg:px-3 pt-1 pb-4 flex flex-col gap-3">
        {/* GMAIL-STYLE PRIMARY ACTION FAB ("Escrever" -> "Auditar Nota" keeping UploadCloud icon) */}
        <div ref={composeMenuRef} className="relative px-1">
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => {
                if (onOpenSimulatorMode) {
                  onOpenSimulatorMode('xml');
                } else {
                  onSelectTab('simulator');
                }
                setShowComposeMenu((prev) => !prev);
              }}
              title="Importar & Auditar Nota Fiscal (XML, Planilha CSV ou Simulação)"
              className={`group flex items-center justify-center gap-3.5 h-14 rounded-[16px] bg-[#D3E3FD] hover:bg-[#C2D7FA] text-[#141E44] shadow-[0_1px_3px_rgba(20,30,68,0.12)] hover:shadow-[0_4px_12px_rgba(20,30,68,0.18)] transition-all cursor-pointer ${
                collapsed ? 'w-14 px-0' : 'px-5 w-fit min-w-[172px]'
              }`}
            >
              <UploadCloud className="w-5 h-5 text-[#141E44] shrink-0" />
              {!collapsed && (
                <span className="text-sm font-bold tracking-[-0.01em] whitespace-nowrap">
                  Auditar Nota
                </span>
              )}
            </button>
          </div>

          {/* Quick Action Popover Menu from Primary Action Button */}
          {showComposeMenu && (
            <div
              className={`absolute top-16 left-1 w-[248px] bg-white rounded-[16px] border border-[#D8E1EE] shadow-[0_12px_32px_rgba(20,30,68,0.16)] p-2 flex flex-col gap-1 z-50`}
            >
              <span className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
                Ação Rápida • LC 214/2025
              </span>
              <button
                type="button"
                onClick={() => {
                  if (onTriggerQuickUpload) {
                    onTriggerQuickUpload('xml');
                  } else if (onOpenSimulatorMode) {
                    onOpenSimulatorMode('xml');
                  } else {
                    onSelectTab('simulator');
                  }
                  setShowComposeMenu(false);
                }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] hover:bg-[#F5F7FA] text-xs font-semibold text-[#141E44] text-left cursor-pointer"
              >
                <FileCode2 className="w-4 h-4 text-[#141E44] shrink-0" />
                <div>
                  <span className="block font-bold">Subir XML (NF-e / NFS-e)</span>
                  <span className="block text-[10px] text-[#64748B] font-normal">
                    Expurgo ICMS/PIS e cálculo CBS/IBS
                  </span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onTriggerQuickUpload) {
                    onTriggerQuickUpload('csv');
                  } else if (onOpenSimulatorMode) {
                    onOpenSimulatorMode('csv');
                  } else {
                    onSelectTab('simulator');
                  }
                  setShowComposeMenu(false);
                }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] hover:bg-[#F5F7FA] text-xs font-semibold text-[#141E44] text-left cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#B4851E] shrink-0" />
                <div>
                  <span className="block font-bold">Importar Planilha CSV</span>
                  <span className="block text-[10px] text-[#64748B] font-normal">
                    Auditoria em lote de NCMs
                  </span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onOpenSimulatorMode) {
                    onOpenSimulatorMode('quick');
                  } else {
                    onSelectTab('simulator');
                  }
                  setShowComposeMenu(false);
                }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] hover:bg-[#F5F7FA] text-xs font-semibold text-[#141E44] text-left cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#B4851E] shrink-0" />
                <div>
                  <span className="block font-bold">Simulação em 4 Campos</span>
                  <span className="block text-[10px] text-[#64748B] font-normal">
                    Simples Nacional vs. Regime Regular
                  </span>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* PRIMARY NAVIGATION LIST (Gmail Pill Style + Existing Dashboard Icons) */}
        <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badge = getBadgeValue(item.badgeKey);
            const hasNotificationDot =
              item.badgeKey === 'alerts' || item.badgeKey === 'xml';

            if (collapsed) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  title={item.label}
                  className={`relative mx-auto w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-[#D3E3FD] text-[#141E44] font-bold'
                      : 'text-[#475569] hover:text-[#141E44] hover:bg-[#E2E8F0]/70'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#141E44]' : 'text-[#475569]'
                    }`}
                  />
                  {hasNotificationDot && (
                    <span
                      className={`absolute top-2 right-2 w-2 h-2 rounded-full ring-2 ring-[#F5F7FA] ${
                        item.badgeKey === 'alerts'
                          ? 'bg-[#DC2626]'
                          : 'bg-[#141E44]'
                      }`}
                    />
                  )}
                </button>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center justify-between gap-2 px-4 py-2 rounded-full text-[13.5px] transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#D3E3FD] text-[#141E44] font-bold'
                    : 'text-[#334155] font-medium hover:text-[#141E44] hover:bg-[#E6ECF5]/80'
                }`}
              >
                <span className="flex items-center gap-3.5 whitespace-nowrap min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#141E44]' : 'text-[#475569]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {badge && (
                  <span
                    className={`font-mono text-[11px] shrink-0 ${
                      isActive
                        ? 'text-[#141E44] font-bold'
                        : 'text-[#475569] font-semibold'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Assinatura & Planos (Keeping CreditCard Icon) */}
          {collapsed ? (
            <Link
              href="/checkout"
              title={`Assinatura & Planos (${planName})`}
              className="mx-auto w-11 h-11 rounded-full flex items-center justify-center text-[#475569] hover:text-[#141E44] hover:bg-[#E2E8F0]/70 transition-colors shrink-0"
            >
              <CreditCard className="w-4 h-4 shrink-0" />
            </Link>
          ) : (
            <Link
              href="/checkout"
              className="flex items-center justify-between gap-2 px-4 py-2 rounded-full text-[13.5px] font-medium text-[#334155] hover:text-[#141E44] hover:bg-[#E6ECF5]/80 transition-colors shrink-0 whitespace-nowrap"
            >
              <span className="flex items-center gap-3.5">
                <CreditCard className="w-4 h-4 text-[#475569] shrink-0" />
                <span>Assinatura &amp; Planos</span>
              </span>
              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FEF7E6] border border-[#D4A843]/40 text-[#9A741B]">
                {planName}
              </span>
            </Link>
          )}

          {/* Gmail-style "Mais" / "Menos" Collapsible Toggle */}
          {collapsed ? (
            <button
              type="button"
              onClick={() => setShowMore((prev) => !prev)}
              title={showMore ? 'Menos opções' : 'Mais opções'}
              className="hidden lg:flex mx-auto w-11 h-11 rounded-full items-center justify-center text-[#475569] hover:text-[#141E44] hover:bg-[#E2E8F0]/70 transition-colors cursor-pointer"
            >
              {showMore ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowMore((prev) => !prev)}
              className="hidden lg:flex items-center gap-3.5 px-4 py-2 rounded-full text-[13.5px] font-medium text-[#334155] hover:text-[#141E44] hover:bg-[#E6ECF5]/80 transition-colors cursor-pointer"
            >
              {showMore ? (
                <ChevronUp className="w-4 h-4 text-[#475569] shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#475569] shrink-0" />
              )}
              <span>{showMore ? 'Menos' : 'Mais'}</span>
            </button>
          )}
        </nav>

        {/* GMAIL-STYLE "MARCADORES" SECTION -> "Marcadores & Releases" (Keeping FileSearch, Building2, Share2, Lock, Activity icons) */}
        {collapsed ? (
          <div className="hidden lg:flex flex-col items-center gap-1 pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => onSelectTab('simulator')}
              title="Nova Simulação / Marcadores Fiscais"
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#475569] hover:text-[#141E44] hover:bg-[#E2E8F0]/70 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            {showMore &&
              UPCOMING_ROADMAP.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.label}
                    title={`${mod.label} (${mod.phase})`}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[#94A3B8] cursor-not-allowed"
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                );
              })}
          </div>
        ) : (
          <div className="hidden lg:flex flex-col gap-1.5 pt-3">
            <div className="flex items-center justify-between px-4 py-1">
              <span className="text-sm font-semibold text-[#141E44]">
                Marcadores &amp; Releases
              </span>
              <div className="flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-[#64748B]" />
                <button
                  type="button"
                  onClick={() => onSelectTab('simulator')}
                  title="Iniciar nova simulação tributária"
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[#475569] hover:text-[#141E44] hover:bg-[#E2E8F0]/75 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showMore && (
              <>
                {UPCOMING_ROADMAP.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <div
                      key={mod.label}
                      className="flex items-center justify-between px-4 py-1.5 rounded-full text-xs text-[#64748B] hover:bg-[#E6ECF5]/50 cursor-not-allowed select-none"
                      title="Previsto no Roadmap de Inteligência Fiscal"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                        <span className="truncate">{mod.label}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-white border border-[#E2E8F0] text-[#64748B] shrink-0">
                        <Lock className="w-2.5 h-2.5" />
                        {mod.phase}
                      </span>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}
      </div>

      {/* Bottom Compact Legal Context Pill (Expanded only) */}
      {!collapsed && (
        <div className="hidden lg:flex items-center justify-between mx-3 mb-3 px-3.5 py-2.5 rounded-[14px] bg-white/80 border border-[#E2E8F0]">
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] font-bold text-[#141E44] truncate">
              Reforma Tributária
            </span>
            <span className="text-[10px] text-[#64748B] truncate">
              LC 214/2025 • {userName}
            </span>
          </div>
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EEF2FA] text-[#141E44] shrink-0">
            2026–33
          </span>
        </div>
      )}
    </aside>
  );
}
