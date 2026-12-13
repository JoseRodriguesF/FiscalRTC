'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Coins,
  FileCode2,
  KeyRound,
  Landmark,
  LayoutDashboard,
  ScrollText,
  ShieldCheck,
  TerminalSquare,
  TrendingUp,
  UploadCloud,
} from 'lucide-react';
import { CaduceusMark } from '@/components/landing/AccountingSymbols';
import {
  AntigravityIcon,
  ClaudeIcon,
  CursorIcon,
  GeminiIcon,
  OpenAIIcon,
} from '@/components/landing/HarnessIcons';

interface SlideConfig {
  id: string;
  activeSidebarIndex: number;
  accentHeadline: string;
  darkHeadline: string;
  subtitle: string;
}

const SLIDES: SlideConfig[] = [
  {
    id: 'overview',
    activeSidebarIndex: 0,
    accentHeadline: 'Domine a Reforma Tributária,',
    darkHeadline: 'não apenas os cálculos',
    subtitle:
      'Controle CBS, IBS, Imposto Seletivo e créditos B2B num só lugar.',
  },
  {
    id: 'audit',
    activeSidebarIndex: 1,
    accentHeadline: 'Audite XMLs e planilhas CSV',
    darkHeadline: 'antes do fechamento fiscal',
    subtitle:
      'Detecte divergências de NCM, cClassTrib e redutores em segundos.',
  },
  {
    id: 'mcp',
    activeSidebarIndex: 3,
    accentHeadline: 'Conecte os motores da RFB',
    darkHeadline: 'direto na sua IA',
    subtitle:
      'Opere 13 ferramentas oficiais via MCP no Claude, Antigravity, Cursor ou ChatGPT.',
  },
];

const SIDEBAR_ICONS = [
  { icon: LayoutDashboard, label: 'Visão Geral Fiscal' },
  { icon: UploadCloud, label: 'Auditar Notas' },
  { icon: ScrollText, label: 'Histórico' },
  { icon: KeyRound, label: 'Chaves & MCP' },
  { icon: Building2, label: 'Multi-CNPJ' },
];

