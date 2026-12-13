'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  FileSpreadsheet,
  Lock,
  Play,
  Printer,
  Search,
  Sparkles,
  TerminalSquare,
  UploadCloud,
} from 'lucide-react';
import {
  DashboardTool,
  ENGINE_LABEL,
  ParsedFiscalItem,
  SimulatorMode,
  TOOL_PLAYGROUND_PRESETS,
} from './types';
import {
  buildParecerMarkdown,
  CSV_TEMPLATE_CONTENT,
  downloadTextFile,
  ParsedDocumentResult,
  parseFiscalCsv,
  parseFiscalXml,
  SAMPLE_NFE_XML,
  suggestClassTribByNcm,
} from './fiscalParser';

interface ToolsPlaygroundTabProps {
  tools: DashboardTool[];
  maxSuiteUnlocked: number;
  runningTool: boolean;
  testOutput: string | null;
  lastExecutionMeta: {
    tool: string;
    status: number;
    latencyMs: number;
  } | null;
  initialMode?: SimulatorMode;
  externalSearchQuery?: string;
  preloadedUpload?: {
    mode: 'xml' | 'csv';
    content: string;
    fileName?: string;
  } | null;
  onConsumePreloadedUpload?: () => void;
  onExecuteTool: (
    toolName: string,
    args: Record<string, unknown>,
    useBlockedFreeKey?: boolean,
  ) => Promise<void>;
}

const SUITE_FILTERS = [
  { id: 'all', label: 'Todas (13)' },
  { id: '0', label: 'Suite 00 • Free' },
  { id: '1', label: 'Suite 01 • Starter' },
  { id: '2', label: 'Suite 02 • Pro' },
  { id: '3', label: 'Suite 03 • Enterprise' },
];

const UF_OPTIONS = ['SP', 'RJ', 'MG', 'RS', 'PR', 'SC', 'BA', 'PE', 'CE', 'DF', 'GO', 'ES'];

