'use client';

import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  Coins,
  Eye,
  FileText,
  HelpCircle,
  KeyRound,
  Landmark,
  LayoutDashboard,
  Menu,
  ScrollText,
  Search,
  SlidersHorizontal,
  Sparkles,
  TerminalSquare,
  TrendingUp,
  UploadCloud,
} from 'lucide-react';
import {
  AntigravityIcon as Antigravity,
  ClaudeIcon as Claude,
  CursorIcon as Cursor,
  GeminiIcon as Gemini,
  OpenAIIcon as OpenAI,
} from './HarnessIcons';
import { RTCWordmarkGlyph } from './AccountingSymbols';

const HARNESSES = [
  { name: 'Claude Desktop & Code', tag: 'Anthropic MCP', icon: Claude },
  { name: 'Google Antigravity', tag: 'Native Agent', icon: Antigravity },
  { name: 'Cursor IDE', tag: 'Dev & ERP', icon: Cursor },
  { name: 'ChatGPT & Codex', tag: 'OpenAI MCP', icon: OpenAI },
  { name: 'Google Gemini CLI', tag: 'Terminal Agent', icon: Gemini },
];

const SIDEBAR_PREVIEW_ITEMS = [
  { label: 'Visão Geral', icon: LayoutDashboard, active: true },
  { label: 'Notas Emitidas', icon: FileText, active: false },
  { label: 'Registro de CNPJ', icon: Building2, active: false },
  { label: 'Transparência Fiscal', icon: Eye, active: false },
  { label: 'Upload & Arquivos', icon: UploadCloud, active: false },
  { label: 'Chaves & MCP', icon: KeyRound, active: false },
  { label: 'Ferramentas MCP', icon: TerminalSquare, active: false },
  { label: 'Audit Log', icon: ScrollText, active: false },
];

const PREVIEW_ALERTS = [
  {
    doc: 'NF-e #001850',
    desc: 'Imposto Seletivo (IS) omitido na base ampliada da CBS',
    impact: 'R$ 840,00',
  },
  {
    doc: 'NFS-e #000419',
    desc: 'Redutor constitucional de Saúde (-60%) não aplicado no XML',
    impact: 'R$ 260,00',
  },
];

