'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Coins,
  Download,
  FileCode2,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Landmark,
  Scale,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UploadCloud,
} from 'lucide-react';
import {
  AuditLogEntry,
  DashboardTab,
  FRIENDLY_TOOL_NAMES,
  SimulatorMode,
} from './types';
import { CSV_TEMPLATE_CONTENT, downloadTextFile, SAMPLE_NFE_XML } from './fiscalParser';

interface OverviewTabProps {
  planName: string;
  monthlyUsage: number;
  monthlyLimit: number;
  auditLogs: AuditLogEntry[];
  onNavigateTab: (tab: DashboardTab) => void;
  onOpenSimulatorMode: (
    mode: SimulatorMode,
    preloaded?: { mode: 'xml' | 'csv'; content: string; fileName?: string },
  ) => void;
}

type PeriodFilter = 'today' | 'month' | '30days' | '2027';

const PERIOD_METRICS: Record<
  PeriodFilter,
  {
    label: string;
    faturamento: string;
    faturamentoCents: string;
    trend: string;
    tributosTotal: string;
    tributosCents: string;
    aliquotaEfetiva: string;
    cbsFederal: string;
    ibsEstMun: string;
    impostoSeletivo: string;
    notasAuditadas: number;
    creditosB2b: string;
    divergenciasCount: number;
    divergenciasValor: string;
  }
> = {
  today: {
    label: 'Hoje',
    faturamento: '24.800',
    faturamentoCents: ',00',
    trend: '18 notas e itens verificados hoje',
    tributosTotal: '1.984',
    tributosCents: ',00',
    aliquotaEfetiva: '8,00%',
    cbsFederal: 'R$ 712,40',
    ibsEstMun: 'R$ 1.271,60',
    impostoSeletivo: 'R$ 0,00',
    notasAuditadas: 18,
    creditosB2b: 'R$ 940,00',
    divergenciasCount: 1,
    divergenciasValor: 'R$ 260,00',
  },
  month: {
    label: 'Este Mês (Competência)',
    faturamento: '184.500',
    faturamentoCents: ',00',
    trend: '+12,4% vs. competência anterior',
    tributosTotal: '14.873',
    tributosCents: ',32',
    aliquotaEfetiva: '8,06%',
    cbsFederal: 'R$ 5.140,12',
    ibsEstMun: 'R$ 8.893,20',
    impostoSeletivo: 'R$ 840,00',
    notasAuditadas: 142,
    creditosB2b: 'R$ 6.410,80',
    divergenciasCount: 3,
    divergenciasValor: 'R$ 1.100,00',
  },
  '30days': {
    label: 'Últimos 30 dias',
    faturamento: '219.300',
    faturamentoCents: ',00',
    trend: '+15,1% em volume de documentos auditados',
    tributosTotal: '17.610',
    tributosCents: ',45',
    aliquotaEfetiva: '8,03%',
    cbsFederal: 'R$ 6.180,15',
    ibsEstMun: 'R$ 10.590,30',
    impostoSeletivo: 'R$ 840,00',
    notasAuditadas: 176,
    creditosB2b: 'R$ 7.820,50',
    divergenciasCount: 4,
    divergenciasValor: 'R$ 1.490,00',
  },
  '2027': {
    label: 'Projeção Transição 2027',
    faturamento: '2.214.000',
    faturamentoCents: ',00',
    trend: 'Simulação anualizada com expurgo PIS/COFINS',
    tributosTotal: '178.448',
    tributosCents: ',00',
    aliquotaEfetiva: '8,06%',
    cbsFederal: 'R$ 61.681,00',
    ibsEstMun: 'R$ 106.687,00',
    impostoSeletivo: 'R$ 10.080,00',
    notasAuditadas: 1680,
    creditosB2b: 'R$ 76.929,60',
    divergenciasCount: 3,
    divergenciasValor: 'R$ 13.200,00/ano',
  },
};