function OverviewPreviewCanvas() {
  return (
    <div className="flex-1 bg-white rounded-tl-[16px] border-t border-l border-[#E6ECF5] p-4 xl:p-5 flex flex-col gap-3.5 min-w-0 overflow-hidden">
      {/* Top Period Pills */}
      <div className="flex items-center gap-1.5 overflow-hidden shrink-0">
        <span className="px-2.5 py-1 rounded-full border border-[#E2E8F0] text-[10.5px] text-[#64748B] whitespace-nowrap">
          Hoje
        </span>
        <span className="px-2.5 py-1 rounded-full bg-[#141E44] text-white text-[10.5px] font-semibold whitespace-nowrap">
          Este Mês
        </span>
        <span className="px-2.5 py-1 rounded-full border border-[#E2E8F0] text-[10.5px] text-[#64748B] whitespace-nowrap">
          Últimos 30 dias
        </span>
        <span className="px-2.5 py-1 rounded-full border border-[#E2E8F0] text-[10.5px] text-[#64748B] whitespace-nowrap">
          Projeção 2027
        </span>
      </div>

      {/* Big Financial Metrics Split */}
      <div className="grid grid-cols-12 gap-3 items-center shrink-0">
        <div className="col-span-6 flex items-center justify-between gap-2 pr-3 border-r border-[#EEF2FA]">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[10.5px] font-medium text-[#64748B] truncate">
              Volume Auditado
            </span>
            <div className="flex items-baseline gap-0.5 font-mono tabular-fiscal">
              <span className="text-xs text-[#94A3B8] font-medium">R$</span>
              <span className="text-[21px] xl:text-[24px] font-bold text-[#141E44] tracking-[-0.03em]">
                184.500
              </span>
              <span className="text-[11px] text-[#94A3B8]">,00</span>
            </div>
            <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#059669]">
              <TrendingUp className="w-3 h-3" />
              +12,4%
            </span>
          </div>
          <div className="w-9 h-9 rounded-[10px] bg-[#EEF2FA] border border-[#D8E2F4] flex items-center justify-center shrink-0">
            <Landmark className="w-4 h-4 text-[#141E44]" />
          </div>
        </div>

        <div className="col-span-6 flex items-center justify-between gap-2 pl-1">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[10.5px] font-medium text-[#64748B] truncate">
              CBS + IBS + IS
            </span>
            <div className="flex items-baseline gap-0.5 font-mono tabular-fiscal">
              <span className="text-xs text-[#94A3B8] font-medium">R$</span>
              <span className="text-[21px] xl:text-[24px] font-bold text-[#141E44] tracking-[-0.03em]">
                14.873
              </span>
              <span className="text-[11px] text-[#94A3B8]">,32</span>
            </div>
            <span className="text-[10.5px] font-medium text-[#9A741B] truncate">
              Alíq. efetiva 8,06%
            </span>
          </div>
          <div className="w-9 h-9 rounded-[10px] bg-[#FEF7E6] border border-[#D4A843]/45 flex items-center justify-center shrink-0">
            <Coins className="w-4 h-4 text-[#B4851E]" />
          </div>
        </div>
      </div>

      {/* Compact Horizontal Operational KPIs Strip */}
      <div className="px-3 py-2.5 rounded-[10px] bg-[#F8FAFD] border border-[#E6ECF5] grid grid-cols-4 gap-2.5 shrink-0">
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-[9.5px] text-[#64748B] truncate">Notas Auditadas</span>
          <div className="flex items-baseline gap-1 font-mono tabular-fiscal">
            <span className="text-[13px] font-bold text-[#141E44]">142</span>
            <span className="text-[9.5px] font-semibold text-[#059669]">100%</span>
          </div>
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-[9.5px] text-[#64748B] truncate">Créditos B2B</span>
          <span className="text-[13px] font-mono font-bold text-[#059669] tabular-fiscal truncate">
            R$ 6.410
          </span>
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-[9.5px] text-[#64748B] truncate">Divergências</span>
          <div className="flex items-baseline gap-1 font-mono tabular-fiscal">
            <span className="text-[13px] font-bold text-[#DC2626]">3</span>
            <span className="text-[9.5px] font-semibold text-[#DC2626]">R$ 1,1k</span>
          </div>
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-[9.5px] text-[#64748B] truncate">Motores RFB</span>
          <span className="text-[13px] font-mono font-bold text-[#141E44] truncate">
            3/3 Online
          </span>
        </div>
      </div>

      {/* Dual Analytical Charts Row */}
      <div className="grid grid-cols-12 gap-3 flex-1 min-h-0 overflow-hidden">
        {/* Left: Area Chart — Apuração CBS/IBS */}
        <div className="col-span-7 p-3.5 rounded-[10px] bg-white border border-[#E6ECF5] flex flex-col justify-between gap-1.5 relative overflow-hidden">
          <div className="flex items-center justify-between shrink-0">
            <span className="text-[10.5px] font-semibold text-[#141E44] flex items-center gap-1.5">
              <FileCode2 className="w-3.5 h-3.5 text-[#141E44]" />
              Apuração CBS / IBS
            </span>
            <span className="font-mono text-[9.5px] text-[#64748B]">LC 214/2025</span>
          </div>

          <div className="relative flex-1 min-h-[82px] flex items-end">
            <div className="absolute left-[18%] top-[28%] z-10 px-2 py-0.5 rounded-[5px] bg-[#141E44] text-white text-[9.5px] font-mono shadow-sm whitespace-nowrap">
              142 notas <span className="text-[#D4A843]">(R$ 14,8k)</span>
            </div>

            <svg
              viewBox="0 0 260 84"
              className="w-full h-[84px] overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="fiscalAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D4A843" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#D4A843" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line x1="0" y1="16" x2="260" y2="16" stroke="#EEF2FA" strokeWidth="1" />
              <line x1="0" y1="40" x2="260" y2="40" stroke="#EEF2FA" strokeWidth="1" />
              <line x1="0" y1="64" x2="260" y2="64" stroke="#EEF2FA" strokeWidth="1" />
              <path
                d="M0 42 L36 62 L74 34 L112 58 L152 48 L192 36 L230 44 L260 28 L260 84 L0 84 Z"
                fill="url(#fiscalAreaGrad)"
              />
              <path
                d="M0 42 L36 62 L74 34 L112 58 L152 48 L192 36 L230 44 L260 28"
                fill="none"
                stroke="#B4851E"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx="74"
                cy="34"
                r="3.5"
                fill="#FFFFFF"
                stroke="#141E44"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* Right: Bar Chart — Transição 2026–2033 */}
        <div className="col-span-5 p-3.5 rounded-[10px] bg-white border border-[#E6ECF5] flex flex-col justify-between gap-1.5 overflow-hidden">
          <div className="flex items-center justify-between shrink-0">
            <span className="text-[10.5px] font-semibold text-[#141E44] flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#B4851E]" />
              Transição
            </span>
            <span className="font-mono text-[9.5px] text-[#64748B]">26–33</span>
          </div>

          <div className="flex items-end justify-between gap-1.5 flex-1 min-h-[76px] pt-1">
            {[
              { yr: '26', h: '28%', color: 'bg-[#DCE6F7]' },
              { yr: '27', h: '48%', color: 'bg-[#A8BCE6]' },
              { yr: '29', h: '64%', color: 'bg-[#5B77B8]' },
              { yr: '31', h: '80%', color: 'bg-[#293D7A]' },
              { yr: '33', h: '96%', color: 'bg-[#141E44]' },
            ].map((bar) => (
              <div
                key={bar.yr}
                className="flex-1 h-full flex flex-col items-center justify-end gap-1"
              >
                <div
                  className={`w-full rounded-t-[4px] ${bar.color}`}
                  style={{ height: bar.h }}
                />
                <span className="font-mono text-[9px] text-[#64748B]">{bar.yr}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AuditPreviewCanvas() {
  return (
    <div className="flex-1 bg-white rounded-tl-[16px] border-t border-l border-[#E6ECF5] p-4 xl:p-5 flex flex-col gap-3.5 min-w-0 overflow-hidden">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-[#141E44] text-[#D4A843] font-mono text-[9.5px] font-bold">
            AUDITOR XML / CSV
          </span>
          <span className="font-mono text-[10.5px] text-[#64748B]">
            NF-e #001850 • XSD
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] font-mono text-[9.5px] font-bold text-[#059669]">
          <ShieldCheck className="w-3 h-3" />
          RFB ATIVA
        </span>
      </div>

      {/* Classification Distribution Bars */}
      <div className="p-3.5 rounded-[10px] bg-[#F8FAFD] border border-[#E6ECF5] flex flex-col gap-2.5 shrink-0">
        <span className="text-[11px] font-bold text-[#141E44]">
          Classificação Tributária (cClassTrib • LC 214/2025)
        </span>
        {[
          {
            label: 'Tributação Integral (CST 000)',
            pct: 58,
            val: 'R$ 107.010',
            bar: 'bg-[#141E44]',
          },
          {
            label: 'Redutor 60% Saúde/Educação (CST 200)',
            pct: 24,
            val: 'R$ 44.280',
            bar: 'bg-[#D4A843]',
          },
          {
            label: 'Cesta Básica Alíquota Zero',
            pct: 12,
            val: 'R$ 22.140',
            bar: 'bg-[#059669]',
          },
        ].map((item) => (
          <div key={item.label} className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="font-medium text-[#334155] truncate">{item.label}</span>
              <span className="font-mono font-bold text-[#141E44] shrink-0">
                {item.pct}% • {item.val}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#E6ECF5] overflow-hidden">
              <div className={`h-full rounded-full ${item.bar}`} style={{ width: `${item.pct}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Preventive Alerts */}
      <div className="flex flex-col gap-2 overflow-hidden">
        <div className="p-3 rounded-[10px] bg-white border border-[#E6ECF5] flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-[7px] bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-bold text-[#141E44] block truncate">
                Imposto Seletivo (IS) omitido na base CBS
              </span>
              <span className="font-mono text-[9.5px] text-[#64748B]">
                NF-e #001850 • NCM 2203.00.00
              </span>
            </div>
          </div>
          <span className="font-mono text-[11px] font-bold text-[#DC2626] shrink-0">
            R$ 840,00
          </span>
        </div>

        <div className="p-3 rounded-[10px] bg-white border border-[#E6ECF5] flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-[7px] bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-bold text-[#141E44] block truncate">
                Crédito B2B otimizado: Regular vs. Simples
              </span>
              <span className="font-mono text-[9.5px] text-[#64748B]">
                Anexo III • Transferência integral CBS/IBS
              </span>
            </div>
          </div>
          <span className="font-mono text-[11px] font-bold text-[#059669] shrink-0">
            +R$ 3.184
          </span>
        </div>
      </div>
    </div>
  );
}

function McpPreviewCanvas() {
  return (
    <div className="flex-1 bg-white rounded-tl-[16px] border-t border-l border-[#E6ECF5] p-4 xl:p-5 flex flex-col gap-3.5 min-w-0 overflow-hidden">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <span className="text-[11.5px] font-bold text-[#141E44] flex items-center gap-1.5">
          <TerminalSquare className="w-3.5 h-3.5 text-[#B4851E]" />
          Gateway MCP &amp; Chaves de Acesso
        </span>
        <span className="font-mono text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-[#FEF7E6] border border-[#D4A843]/45 text-[#9A741B]">
          13 Tools RFB
        </span>
      </div>

      {/* Zero-Friction MCP Command Box */}
      <div className="rounded-[10px] bg-[#141E44] p-3.5 flex flex-col gap-2 text-white shrink-0">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#D4A843]">
            Conexão Instantânea (STDIO / HTTP)
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[9.5px] text-[#0ECB81]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0ECB81]" />
            Online • 14ms
          </span>
        </div>
        <div className="px-3 py-2 rounded-[7px] bg-[#0E1635] border border-[#283873] font-mono text-[11px] text-[#F4F1EA] flex items-center gap-2">
          <span className="text-[#D4A843]">$</span>
          <span className="truncate">npx @fiscalrtc/mcp --key rtc_live_98a7...f31c</span>
        </div>
      </div>

      {/* Supported Harnesses */}
      <div className="p-3 rounded-[10px] bg-[#F8FAFD] border border-[#E6ECF5] flex flex-col gap-2 shrink-0">
        <span className="text-[9.5px] font-mono uppercase tracking-wider text-[#64748B]">
          Compatível nativamente com
        </span>
        <div className="grid grid-cols-5 gap-1.5">
          {[
            { name: 'Claude', Icon: ClaudeIcon },
            { name: 'Antigravity', Icon: AntigravityIcon },
            { name: 'Cursor', Icon: CursorIcon },
            { name: 'ChatGPT', Icon: OpenAIIcon },
            { name: 'Gemini', Icon: GeminiIcon },
          ].map(({ name, Icon }) => (
            <div
              key={name}
              className="py-1.5 px-1 rounded-[7px] bg-white border border-[#E6ECF5] flex flex-col items-center gap-1"
            >
              <Icon size={15} className="text-[#141E44]" />
              <span className="text-[8.5px] font-semibold text-[#475569] truncate max-w-full">
                {name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Live MCP Execution Log */}
      <div className="flex flex-col gap-2 overflow-hidden">
        {[
          {
            tool: 'rtc_comparar_simples_vs_regular',
            meta: 'Antigravity IDE • 42 itens',
            ms: '16ms',
          },
          {
            tool: 'rtc_calcular_base_unificada',
            meta: 'Claude Desktop • NF-e Mod 55',
            ms: '14ms',
          },
        ].map((log) => (
          <div
            key={log.tool}
            className="px-3 py-2 rounded-[9px] bg-white border border-[#E6ECF5] flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <span className="font-mono text-[10.5px] font-bold text-[#141E44] block truncate">
                {log.tool}
              </span>
              <span className="text-[9.5px] text-[#64748B] block truncate">
                {log.meta}
              </span>
            </div>
            <span className="font-mono text-[9.5px] font-bold px-2 py-0.5 rounded bg-[#ECFDF5] text-[#059669] shrink-0">
              200 • {log.ms}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuthShowcasePanel() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused]);

  const current = SLIDES[activeSlide];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full h-full rounded-[24px] bg-[#F5F7FA] border border-[#E6ECF5]/80 overflow-hidden flex flex-col justify-between select-none"
    >
      {/* Subtle architectural glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#D4A843]/[0.07] blur-3xl"
      />

      {/* TOP ~68%: Floating FiscalRTC Interface Preview (strictly constrained to flex-1 min-h-0 so bottom copy NEVER clips) */}
      <div className="relative flex-1 min-h-0 pt-5 xl:pt-7 pl-6 xl:pl-8 pr-0 flex flex-col overflow-hidden">
        <div className="relative flex-1 min-h-0 flex rounded-tl-[20px] bg-[#F5F7FA] border-t border-l border-[#DCE3F0] shadow-[0_14px_40px_rgba(20,30,68,0.06)] overflow-hidden">
          {/* FiscalRTC Icon-Rail Sidebar */}
          <div className="w-[50px] xl:w-[56px] bg-[#F5F7FA] pt-3.5 pb-4 px-1.5 flex flex-col items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-[9px] bg-[#141E44] flex items-center justify-center mb-1">
              <CaduceusMark className="w-5 h-5" />
            </div>

            {SIDEBAR_ICONS.map((item, idx) => {
              const Icon = item.icon;
              const isActive = current.activeSidebarIndex === idx;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    if (idx === 0) setActiveSlide(0);
                    else if (idx === 1) setActiveSlide(1);
                    else if (idx === 3) setActiveSlide(2);
                  }}
                  title={item.label}
                  className={`w-8 h-8 rounded-[9px] flex items-center justify-center transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#D3E3FD] text-[#141E44]'
                      : 'text-[#64748B] hover:text-[#141E44] hover:bg-[#E9EEF6]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>

          {/* Active FiscalRTC Screen Content */}
          <div className="flex-1 pt-2 flex flex-col min-w-0 min-h-0 overflow-hidden">
            {activeSlide === 0 && <OverviewPreviewCanvas />}
            {activeSlide === 1 && <AuditPreviewCanvas />}
            {activeSlide === 2 && <McpPreviewCanvas />}
          </div>
        </div>

        {/* Soft Seamless Bottom Fade Mask blending mockup cleanly into copy area */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F5F7FA] via-[#F5F7FA]/90 to-transparent z-10"
        />
      </div>

      {/* BOTTOM ~32%: Value Proposition Headline + Carousel Pagination (always 100% visible) */}
      <div className="relative z-20 shrink-0 px-8 xl:px-10 pt-1 pb-7 xl:pb-8 flex flex-col items-center text-center gap-2">
        <h2 className="text-[24px] xl:text-[28px] font-bold leading-[1.15] tracking-[-0.025em] max-w-[440px]">
          <span className="block text-[#B4851E]">{current.accentHeadline}</span>
          <span className="block text-[#141E44]">{current.darkHeadline}</span>
        </h2>

        <p className="text-[13px] xl:text-[13.5px] text-[#64748B] leading-snug max-w-[390px]">
          {current.subtitle}
        </p>

        {/* Pill + Dot Pagination Indicators */}
        <div
          className="flex items-center justify-center gap-1.5 pt-2.5"
          role="tablist"
          aria-label="Funcionalidades da plataforma FiscalRTC"
        >
          {SLIDES.map((slide, idx) => {
            const isActive = idx === activeSlide;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Ver destaque ${idx + 1}: ${slide.accentHeadline}`}
                onClick={() => setActiveSlide(idx)}
                className={`h-[7px] rounded-full transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'w-6 bg-[#D4A843]'
                    : 'w-[7px] bg-[#CBD5E1] hover:bg-[#94A3B8]'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