export function DashboardPreviewSection() {
  return (
    <>
      {/* Floating White Dashboard emerging right below the Hero fold and cropped flush at the bottom (AbacatePay-style) */}
      <section
        id="interface"
        className="relative w-full bg-[#141E44] pt-2 pb-0 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-[88px] flex flex-col">
          {/* Flush-bottom cropped floating shell (rounded-t only, border-b-0, cropped cleanly into the strip below) */}
          <div className="w-full rounded-t-[22px] rounded-b-none px-3 pt-2.5 pb-0 bg-[#F5F7FA] border-t-2 border-x-2 border-b-0 border-[#D4A843]/45 shadow-[0_-10px_60px_rgba(0,0,0,0.35)] overflow-hidden max-h-[470px] sm:max-h-[495px] flex flex-col gap-2">
            {/* Integrated Top Header (Gmail-style: Hamburger + Logo | Search Omnibox | Quick Tools & Account) */}
            <div className="w-full h-12 px-2 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 lg:w-[212px] shrink-0">
                <span className="w-8 h-8 rounded-full flex items-center justify-center text-[#475569] hover:bg-[#E2E8F0]/70">
                  <Menu className="w-4 h-4" />
                </span>
                <span className="inline-flex items-end gap-[1.5px] text-[#141E44] text-[17px] leading-[17px] font-semibold tracking-[-0.02em] [font-family:var(--font-chakra-petch)]">
                  <span>Fiscal</span>
                  <RTCWordmarkGlyph
                    letterColor="#141E44"
                    className="w-[20px] h-[14px] mb-[2.5px]"
                  />
                </span>
              </div>

              <div className="flex-1 flex items-center justify-between gap-3 min-w-0">
                <div className="w-full max-w-[520px] h-9 rounded-full bg-[#E9EEF6] px-3.5 flex items-center justify-between gap-2.5 text-xs text-[#5F6368]">
                  <span className="flex items-center gap-2.5 truncate">
                    <Search className="w-3.5 h-3.5 text-[#475569] shrink-0" />
                    <span className="truncate">
                      Pesquisar no fiscalRTC (NCM, cClassTrib, NF-e ou auditoria)
                    </span>
                  </span>
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#475569] shrink-0" />
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] font-mono text-[10px] font-bold text-[#059669]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                    RFB ATIVA
                  </span>
                  <span className="hidden md:flex w-7 h-7 rounded-full items-center justify-center text-[#475569]">
                    <HelpCircle className="w-4 h-4" />
                  </span>
                  <span className="hidden md:flex w-7 h-7 rounded-full items-center justify-center text-[#B4851E]">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div className="flex items-center gap-2 pl-2 pr-1 py-0.5 rounded-full bg-white border border-[#D8E1EE]">
                    <span className="hidden sm:inline text-[11px] font-bold text-[#141E44]">
                      Horizonte Tech
                    </span>
                    <span className="w-6 h-6 rounded-full bg-[#141E44] text-[#D4A843] font-mono text-[10px] font-bold flex items-center justify-center ring-2 ring-[#D4A843]/60">
                      JA
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full bg-[#F5F7FA] text-[#141E44] flex flex-col lg:flex-row gap-2.5">
              {/* Integrated Gmail-style Left Sidebar (FAB Action Button + Pill Nav with existing icons) */}
              <aside className="hidden lg:flex w-[212px] bg-[#F5F7FA] px-1.5 pt-0.5 pb-3 flex-col justify-between shrink-0">
                <div className="flex flex-col gap-3">
                  {/* Primary Action Button ("Auditar Nota" keeping UploadCloud icon) */}
                  <div className="px-1">
                    <div className="inline-flex items-center gap-2.5 h-11 px-4 rounded-[14px] bg-[#D3E3FD] text-[#141E44] font-bold text-xs shadow-[0_1px_3px_rgba(20,30,68,0.12)]">
                      <UploadCloud className="w-4 h-4 text-[#141E44] shrink-0" />
                      <span>Auditar Nota</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    {SIDEBAR_PREVIEW_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.label}
                          className={`flex items-center justify-between gap-2 px-3.5 py-1.5 rounded-full text-xs ${
                            item.active
                              ? 'bg-[#D3E3FD] text-[#141E44] font-bold'
                              : 'text-[#334155] font-medium'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`w-3.5 h-3.5 shrink-0 ${
                                item.active ? 'text-[#141E44]' : 'text-[#475569]'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.active && (
                            <span className="font-mono text-[10px] font-bold text-[#141E44]">
                              4
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </aside>

              {/* Floating Pure White Main Sheet */}
              <div className="flex-1 flex flex-col min-w-0 bg-white rounded-[16px] border border-[#E6ECF5] p-6 gap-6">
                {/* Top Period Filter Pills + Action (AbacatePay-style) */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-3.5 py-1.5 rounded-full border border-[#E2E8F0] text-xs text-[#64748B]">
                      Hoje
                    </span>
                    <span className="px-3.5 py-1.5 rounded-full bg-[#141E44] text-white text-xs font-semibold">
                      Esse Mês
                    </span>
                    <span className="px-3.5 py-1.5 rounded-full border border-[#E2E8F0] text-xs text-[#64748B]">
                      Últimos 30 dias
                    </span>
                    <span className="px-3.5 py-1.5 rounded-full border border-[#E2E8F0] text-xs text-[#64748B]">
                      Personalizar
                    </span>
                  </div>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FEF7E6] border border-[#D4A843]/50 text-[#141E44] text-xs font-bold hover:bg-[#D4A843] transition-colors"
                  >
                    Abrir Dashboard ao vivo
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Big Hero Metrics Row (AbacatePay clean split) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-5 border-b border-[#E6ECF5]">
                  <div className="flex items-center justify-between gap-4 md:pr-6 md:border-r md:border-[#E6ECF5]">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-[#64748B]">
                        Faturamento Total
                      </span>
                      <div className="flex items-baseline gap-1 font-mono">
                        <span className="text-xl text-[#94A3B8] font-medium">R$</span>
                        <span className="text-3xl sm:text-4xl font-bold text-[#141E44] tracking-[-0.03em]">
                          184.500
                        </span>
                        <span className="text-sm text-[#94A3B8]">,00</span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] mt-0.5">
                        <TrendingUp className="w-3.5 h-3.5" />
                        +12,4% vs. mês anterior
                      </span>
                    </div>
                    <div className="w-12 h-12 rounded-[12px] bg-[#EEF2FA] border border-[#D8E2F4] flex items-center justify-center shrink-0">
                      <Landmark className="w-5 h-5 text-[#141E44]" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-[#64748B]">
                        Impostos Apurados (CBS + IBS + IS)
                      </span>
                      <div className="flex items-baseline gap-1 font-mono">
                        <span className="text-xl text-[#94A3B8] font-medium">R$</span>
                        <span className="text-3xl sm:text-4xl font-bold text-[#141E44] tracking-[-0.03em]">
                          14.873
                        </span>
                        <span className="text-sm text-[#94A3B8]">,32</span>
                      </div>
                      <span className="text-xs font-medium text-[#64748B] mt-0.5">
                        Alíquota efetiva média: <strong className="text-[#141E44]">8,06%</strong> (LC 214/2025)
                      </span>
                    </div>
                    <div className="w-12 h-12 rounded-[12px] bg-[#FEF7E6] border border-[#D4A843]/40 flex items-center justify-center shrink-0">
                      <Coins className="w-5 h-5 text-[#B4851E]" />
                    </div>
                  </div>
                </div>

                {/* Secondary Compact Metrics Strip (AbacatePay rounded horizontal strip) */}
                <div className="p-4 rounded-[12px] bg-[#F8FAFD] border border-[#E6ECF5] grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] text-[#64748B]">Notas Emitidas</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-lg font-bold text-[#141E44]">142</span>
                      <span className="text-[11px] font-semibold text-[#059669]">100% XSD</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] text-[#64748B]">Créditos B2B</span>
                    <span className="font-mono text-lg font-bold text-[#059669]">
                      R$ 6.410,80
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] text-[#64748B]">Incoerências</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-lg font-bold text-[#DC2626]">3</span>
                      <span className="text-[11px] font-semibold text-[#DC2626]">R$ 1.240</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] text-[#64748B]">Motores RFB</span>
                    <span className="font-mono text-lg font-bold text-[#141E44]">
                      3 / 3 Online
                    </span>
                  </div>
                </div>

                {/* Bottom Compact Row: Incoerências em Notas */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {PREVIEW_ALERTS.map((al) => (
                    <div
                      key={al.doc}
                      className="px-4 py-3 rounded-[10px] bg-white border border-[#E6ECF5] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" />
                        <div className="min-w-0">
                          <span className="font-mono text-xs font-bold text-[#141E44] block">
                            {al.doc}
                          </span>
                          <span className="text-[11px] text-[#64748B] block truncate">
                            {al.desc}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#DC2626] shrink-0">
                        {al.impact}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Leve gradiente azul na borda inferior do preview */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#141E44] via-[#141E44]/55 to-transparent z-20"
        />
      </section>

      {/* Clean Borderless MCP Integrations Strip Flush Below the Cropped Dashboard (AbacatePay-style) */}
      <section className="w-full bg-[#141E44] pt-10 pb-3 md:pt-11 md:pb-4">
        <div className="max-w-[1440px] mx-auto px-6 md:px-[88px] flex flex-col items-center gap-7">
          <span className="text-sm sm:text-[15px] font-medium text-[#E2E8F0] tracking-[-0.01em] text-center">
            Conecte nativamente via MCP nas principais ferramentas de IA
          </span>
          <div className="w-full flex flex-wrap items-center justify-center lg:justify-between gap-x-8 gap-y-5">
            {HARNESSES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.name}
                  className="flex items-center gap-3 hover:opacity-100 transition-opacity"
                >
                  <Icon size={22} className="text-[#D4A843] shrink-0" />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[14px] font-semibold text-[#F4F1EA] leading-[18px] whitespace-nowrap">
                      {item.name}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.04em] text-[#94A3B8] leading-[12px] whitespace-nowrap">
                      {item.tag}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