const FREQUENT_ALERTS = [
  {
    id: 'alert-is',
    doc: 'NF-e #001850 • NCM 2203.00.00',
    title: 'Imposto Seletivo (IS) omitido na base de CBS/IBS',
    desc: 'Bebidas alcoólicas possuem incidência de IS que integra a base de cálculo da CBS e do IBS na LC 214/2025.',
    badge: 'Diferença: R$ 840,00',
    severity: 'high' as const,
    actionLabel: 'Auditar XML Similar',
    targetMode: 'xml' as SimulatorMode,
  },
  {
    id: 'alert-saude',
    doc: 'NFS-e #000419 • Serviços de Saúde',
    title: 'Redutor Constitucional de 60% não aplicado',
    desc: 'Operação tributada à alíquota cheia (000001), mas elegível à redução de 60% em CBS/IBS (cClassTrib 200028).',
    badge: 'Economia: R$ 260,00',
    severity: 'opportunity' as const,
    actionLabel: 'Simular Redução 60%',
    targetMode: 'quick' as SimulatorMode,
  },
  {
    id: 'alert-simples',
    doc: 'Estudo Cliente B2B • Anexo III (RBT12 R$ 360k)',
    title: 'Vantagem de Crédito B2B na apuração CBS/IBS por fora',
    desc: 'Clientes pessoas jurídicas aproveitam R$ 3.184,20 a mais em créditos na opção pelo recolhimento regular vs. DAS.',
    badge: 'Crédito: +R$ 3.184,20',
    severity: 'opportunity' as const,
    actionLabel: 'Abrir Comparador Simples',
    targetMode: 'quick' as SimulatorMode,
  },
  {
    id: 'alert-ncm',
    doc: 'Lote Produtos • NCM 0201.30.00 (Carnes)',
    title: 'Classificação cClassTrib divergente da tabela RFB',
    desc: 'NCM de proteína animal exige validação de vínculo na tabela de Cesta Básica Nacional / Alíquota Zero.',
    badge: 'Revisão Preventiva',
    severity: 'high' as const,
    actionLabel: 'Validar via Planilha CSV',
    targetMode: 'csv' as SimulatorMode,
  },
];

const CLASSIFICATION_DISTRIBUTION = [
  {
    label: 'Tributação Integral Padrão (CBS + IBS)',
    code: 'CST 000 • cClassTrib 000001',
    percent: 58,
    amount: 'R$ 107.010,00',
    color: 'bg-[#141E44]',
  },
  {
    label: 'Redução de 60% (Saúde, Educação, Agro)',
    code: 'CST 200 • cClassTrib 200028',
    percent: 24,
    amount: 'R$ 44.280,00',
    color: 'bg-[#D4A843]',
  },
  {
    label: 'Cesta Básica Nacional (Alíquota Zero)',
    code: 'CST 200 • cClassTrib 200003',
    percent: 12,
    amount: 'R$ 22.140,00',
    color: 'bg-[#059669]',
  },
  {
    label: 'Imposto Seletivo (IS) & Regimes Especiais',
    code: 'Incidência Específica LC 214',
    percent: 6,
    amount: 'R$ 11.070,00',
    color: 'bg-[#DC2626]',
  },
];

const TRANSITION_TIMELINE = [
  {
    year: '2026',
    title: 'Ano-Teste (1%)',
    detail: '0,9% CBS + 0,1% IBS compensáveis com PIS/COFINS',
  },
  {
    year: '2027',
    title: 'CBS Plena + IS',
    detail: 'Extinção do PIS/COFINS e início do Imposto Seletivo',
  },
  {
    year: '2029–32',
    title: 'Transição ICMS/ISS',
    detail: 'Redução gradual de 10% a 40% do ICMS e ISS',
  },
  {
    year: '2033',
    title: 'Vigência Integral',
    detail: '100% CBS + IBS + IS (Extinção total ICMS/ISS)',
  },
];