export function ToolsPlaygroundTab({
  tools,
  maxSuiteUnlocked,
  runningTool,
  testOutput,
  lastExecutionMeta,
  initialMode = 'xml',
  externalSearchQuery,
  preloadedUpload,
  onConsumePreloadedUpload,
  onExecuteTool,
}: ToolsPlaygroundTabProps) {
  const [mode, setMode] = useState<SimulatorMode>(initialMode);
  const [copiedOutput, setCopiedOutput] = useState(false);

  // XML / CSV ingestion state (RF-01.4)
  const [xmlInput, setXmlInput] = useState('');
  const [parsedDoc, setParsedDoc] = useState<ParsedDocumentResult | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [transitionYear, setTransitionYear] = useState<number>(2027);
  const xmlFileRef = useRef<HTMLInputElement>(null);
  const csvFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!preloadedUpload) return;
    setMode(preloadedUpload.mode);
    setParseError(null);
    try {
      if (preloadedUpload.mode === 'xml') {
        setXmlInput(preloadedUpload.content);
        setParsedDoc(parseFiscalXml(preloadedUpload.content));
      } else {
        setParsedDoc(
          parseFiscalCsv(
            preloadedUpload.content,
            preloadedUpload.fileName || 'planilha.csv',
          ),
        );
      }
    } catch (err) {
      setParsedDoc(null);
      setParseError(
        err instanceof Error
          ? err.message
          : 'Erro ao interpretar arquivo enviado.',
      );
    } finally {
      onConsumePreloadedUpload?.();
    }
  }, [preloadedUpload, onConsumePreloadedUpload]);

  // Quick 4-field form state
  const [quickNcm, setQuickNcm] = useState('84713012');
  const [quickUf, setQuickUf] = useState('SP');
  const [quickValor, setQuickValor] = useState('15000');
  const [quickAno, setQuickAno] = useState('2027');
  const [quickCompareSimples, setQuickCompareSimples] = useState(false);
  const [quickAnexo, setQuickAnexo] = useState<'ANEXO_I' | 'ANEXO_III' | 'ANEXO_V'>('ANEXO_III');
  const [quickRbt12, setQuickRbt12] = useState('360000');

  // Last executed context for Parecer export
  const [lastPayload, setLastPayload] = useState<Record<string, unknown>>({});
  const [lastSourceLabel, setLastSourceLabel] = useState<string>('Simulação Web');

  // Advanced MCP Playground & Catalog state
  const [suiteFilter, setSuiteFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedTool, setSelectedTool] = useState<string>(
    'rtc_comparar_simples_vs_regular',
  );

  useEffect(() => {
    if (externalSearchQuery !== undefined) {
      setSearch(externalSearchQuery);
    }
  }, [externalSearchQuery]);

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const matchesSuite =
        suiteFilter === 'all' || String(tool.suite) === suiteFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q);
      return matchesSuite && matchesQuery;
    });
  }, [tools, suiteFilter, search]);

  const currentPreset =
    TOOL_PLAYGROUND_PRESETS[selectedTool] ||
    TOOL_PLAYGROUND_PRESETS.rtc_comparar_simples_vs_regular;

  const runAndTrack = async (
    toolName: string,
    args: Record<string, unknown>,
    sourceLabel: string,
    useBlockedFreeKey = false,
  ) => {
    setLastPayload(args);
    setLastSourceLabel(sourceLabel);
    await onExecuteTool(toolName, args, useBlockedFreeKey);
  };

  const handleParseXmlText = (rawXml: string) => {
    setParseError(null);
    try {
      const parsed = parseFiscalXml(rawXml);
      setParsedDoc(parsed);
    } catch (err) {
      setParsedDoc(null);
      setParseError(err instanceof Error ? err.message : 'Erro ao interpretar XML.');
    }
  };

  const handleXmlFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setXmlInput(text);
    handleParseXmlText(text);
  };

  const handleCsvFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError(null);
    try {
      const text = await file.text();
      const parsed = parseFiscalCsv(text, file.name);
      setParsedDoc(parsed);
    } catch (err) {
      setParsedDoc(null);
      setParseError(err instanceof Error ? err.message : 'Erro ao interpretar planilha CSV.');
    }
  };

  const handleUpdateItemClassTrib = (index: number, newClassTrib: string) => {
    if (!parsedDoc) return;
    const updated: ParsedFiscalItem[] = parsedDoc.items.map((item, i) =>
      i === index
        ? {
            ...item,
            cClassTrib: newClassTrib,
            cst: newClassTrib === '000001' ? '000' : '200',
          }
        : item,
    );
    setParsedDoc({ ...parsedDoc, items: updated });
  };

  const handleAuditParsedDoc = async (action: 'auditar_lote' | 'base_unificada') => {
    if (!parsedDoc) return;
    if (action === 'base_unificada') {
      const args = {
        anoFatoGerador: transitionYear,
        tipoDocumento: 55,
        natureza: parsedDoc.items[0]?.nbs ? 'servico' : 'bem',
        vProd: Number(parsedDoc.totals.vProd.toFixed(2)),
        vPIS: Number(parsedDoc.totals.vPIS.toFixed(2)),
        vCOFINS: Number(parsedDoc.totals.vCOFINS.toFixed(2)),
        vICMS: Number(parsedDoc.totals.vICMS.toFixed(2)),
        vFCP: Number(parsedDoc.totals.vFCP.toFixed(2)),
      };
      await runAndTrack(
        'rtc_calcular_base_unificada',
        args,
        `${parsedDoc.documentLabel} (Transição ${transitionYear})`,
      );
      return;
    }

    if (parsedDoc.items.length === 1) {
      const item = parsedDoc.items[0];
      const args = {
        uf: item.uf,
        municipio: item.municipio || parsedDoc.municipio,
        dhFatoGerador: `${transitionYear}-03-10T10:00:00-03:00`,
        ...(item.ncm ? { ncm: item.ncm } : {}),
        ...(item.nbs ? { nbs: item.nbs } : {}),
        cst: item.cst,
        cClassTrib: item.cClassTrib,
        baseCalculo: item.baseCalculo,
      };
      await runAndTrack(
        'rtc_calcular_tributo_unitario',
        args,
        `${parsedDoc.documentLabel} (${transitionYear})`,
      );
      return;
    }

    const args = {
      uf: parsedDoc.uf,
      municipio: parsedDoc.municipio,
      dhFatoGerador: `${transitionYear}-03-10T10:00:00-03:00`,
      itens: parsedDoc.items.map((item) => ({
        numero: item.numero,
        ...(item.ncm ? { ncm: item.ncm } : {}),
        ...(item.nbs ? { nbs: item.nbs } : {}),
        cst: item.cst,
        cClassTrib: item.cClassTrib,
        baseCalculo: item.baseCalculo,
      })),
    };
    await runAndTrack(
      'rtc_auditar_operacao_observabilidade',
      args,
      `${parsedDoc.documentLabel} (${transitionYear})`,
    );
  };

  const handleRunQuickForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const valor = Number(quickValor.replace(',', '.')) || 10000;
    const suggestion = suggestClassTribByNcm(quickNcm);

    if (quickCompareSimples) {
      const rbt12 = Number(quickRbt12.replace(',', '.')) || 360000;
      const args = {
        anexo: quickAnexo,
        rbt12,
        folhaSalarios12m: Math.round(rbt12 * 0.3),
        valorOperacao: valor,
        cClassTribRegular: suggestion.cClassTrib,
      };
      await runAndTrack(
        'rtc_comparar_simples_vs_regular',
        args,
        `Arbitragem Simples (${quickAnexo}) vs. Regular • R$ ${valor.toLocaleString('pt-BR')}`,
      );
      return;
    }

    const cleanCode = quickNcm.replace(/\D/g, '');
    const args = {
      uf: quickUf,
      municipio: 3550308,
      dhFatoGerador: `${quickAno}-03-10T10:00:00-03:00`,
      ...(cleanCode.length === 9 ? { nbs: cleanCode } : { ncm: cleanCode || '84713012' }),
      cst: suggestion.cst,
      cClassTrib: suggestion.cClassTrib,
      baseCalculo: valor,
    };
    await runAndTrack(
      'rtc_calcular_tributo_unitario',
      args,
      `Cálculo Rápido • ${cleanCode} • ${quickUf} (${quickAno})`,
    );
  };

  const handleCopyOutput = () => {
    if (!testOutput) return;
    navigator.clipboard.writeText(testOutput);
    setCopiedOutput(true);
    setTimeout(() => setCopiedOutput(false), 2000);
  };

  const handleExportMarkdown = () => {
    if (!testOutput || !lastExecutionMeta) return;
    const md = buildParecerMarkdown({
      tool: lastExecutionMeta.tool,
      sourceLabel: lastSourceLabel,
      payload: lastPayload,
      outputText: testOutput,
      status: lastExecutionMeta.status,
      latencyMs: lastExecutionMeta.latencyMs,
    });
    downloadTextFile(
      `parecer-fiscalRTC-${lastExecutionMeta.tool}.md`,
      md,
      'text/markdown;charset=utf-8',
    );
  };

  const handlePrintPdf = () => {
    if (!testOutput || !lastExecutionMeta) return;
    const printWin = window.open('', '_blank', 'width=860,height=700');
    if (!printWin) return;
    printWin.document.write(`
      <html>
        <head>
          <title>Parecer Fiscal LC 214/2025 — fiscalRTC</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 32px; color: #141E44; }
            h1 { font-size: 20px; margin-bottom: 4px; }
            .meta { font-size: 12px; color: #475569; margin-bottom: 20px; border-bottom: 1px solid #CBD5E1; padding-bottom: 12px; }
            pre { background: #F8FAFC; border: 1px solid #CBD5E1; padding: 16px; border-radius: 8px; white-space: pre-wrap; font-size: 12px; line-height: 1.5; }
            footer { margin-top: 24px; font-size: 11px; color: #64748B; }
          </style>
        </head>
        <body>
          <h1>Parecer Técnico &amp; Memória de Cálculo — LC 214/2025</h1>
          <div class="meta">
            <strong>Origem:</strong> ${lastSourceLabel}<br/>
            <strong>Tool RFB:</strong> ${lastExecutionMeta.tool} • HTTP ${lastExecutionMeta.status} (${lastExecutionMeta.latencyMs}ms)<br/>
            <strong>Emitido em:</strong> ${new Date().toLocaleString('pt-BR')}
          </div>
          <pre>${testOutput.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
          <footer>Gerado via fiscalRTC — Motores Oficiais RFB/SERPRO (LC 214/2025).</footer>
        </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    printWin.print();
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Mode Switcher Bar (Dual-Channel R1.0 — RF-01.4) */}
      <div className="p-6 md:p-7 rounded-[12px] bg-white border border-[#CBD6EA] shadow-[0_2px_10px_rgba(20,30,68,0.04)] flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[8px] bg-[#141E44] flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5 text-[#D4A843]" />
            </div>
            <div>
              <h2 className="text-[#141E44] text-base font-bold">
                Simulador &amp; Auditor Web (LC 214/2025)
              </h2>
              <p className="text-xs text-[#64748B]">
                Zero digitação manual: suba um <strong>XML</strong>, importe uma <strong>planilha CSV</strong>, preencha <strong>4 campos</strong> ou opere direto via <strong>MCP/JSON</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-[8px] bg-[#F5F7FA] border border-[#E2E8F0]">
            {(
              [
                { id: 'xml', label: 'XML (NF-e / NFS-e)', icon: FileCode2 },
                { id: 'csv', label: 'Planilha CSV', icon: FileSpreadsheet },
                { id: 'quick', label: '4 Campos Rápidos', icon: Sparkles },
                { id: 'mcp', label: 'Playground MCP', icon: TerminalSquare },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    setParseError(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-semibold transition-colors cursor-pointer ${
                    mode === tab.id
                      ? 'bg-[#141E44] text-white shadow-sm'
                      : 'text-[#475569] hover:text-[#141E44]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Workspace Split: Left = Input Mode, Right = Official RFB Output + Export */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* LEFT PANEL (7 cols) */}
          <div className="xl:col-span-7 flex flex-col gap-4">
            {/* MODE 1: XML */}
            {mode === 'xml' && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      ref={xmlFileRef}
                      type="file"
                      accept=".xml,text/xml,application/xml"
                      onChange={handleXmlFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => xmlFileRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-[#141E44] text-white text-xs font-bold hover:bg-[#1D2B5E] cursor-pointer"
                    >
                      <UploadCloud className="w-3.5 h-3.5 text-[#D4A843]" />
                      Subir Arquivo XML
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setXmlInput(SAMPLE_NFE_XML);
                        handleParseXmlText(SAMPLE_NFE_XML);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] bg-[#F8FAFD] border border-[#CBD5E1] text-xs font-semibold text-[#141E44] hover:bg-white cursor-pointer"
                    >
                      Carregar NF-e Exemplo
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-[#64748B] font-medium">Ano Transição:</span>
                    <select
                      value={transitionYear}
                      onChange={(e) => setTransitionYear(Number(e.target.value))}
                      className="px-2.5 py-1.5 rounded-[6px] border border-[#CBD5E1] font-mono text-xs text-[#141E44] bg-white"
                    >
                      {[2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033].map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <textarea
                  value={xmlInput}
                  onChange={(e) => setXmlInput(e.target.value)}
                  onBlur={() => xmlInput.trim() && handleParseXmlText(xmlInput)}
                  rows={5}
                  placeholder="Cole aqui o XML de uma NF-e, NFC-e ou NFS-e (ou clique em 'Subir Arquivo XML')..."
                  className="w-full p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#CBD5E1] font-mono text-xs text-[#141E44] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#141E44]"
                />

                {xmlInput.trim() && !parsedDoc && (
                  <button
                    type="button"
                    onClick={() => handleParseXmlText(xmlInput)}
                    className="w-fit px-3.5 py-2 rounded-[6px] bg-[#EEF2FA] text-[#141E44] text-xs font-bold hover:bg-[#DCE3F0] cursor-pointer"
                  >
                    Ler Itens &amp; Sugerir cClassTrib
                  </button>
                )}
              </>
            )}

            {/* MODE 2: CSV / PLANILHA */}
            {mode === 'csv' && (
              <div className="p-5 rounded-[10px] bg-[#F8FAFD] border border-dashed border-[#CBD5E1] flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#141E44]">
                      Importar Planilha de Produtos / Serviços (CSV)
                    </h3>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Aceita separador <code className="font-mono">;</code> (Excel Brasil) ou <code className="font-mono">,</code> com colunas <code className="font-mono">ncm;descricao;valor;uf;cClassTrib</code>.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        downloadTextFile(
                          'modelo-fiscalRTC-ncm.csv',
                          CSV_TEMPLATE_CONTENT,
                          'text/csv;charset=utf-8',
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-white border border-[#CBD5E1] text-xs font-semibold text-[#141E44] hover:bg-[#F1F5F9] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Baixar Modelo CSV
                    </button>
                    <input
                      ref={csvFileRef}
                      type="file"
                      accept=".csv,.txt,text/csv"
                      onChange={handleCsvFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => csvFileRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#141E44] text-white text-xs font-bold hover:bg-[#1D2B5E] cursor-pointer"
                    >
                      <UploadCloud className="w-3.5 h-3.5 text-[#D4A843]" />
                      Subir CSV
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setParseError(null);
                    setParsedDoc(parseFiscalCsv(CSV_TEMPLATE_CONTENT, 'Exemplo_Catalogo_NCM.csv'));
                  }}
                  className="text-left text-xs font-semibold text-[#141E44] hover:underline w-fit cursor-pointer"
                >
                  Ou testar agora com a planilha exemplo (4 NCMs) →
                </button>
              </div>
            )}

            {/* PARSED ITEMS PREVIEW (Shared for XML & CSV) */}
            {(mode === 'xml' || mode === 'csv') && parseError && (
              <div className="p-3.5 rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#DC2626] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {parseError}
              </div>
            )}

            {(mode === 'xml' || mode === 'csv') && parsedDoc && (
              <div className="p-4 rounded-[10px] bg-[#F8FAFD] border border-[#DCE3F0] flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-[#141E44] block">
                      {parsedDoc.documentLabel}
                    </span>
                    <span className="text-[11px] font-mono text-[#64748B]">
                      UF: {parsedDoc.uf} • IBGE: {parsedDoc.municipio} • Total:{' '}
                      {parsedDoc.totals.vProd.toLocaleString('pt-BR', {
                        style: 'currency',
                        currency: 'BRL',
                      })}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#ECFDF5] text-[#059669]">
                    {parsedDoc.items.length} item(ns) extraído(s)
                  </span>
                </div>

                <div className="overflow-x-auto rounded-[6px] border border-[#E2E8F0] bg-white">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-mono text-[10px] uppercase text-[#64748B]">
                        <th className="py-2 px-3">Item / Descrição</th>
                        <th className="py-2 px-3">NCM/NBS</th>
                        <th className="py-2 px-3">Valor</th>
                        <th className="py-2 px-3">cClassTrib</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {parsedDoc.items.slice(0, 8).map((item, idx) => (
                        <tr key={`${item.numero}-${idx}`}>
                          <td className="py-2 px-3">
                            <span className="font-semibold text-[#141E44] block truncate max-w-[190px]">
                              {item.descricao}
                            </span>
                            <span className="text-[10px] text-[#64748B]">
                              {item.sugestaoMotivo}
                            </span>
                          </td>
                          <td className="py-2 px-3 font-mono text-[#334155]">
                            {item.ncm || item.nbs}
                          </td>
                          <td className="py-2 px-3 font-mono text-[#141E44] font-semibold">
                            R$ {item.baseCalculo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="text"
                              value={item.cClassTrib}
                              onChange={(e) =>
                                handleUpdateItemClassTrib(idx, e.target.value)
                              }
                              className="w-[74px] px-2 py-1 rounded border border-[#CBD5E1] font-mono text-xs text-[#141E44]"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={runningTool}
                    onClick={() => handleAuditParsedDoc('auditar_lote')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#141E44] text-white text-xs font-bold hover:bg-[#1D2B5E] cursor-pointer disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5 text-[#D4A843]" />
                    {runningTool
                      ? 'Calculando na RFB...'
                      : `Auditar CBS/IBS (${transitionYear})`}
                  </button>
                  {mode === 'xml' && (
                    <button
                      type="button"
                      disabled={runningTool}
                      onClick={() => handleAuditParsedDoc('base_unificada')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-white border border-[#141E44] text-[#141E44] text-xs font-bold hover:bg-[#EEF2FA] cursor-pointer disabled:opacity-50"
                    >
                      Expurgar PIS/COFINS/ICMS ({transitionYear})
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* MODE 3: QUICK 4-FIELD FORM */}
            {mode === 'quick' && (
              <form
                onSubmit={handleRunQuickForm}
                className="p-5 rounded-[10px] bg-[#F8FAFD] border border-[#DCE3F0] flex flex-col gap-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#141E44]">
                      1. Código NCM (8 dígitos) ou NBS (9)
                    </label>
                    <input
                      type="text"
                      value={quickNcm}
                      onChange={(e) => setQuickNcm(e.target.value)}
                      placeholder="Ex: 84713012 ou 10063021"
                      className="px-3 py-2.5 rounded-[6px] bg-white border border-[#CBD5E1] font-mono text-sm text-[#141E44]"
                    />
                    <span className="text-[11px] text-[#64748B]">
                      Sugestão automática: {suggestClassTribByNcm(quickNcm).cClassTrib} —{' '}
                      {suggestClassTribByNcm(quickNcm).motivo}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#141E44]">
                      2. Valor da Operação (R$)
                    </label>
                    <input
                      type="text"
                      value={quickValor}
                      onChange={(e) => setQuickValor(e.target.value)}
                      placeholder="15000"
                      className="px-3 py-2.5 rounded-[6px] bg-white border border-[#CBD5E1] font-mono text-sm text-[#141E44]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#141E44]">
                      3. UF de Destino
                    </label>
                    <select
                      value={quickUf}
                      onChange={(e) => setQuickUf(e.target.value)}
                      className="px-3 py-2.5 rounded-[6px] bg-white border border-[#CBD5E1] font-mono text-sm text-[#141E44]"
                    >
                      {UF_OPTIONS.map((uf) => (
                        <option key={uf} value={uf}>
                          {uf}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#141E44]">
                      4. Ano da Transição (LC 214)
                    </label>
                    <select
                      value={quickAno}
                      onChange={(e) => setQuickAno(e.target.value)}
                      className="px-3 py-2.5 rounded-[6px] bg-white border border-[#CBD5E1] font-mono text-sm text-[#141E44]"
                    >
                      {['2026', '2027', '2028', '2029', '2030', '2031', '2032', '2033'].map(
                        (y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>

                {/* Toggle Arbitragem Simples vs. Regular */}
                <div className="p-3.5 rounded-[8px] bg-white border border-[#E2E8F0] flex flex-col gap-3">
                  <label className="flex items-center gap-2.5 text-xs font-semibold text-[#141E44] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={quickCompareSimples}
                      onChange={(e) => setQuickCompareSimples(e.target.checked)}
                      className="rounded border-[#CBD5E1]"
                    />
                    Comparar Simples Nacional (Por Dentro) vs. Regime Regular (Crédito B2B Por Fora)
                  </label>

                  {quickCompareSimples && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <select
                        value={quickAnexo}
                        onChange={(e) =>
                          setQuickAnexo(
                            e.target.value as 'ANEXO_I' | 'ANEXO_III' | 'ANEXO_V',
                          )
                        }
                        className="px-3 py-2 rounded-[6px] border border-[#CBD5E1] font-mono text-xs text-[#141E44]"
                      >
                        <option value="ANEXO_I">Anexo I (Comércio)</option>
                        <option value="ANEXO_III">Anexo III (Serviços)</option>
                        <option value="ANEXO_V">Anexo V (Intelectual / Fator R)</option>
                      </select>
                      <input
                        type="text"
                        value={quickRbt12}
                        onChange={(e) => setQuickRbt12(e.target.value)}
                        placeholder="RBT12 (ex: 360000)"
                        className="px-3 py-2 rounded-[6px] border border-[#CBD5E1] font-mono text-xs text-[#141E44]"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={runningTool}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[8px] bg-[#141E44] text-white text-sm font-bold hover:bg-[#1D2B5E] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-4 h-4 text-[#D4A843]" />
                  {runningTool
                    ? 'Calculando no Motor RFB...'
                    : quickCompareSimples
                      ? 'Simular Arbitragem Simples vs. Regular'
                      : 'Calcular CBS, IBS e IS Agora'}
                </button>
              </form>
            )}

            {/* MODE 4: ADVANCED MCP PLAYGROUND */}
            {mode === 'mcp' && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#64748B]">
                    Tool selecionada (POST /api/mcp/call)
                  </label>
                  <button
                    type="button"
                    disabled={runningTool}
                    onClick={() =>
                      runAndTrack(
                        'rtc_calcular_tributo_unitario',
                        TOOL_PLAYGROUND_PRESETS.rtc_calcular_tributo_unitario.arguments,
                        'Teste de Bloqueio 429 (Sandbox)',
                        true,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-white border border-[#FECACA] text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer disabled:opacity-50"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Simular 429 (Free 10/10)
                  </button>
                </div>

                <select
                  value={selectedTool}
                  onChange={(e) => setSelectedTool(e.target.value)}
                  className="px-3.5 py-2.5 rounded-[6px] bg-white border border-[#CBD5E1] text-sm font-mono text-[#141E44]"
                >
                  {Object.entries(TOOL_PLAYGROUND_PRESETS).map(([toolName, preset]) => (
                    <option key={toolName} value={toolName}>
                      {toolName} — {preset.label}
                    </option>
                  ))}
                </select>

                <pre className="p-4 rounded-[8px] bg-[#0C0C0E] border border-[#2C2C35] font-mono text-xs text-[#E4E4E7] overflow-x-auto leading-5 min-h-[140px]">
                  {JSON.stringify(
                    { tool: selectedTool, arguments: currentPreset.arguments },
                    null,
                    2,
                  )}
                </pre>

                <button
                  type="button"
                  disabled={runningTool}
                  onClick={() =>
                    runAndTrack(
                      selectedTool,
                      currentPreset.arguments,
                      `Playground MCP • ${selectedTool}`,
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[8px] bg-[#141E44] text-white text-sm font-bold hover:bg-[#1D2B5E] cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-4 h-4 text-[#D4A843]" />
                  {runningTool ? 'Executando no Gateway...' : 'Executar Tool na API'}
                </button>
              </div>
            )}
          </div>

          {/* RIGHT PANEL (5 cols): Official RFB Output + Export Actions */}
          <div className="xl:col-span-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[#64748B]">
                Retorno &amp; Memória de Cálculo RFB
              </span>
              {lastExecutionMeta && (
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-[#64748B]">
                    {lastExecutionMeta.latencyMs}ms
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      lastExecutionMeta.status < 300
                        ? 'bg-[#ECFDF5] text-[#059669]'
                        : 'bg-[#FEF2F2] text-[#DC2626]'
                    }`}
                  >
                    HTTP {lastExecutionMeta.status}
                  </span>
                </div>
              )}
            </div>

            <pre className="p-4 rounded-[8px] bg-[#0C0C0E] border border-[#2C2C35] font-mono text-xs text-[#E4E4E7] overflow-auto leading-5 flex-1 min-h-[260px] max-h-[380px] whitespace-pre-wrap">
              {testOutput ||
                '// Suba um XML, importe uma planilha CSV ou preencha os 4 campos ao lado.\n// O retorno determinístico dos motores oficiais da RFB aparecerá aqui pronto para exportação.'}
            </pre>

            {/* Export Strip */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!testOutput}
                onClick={handleCopyOutput}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-white border border-[#CBD5E1] text-xs font-semibold text-[#141E44] hover:bg-[#F8FAFC] cursor-pointer disabled:opacity-40"
              >
                {copiedOutput ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#059669]" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copiar
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={!testOutput}
                onClick={handleExportMarkdown}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-white border border-[#CBD5E1] text-xs font-semibold text-[#141E44] hover:bg-[#F8FAFC] cursor-pointer disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" />
                Exportar Parecer (.md)
              </button>
              <button
                type="button"
                disabled={!testOutput}
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-[#141E44] text-white text-xs font-bold hover:bg-[#1D2B5E] cursor-pointer disabled:opacity-40"
              >
                <Printer className="w-3.5 h-3.5 text-[#D4A843]" />
                Imprimir / PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 13 MCP Tools Catalog */}
      <div className="p-6 md:p-7 rounded-[12px] bg-white border border-[#CBD6EA] shadow-[0_2px_10px_rgba(20,30,68,0.04)] flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-[#141E44] text-base font-bold">
              Catálogo Completo das 13 Tools (MCP &amp; API REST)
            </h2>
            <p className="text-xs text-[#64748B]">
              Controle de liberação progressiva por Suite no Gatekeeper.
            </p>
          </div>

          <div className="relative w-full lg:w-[280px]">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar tool ou NCM/XML..."
              className="w-full pl-9 pr-3 py-2 rounded-[6px] bg-white border border-[#CBD5E1] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#141E44]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SUITE_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSuiteFilter(f.id)}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-mono transition-colors cursor-pointer border ${
                suiteFilter === f.id
                  ? 'bg-[#141E44] border-[#141E44] text-white font-semibold'
                  : 'bg-white border-[#CBD5E1] text-[#475569] hover:text-[#141E44]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTools.map((tool) => {
            const isUnlocked =
              tool.unlocked !== undefined
                ? tool.unlocked
                : tool.suite <= maxSuiteUnlocked;
            const hasPreset = Boolean(TOOL_PLAYGROUND_PRESETS[tool.name]);

            return (
              <div
                key={tool.name}
                className={`p-5 rounded-[8px] border flex flex-col justify-between gap-4 ${
                  isUnlocked
                    ? 'bg-white border-[#DCE3F0]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#141E44] truncate">
                      {tool.name}
                    </span>
                    {isUnlocked ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#ECFDF5] text-[#059669] shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        Liberada
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#FEF2F2] text-[#DC2626] shrink-0">
                        <Lock className="w-3 h-3" />
                        {tool.requiredPlan}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-[#141E44]">{tool.title}</h3>
                  <p className="text-xs text-[#64748B] leading-5">
                    {tool.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] text-[11px] font-mono">
                  <span className="text-[#64748B]">
                    Suite 0{tool.suite} • {ENGINE_LABEL[tool.engineRepo] || tool.engineRepo}
                  </span>
                  {isUnlocked ? (
                    hasPreset ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('mcp');
                          setSelectedTool(tool.name);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="text-[#141E44] hover:underline font-semibold cursor-pointer"
                      >
                        Testar no Playground ↑
                      </button>
                    ) : (
                      <span className="text-[#94A3B8]">Pronta via MCP/REST</span>
                    )
                  ) : (
                    <Link
                      href={`/checkout?plan=${tool.requiredPlan}`}
                      className="text-[#DC2626] hover:underline font-semibold"
                    >
                      Desbloquear →
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