export function OverviewTab({
  planName,
  monthlyUsage,
  monthlyLimit,
  auditLogs,
  onNavigateTab,
  onOpenSimulatorMode,
}: OverviewTabProps) {
  const [period, setPeriod] = useState<PeriodFilter>('month');
  const [isDragging, setIsDragging] = useState(false);
  const xmlInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const metrics = PERIOD_METRICS[period];
  const usagePercent = Math.min(
    100,
    Math.round((monthlyUsage / Math.max(1, monthlyLimit)) * 100),
  );
  const recentLogs = auditLogs.slice(0, 4);

  const handleFileSelected = async (
    file: File | undefined,
    forcedMode?: 'xml' | 'csv',
  ) => {
    if (!file) return;
    const text = await file.text();
    const isCsv =
      forcedMode === 'csv' ||
      file.name.toLowerCase().endsWith('.csv') ||
      file.name.toLowerCase().endsWith('.txt');
    onOpenSimulatorMode(isCsv ? 'csv' : 'xml', {
      mode: isCsv ? 'csv' : 'xml',
      content: text,
      fileName: file.name,
    });
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    await handleFileSelected(file);
  };

  return (
    <div className="flex flex-col gap-7">
      {/* 1. FILTRO DE PERÍODO + INDICADORES FISCAIS FREQUENTES */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'today', label: 'Hoje' },
                { id: 'month', label: 'Este Mês (Competência)' },
                { id: '30days', label: 'Últimos 30 dias' },
                { id: '2027', label: 'Projeção Anual 2027' },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setPeriod(pill.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs transition-colors cursor-pointer ${
                  period === pill.id
                    ? 'bg-[#141E44] text-white font-semibold shadow-sm'
                    : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#141E44]'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-[#64748B]">
            Exibindo dados consolidados de <strong className="text-[#141E44]">{metrics.label}</strong>
          </span>
        </div>

        {/* Hero Financial Metrics Split (Faturamento Auditado & Impostos Apurados) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-[#E6ECF5]">
          <div className="flex items-center justify-between gap-4 md:pr-6 md:border-r md:border-[#E6ECF5]">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#64748B]">
                Volume de Operações Auditadas ({metrics.label})
              </span>
              <div className="flex items-baseline gap-1 font-mono">
                <span className="text-xl text-[#94A3B8] font-medium">R$</span>
                <span className="text-3xl sm:text-4xl font-bold text-[#141E44] tracking-[-0.03em]">
                  {metrics.faturamento}
                </span>
                <span className="text-sm text-[#94A3B8]">
                  {metrics.faturamentoCents}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] mt-0.5">
                <TrendingUp className="w-3.5 h-3.5" />
                {metrics.trend}
              </span>
            </div>
            <div className="w-14 h-14 rounded-[14px] bg-[#EEF2FA] border border-[#D8E2F4] flex items-center justify-center shrink-0">
              <Landmark className="w-6 h-6 text-[#141E44]" />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#64748B]">
                Tributos Apurados na Reforma (CBS + IBS + IS)
              </span>
              <div className="flex items-baseline gap-1 font-mono">
                <span className="text-xl text-[#94A3B8] font-medium">R$</span>
                <span className="text-3xl sm:text-4xl font-bold text-[#141E44] tracking-[-0.03em]">
                  {metrics.tributosTotal}
                </span>
                <span className="text-sm text-[#94A3B8]">
                  {metrics.tributosCents}
                </span>
                <span className="ml-2 px-2 py-0.5 rounded bg-[#FEF7E6] border border-[#D4A843]/40 text-[11px] font-bold text-[#9A741B]">
                  Alíq. Efetiva: {metrics.aliquotaEfetiva}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#64748B] mt-0.5 font-mono">
                <span>
                  CBS: <strong className="text-[#141E44]">{metrics.cbsFederal}</strong>
                </span>
                <span>•</span>
                <span>
                  IBS: <strong className="text-[#141E44]">{metrics.ibsEstMun}</strong>
                </span>
                <span>•</span>
                <span>
                  IS: <strong className="text-[#141E44]">{metrics.impostoSeletivo}</strong>
                </span>
              </div>
            </div>
            <div className="w-14 h-14 rounded-[14px] bg-[#FEF7E6] border border-[#D4A843]/40 flex items-center justify-center shrink-0">
              <Coins className="w-6 h-6 text-[#B4851E]" />
            </div>
          </div>
        </div>

        {/* 4 Frequent Operational KPIs Strip */}
        <div className="p-4 rounded-[14px] bg-[#F8FAFD] border border-[#E6ECF5] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-3 rounded-[10px] bg-white border border-[#E6ECF5] flex flex-col gap-1">
            <span className="text-xs text-[#64748B]">
              Notas &amp; Itens Verificados
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-xl font-bold text-[#141E44]">
                {metrics.notasAuditadas}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#059669]">
                <CheckCircle2 className="w-3 h-3" />
                100% Validados
              </span>
            </div>
            <span className="text-[11px] text-[#64748B]">
              NF-e, NFC-e, NFS-e e catálogos NCM
            </span>
          </div>

          <div className="p-3 rounded-[10px] bg-white border border-[#E6ECF5] flex flex-col gap-1">
            <span className="text-xs text-[#64748B]">
              Créditos B2B &amp; Reduções
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-xl font-bold text-[#059669]">
                {metrics.creditosB2b}
              </span>
              <span className="text-[11px] font-mono font-semibold text-[#059669]">
                Economia
              </span>
            </div>
            <span className="text-[11px] text-[#64748B]">
              Cesta básica, Saúde (-60%) e Simples B2B
            </span>
          </div>

          <div className="p-3 rounded-[10px] bg-white border border-[#E6ECF5] flex flex-col gap-1">
            <span className="text-xs text-[#64748B]">
              Divergências Preventivas
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-xl font-bold text-[#DC2626]">
                {metrics.divergenciasCount} alertas
              </span>
              <span className="text-[11px] font-mono font-bold text-[#DC2626]">
                {metrics.divergenciasValor}
              </span>
            </div>
            <span className="text-[11px] text-[#64748B]">
              Incoerências de NCM, IS ou cClassTrib
            </span>
          </div>

          <div className="p-3 rounded-[10px] bg-white border border-[#E6ECF5] flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#64748B]">
                Franquia do Escritório ({planName})
              </span>
              <Link
                href="/checkout"
                className="text-[11px] font-bold text-[#B4851E] hover:underline"
              >
                Upgrade
              </Link>
            </div>
            <div className="flex items-baseline gap-1.5 font-mono">
              <span className="text-xl font-bold text-[#141E44]">
                {monthlyUsage.toLocaleString('pt-BR')}
              </span>
              <span className="text-xs text-[#64748B]">
                / {monthlyLimit.toLocaleString('pt-BR')} análises
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#EEF2FA] overflow-hidden mt-1">
              <div
                className="h-full rounded-full bg-[#141E44]"
                style={{ width: `${usagePercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. CENTRAL DE IMPORTAÇÃO RÁPIDA & TAREFAS FREQUENTES DO CONTADOR */}
      <div className="p-6 rounded-[16px] bg-[#F8FAFD] border-2 border-[#DCE3F0] flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#141E44] text-[#D4A843] font-mono text-[10px] font-bold uppercase tracking-wider">
                Ação Rápida • Zero Digitação
              </span>
              <span className="text-xs text-[#64748B]">
                Compatível com XMLs exportados do Domínio, Alterdata, Questor e SEFAZ
              </span>
            </div>
            <h2 className="text-[#141E44] text-lg font-bold">
              Subir Documentos Fiscais ou Iniciar Nova Simulação
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onOpenSimulatorMode('xml', {
                  mode: 'xml',
                  content: SAMPLE_NFE_XML,
                  fileName: 'NFe_001842_Exemplo.xml',
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-white border border-[#CBD5E1] text-xs font-semibold text-[#141E44] hover:bg-[#EEF2FA] transition-colors cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5 text-[#141E44]" />
              Testar com NF-e de Exemplo
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  'modelo-fiscalRTC-ncm.csv',
                  CSV_TEMPLATE_CONTENT,
                  'text/csv;charset=utf-8',
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-white border border-[#CBD5E1] text-xs font-semibold text-[#141E44] hover:bg-[#EEF2FA] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#141E44]" />
              Baixar Planilha Modelo (.CSV)
            </button>
          </div>
        </div>

        {/* Hidden File Inputs for Direct Upload from Overview */}
        <input
          ref={xmlInputRef}
          type="file"
          accept=".xml,text/xml,application/xml"
          onChange={(e) => handleFileSelected(e.target.files?.[0], 'xml')}
          className="hidden"
        />
        <input
          ref={csvInputRef}
          type="file"
          accept=".csv,.txt,text/csv"
          onChange={(e) => handleFileSelected(e.target.files?.[0], 'csv')}
          className="hidden"
        />

        {/* Drag & Drop Upload Box + 3 Quick Accounting Shortcuts */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Direct Upload Dropzone (5 cols) */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`xl:col-span-5 p-5 rounded-[14px] border-2 border-dashed transition-all flex flex-col justify-between gap-4 ${
              isDragging
                ? 'bg-[#EEF2FA] border-[#141E44]'
                : 'bg-white border-[#CBD5E1] hover:border-[#141E44]'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-[12px] bg-[#141E44] flex items-center justify-center shrink-0">
                <UploadCloud className="w-5 h-5 text-[#D4A843]" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-bold text-[#141E44]">
                  Arraste seu XML ou Planilha CSV aqui
                </h3>
                <p className="text-xs text-[#64748B] leading-5">
                  O sistema lê automaticamente os itens, NCMs, PIS/COFINS/ICMS atuais, sugere a classificação <strong className="text-[#141E44]">cClassTrib</strong> e calcula a CBS e o IBS.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => xmlInputRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-[8px] bg-[#141E44] text-white text-xs font-bold hover:bg-[#1D2B5E] transition-colors cursor-pointer"
              >
                <FileCode2 className="w-4 h-4 text-[#D4A843]" />
                Subir XML (NF-e / NFS-e)
              </button>
              <button
                type="button"
                onClick={() => csvInputRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-[8px] bg-[#FEF7E6] border border-[#D4A843]/50 text-[#141E44] text-xs font-bold hover:bg-[#F9EBC8] transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#9A741B]" />
                Importar Planilha CSV
              </button>
            </div>
          </div>

          {/* 3 Accounting Workflow Cards (7 cols) */}
          <div className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <button
              type="button"
              onClick={() => onOpenSimulatorMode('xml')}
              className="text-left p-4 rounded-[14px] bg-white border border-[#E2E8F0] hover:border-[#141E44] hover:shadow-sm transition-all flex flex-col justify-between gap-3 cursor-pointer group"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-[9px] bg-[#EEF2FA] flex items-center justify-center">
                    <FileText className="w-4 h-4 text-[#141E44]" />
                  </div>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#ECFDF5] text-[#059669]">
                    NF-e / NFS-e
                  </span>
                </div>
                <h3 className="text-xs font-bold text-[#141E44]">
                  Auditar Nota Fiscal &amp; Expurgar ICMS/PIS
                </h3>
                <p className="text-[11px] text-[#64748B] leading-4">
                  Cole ou envie um XML para validar alíquotas de 2026 a 2033 e emitir parecer em PDF.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#141E44] group-hover:underline">
                Ir para Auditor XML
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSimulatorMode('csv')}
              className="text-left p-4 rounded-[14px] bg-white border border-[#E2E8F0] hover:border-[#141E44] hover:shadow-sm transition-all flex flex-col justify-between gap-3 cursor-pointer group"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-[9px] bg-[#FEF7E6] flex items-center justify-center">
                    <FileSpreadsheet className="w-4 h-4 text-[#B4851E]" />
                  </div>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#FEF7E6] text-[#9A741B]">
                    LOTE EXCEL
                  </span>
                </div>
                <h3 className="text-xs font-bold text-[#141E44]">
                  Classificar Lista de NCMs &amp; Cesta Básica
                </h3>
                <p className="text-[11px] text-[#64748B] leading-4">
                  Audite o cadastro de produtos do cliente e descubra alíquota zero ou redução de 60%.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#141E44] group-hover:underline">
                Importar Planilha
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSimulatorMode('quick')}
              className="text-left p-4 rounded-[14px] bg-white border border-[#E2E8F0] hover:border-[#141E44] hover:shadow-sm transition-all flex flex-col justify-between gap-3 cursor-pointer group"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-[9px] bg-[#141E44] flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-[#D4A843]" />
                  </div>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#EEF2FA] text-[#141E44]">
                    4 CAMPOS
                  </span>
                </div>
                <h3 className="text-xs font-bold text-[#141E44]">
                  Simular NCM ou Simples vs. Regular
                </h3>
                <p className="text-[11px] text-[#64748B] leading-4">
                  Calcule CBS/IBS rapidamente por NCM ou compare DAS vs. transferência de crédito B2B.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#141E44] group-hover:underline">
                Simulação Rápida
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. PAINEL ANALÍTICO: ALERTAS NAS NOTAS + DISTRIBUIÇÃO POR CLASSIFICAÇÃO TRIBUTÁRIA */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left (7 cols): Divergências Fiscais e Oportunidades nas Notas */}
        <div className="xl:col-span-7 p-6 rounded-[14px] bg-white border border-[#E6ECF5] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[#141E44] text-base font-bold">
                Pontos de Atenção &amp; Oportunidades Tributárias
              </h2>
              <p className="text-xs text-[#64748B]">
                Inconsistências de classificação e oportunidades de economia detectadas antes do fechamento.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenSimulatorMode('xml')}
              className="text-xs font-bold text-[#141E44] hover:underline shrink-0 cursor-pointer"
            >
              Auditar nova nota →
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {FREQUENT_ALERTS.map((item) => {
              const isHigh = item.severity === 'high';
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-[12px] bg-[#F8FAFD] border border-[#E6ECF5] hover:border-[#CBD5E1] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 mt-0.5 ${
                        isHigh
                          ? 'bg-[#FEF2F2] text-[#DC2626]'
                          : 'bg-[#ECFDF5] text-[#059669]'
                      }`}
                    >
                      {isHigh ? (
                        <AlertTriangle className="w-4 h-4" />
                      ) : (
                        <TrendingUp className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#141E44]">
                          {item.doc}
                        </span>
                        <span
                          className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded ${
                            isHigh
                              ? 'bg-[#FEF2F2] text-[#DC2626]'
                              : 'bg-[#ECFDF5] text-[#059669]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#141E44]">
                        {item.title}
                      </span>
                      <span className="text-xs text-[#64748B] leading-4">
                        {item.desc}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenSimulatorMode(item.targetMode)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-white border border-[#DCE3F0] text-xs font-semibold text-[#141E44] hover:bg-[#141E44] hover:text-white transition-colors shrink-0 cursor-pointer w-fit"
                  >
                    {item.actionLabel}
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right (5 cols): Distribuição por Classificação cClassTrib & Cronograma LC 214 */}
        <div className="xl:col-span-5 flex flex-col gap-6">
          <div className="p-6 rounded-[14px] bg-white border border-[#E6ECF5] flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <Scale className="w-4 h-4 text-[#B4851E]" />
              <div>
                <h2 className="text-[#141E44] text-base font-bold">
                  Operações por Classificação (LC 214/2025)
                </h2>
                <p className="text-xs text-[#64748B]">
                  Distribuição dos itens auditados por faixa de tributação CBS/IBS.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3.5">
              {CLASSIFICATION_DISTRIBUTION.map((row) => (
                <div key={row.code} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#141E44] truncate">
                      {row.label}
                    </span>
                    <span className="font-mono font-bold text-[#141E44] shrink-0">
                      {row.percent}% • {row.amount}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#EEF2FA] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${row.color}`}
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-[#64748B]">
                    {row.code}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Cronograma Rápido da Transição (Consulta Frequente do Contador) */}
          <div className="p-5 rounded-[14px] bg-[#F8FAFD] border border-[#E6ECF5] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#141E44]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#141E44]">
                  Régua Oficial da Transição (2026–2033)
                </h3>
              </div>
              <span className="font-mono text-[10px] text-[#64748B]">
                LC 214/2025
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {TRANSITION_TIMELINE.map((step) => (
                <div
                  key={step.year}
                  className="p-3 rounded-[10px] bg-white border border-[#E6ECF5] flex flex-col gap-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#141E44]">
                      {step.year}
                    </span>
                    <span className="text-[10px] font-semibold text-[#B4851E]">
                      {step.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#64748B] leading-4 mt-0.5">
                    {step.detail}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. ÚLTIMAS AUDITORIAS E SIMULAÇÕES REALIZADAS (Linguagem Contábil Limpa) */}
      <div className="p-6 rounded-[14px] bg-white border border-[#E6ECF5] flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ScrollText className="w-4 h-4 text-[#141E44]" />
            <div>
              <h2 className="text-[#141E44] text-base font-bold">
                Últimas Auditorias e Cálculos Realizados
              </h2>
              <p className="text-xs text-[#64748B]">
                Histórico recente de notas verificadas, comparativos Simples vs. Regular e memórias de cálculo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('logs')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#141E44] hover:underline cursor-pointer"
          >
            Ver histórico completo
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentLogs.length === 0 ? (
          <div className="p-6 rounded-[10px] bg-[#F8FAFD] border border-dashed border-[#CBD5E1] text-center flex flex-col items-center gap-2">
            <p className="text-xs text-[#475569] font-medium">
              Nenhuma nota ou planilha auditada nesta sessão ainda.
            </p>
            <button
              type="button"
              onClick={() => onOpenSimulatorMode('xml')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-[#141E44] text-white text-xs font-bold hover:bg-[#1D2B5E] cursor-pointer"
            >
              <UploadCloud className="w-3.5 h-3.5 text-[#D4A843]" />
              Subir primeiro XML ou Planilha agora
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {recentLogs.map((log) => {
              const isOk = log.httpStatus >= 200 && log.httpStatus < 300;
              const friendlyName =
                FRIENDLY_TOOL_NAMES[log.tool] || log.tool;
              return (
                <div
                  key={log.id}
                  className="px-4 py-3 rounded-[10px] bg-[#F8FAFD] border border-[#E6ECF5] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#141E44]">
                        {friendlyName}
                      </span>
                      <span className="text-[11px] text-[#64748B]">
                        • {log.harnessClient}
                      </span>
                    </div>
                    <span className="text-xs text-[#475569] block truncate mt-0.5">
                      {log.summary}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded font-semibold text-[11px] ${
                        isOk
                          ? 'bg-[#ECFDF5] text-[#059669]'
                          : 'bg-[#FEF2F2] text-[#DC2626]'
                      }`}
                    >
                      {isOk ? (
                        <>
                          <ShieldCheck className="w-3 h-3" />
                          Auditado
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-3 h-3" />
                          Atenção / Divergência
                        </>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. RODAPÉ DISCRETO PARA INTEGRAÇÃO COM ERPs E ASSISTENTES DE IA */}
      <div className="p-4 rounded-[12px] bg-[#F8FAFD] border border-[#E6ECF5] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <span className="text-[#475569]">
          Deseja conectar o <strong className="text-[#141E44]">fiscalRTC</strong> ao seu assistente de IA (Claude / ChatGPT) ou integrar via API ao seu ERP?
        </span>
        <button
          type="button"
          onClick={() => onNavigateTab('keys')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-white border border-[#CBD5E1] text-[#141E44] font-semibold hover:bg-[#EEF2FA] cursor-pointer shrink-0 w-fit"
        >
          <KeyRound className="w-3.5 h-3.5 text-[#141E44]" />
          Acessar Integrações IA &amp; ERP
        </button>
      </div>
    </div>
  );
}
