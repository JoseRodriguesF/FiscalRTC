'use client';

import React, { useState } from 'react';
import {
  Check,
  Copy,
  Terminal,
} from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Crie sua conta com Google',
    desc: 'Acesse o Control Plane em um clique e receba sua API Key gratuita com 10 requisições diárias liberadas imediatamente.',
  },
  {
    step: '02',
    title: 'Cole o bloco MCP na sua IA',
    desc: 'Copie o comando único do painel (npx @fiscalrtc/mcp) nas configurações de MCP do Claude, Antigravity, Cursor ou ChatGPT.',
  },
  {
    step: '03',
    title: 'Audite e calcule no chat',
    desc: 'Converse em português com sua IA. Ela aciona os 3 motores oficiais da Receita Federal e devolve o cálculo com lastro na lei.',
  },
];

const MCP_SNIPPET = `{
  "mcpServers": {
    "fiscalRTC": {
      "command": "npx",
      "args": [
        "-y",
        "@fiscalrtc/mcp",
        "--key",
        "rtc_live_sua_chave"
      ]
    }
  }
}`;

const ENGINES = [
  {
    colNum: 'COLUNA I',
    tag: 'Java 25 · Spring Boot 4',
    title: 'Motor Regime Regular',
    desc: 'Executa JEXL3 com BigDecimal para calcular CBS, IBS e Imposto Seletivo com memória de cálculo oficial e transição 2026–2033.',
    specs: ['BigDecimal exato', '73+ migrações SQLite'],
  },
  {
    colNum: 'COLUNA II',
    tag: 'Java 25 · NT 2026.005',
    title: 'Motor Simples Nacional',
    desc: 'Apura os Anexos I a V, executa a máquina de estados do Fator R automaticamente e compara o recolhimento no DAS vs. crédito por fora.',
    specs: ['Anexos I a V', 'Fator R automático'],
  },
  {
    colNum: 'COLUNA III',
    tag: 'Go 1.27 · Folio PDF',
    title: 'Motor XML & DANFSe',
    desc: 'Constrói os grupos XML oficiais da Reforma Tributária, valida contra os schemas XSD da RFB e renderiza o PDF do DANFSe na hora.',
    specs: ['Validação XSD', 'DANFSe PDF nativo'],
  },
];

const DAILY_ROUTINES = [
  {
    label: 'ROTINA I · AUDITAR',
    audience: 'Contadores & Auditores',
    title: 'Auditoria de NCM, NBS e Notas em Lote',
    desc: 'Envie até 500 itens direto no chat. O fiscalRTC valida cada NCM/NBS, aplica reduções oficiais (Cesta Básica, Saúde, Educação) e aponta divergências sem planilhas paralelas.',
    capability: 'Até 500 itens/lote',
    tool: 'rtc_auditar_operacao_observabilidade',
  },
  {
    label: 'ROTINA II · ARBITRAR',
    audience: 'Planejamento Tributário',
    title: 'Arbitragem Simples Nacional vs. Regime Regular',
    desc: 'Execute a máquina de estados do Fator R automaticamente e descubra em segundos se compensa recolher tudo no DAS ou pagar CBS e IBS por fora para transferir crédito integral ao tomador B2B.',
    capability: 'Fator R · NT 2026.005',
    tool: 'rtc_comparar_simples_vs_regular',
  },
  {
    label: 'ROTINA III · PROJETAR',
    audience: 'CFOs & Consultores Fiscais',
    title: 'Simulação da Transição Ano a Ano (2026–2033)',
    desc: 'Substitua fórmulas frágeis por simulações completas dos sete anos de convivência tributária, com memória de cálculo auditável e projeção exata de carga fiscal.',
    capability: 'Base unificada 2026–2033',
    tool: 'rtc_calcular_base_unificada',
  },
  {
    label: 'ROTINA IV · VALIDAR',
    audience: 'Engenheiros de ERP & Devs',
    title: 'XML da Reforma, Validação XSD e DANFSe em PDF',
    desc: 'Gere os blocos XML oficiais da Reforma Tributária, valide integralmente contra os schemas XSD da Receita Federal e emita o PDF do DANFSe diretamente pelo agente ou API REST.',
    capability: 'XSD Oficial + PDF Go',
    tool: 'rtc_gerar_danfse_pdf',
  },
];

export function DailyWorkflowSection() {
  const [copiedJson, setCopiedJson] = useState(false);

  const handleCopySnippet = () => {
    navigator.clipboard.writeText(MCP_SNIPPET);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  return (
    <>
      {/* #01 — Setup MCP (60s) */}
      <section
        id="como-funciona"
        className="w-full bg-[#141E44] border-b border-[#283873]"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-[88px] pt-8 pb-20 md:pt-10 md:pb-[96px]">
          <div className="flex flex-col gap-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left: 3 Editorial Steps */}
              <div className="lg:col-span-7 flex flex-col gap-8">
                <div className="flex flex-col gap-3">
                  <h2 className="font-serif text-[#F4F1EA] text-4xl md:text-[48px] leading-[1.08] tracking-[-0.02em] font-normal">
                    Integre do jeito que você já trabalha.
                  </h2>
                  <p className="text-[#A8B5D6] text-base leading-7 max-w-[540px]">
                    Conecte o protocolo MCP em segundos e opere os motores oficiais da Receita Federal diretamente no seu assistente de IA.
                  </p>
                </div>

                <div className="flex flex-col divide-y divide-dashed divide-[#283873]">
                  {STEPS.map((item) => (
                    <div
                      key={item.step}
                      className="py-5 first:pt-0 last:pb-0 flex flex-col gap-1"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs text-[#C8B282]">
                          PASSO {item.step}
                        </span>
                        <h3 className="text-[#F4F1EA] text-base font-bold">
                          {item.title}
                        </h3>
                      </div>
                      <p className="text-sm text-[#A8B5D6] leading-6">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Copyable MCP JSON Block (authentic terminal black #0C0C0E) */}
              <div className="lg:col-span-5 rounded-[8px] bg-[#0C0C0E] border border-[#2C2C35] overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#2C2C35] bg-[#141418] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-[#D4A843]" />
                    <span className="font-mono text-xs text-[#F4F1EA]">
                      mcp_config.json
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySnippet}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#1F1F25] border border-[#3E3E4A] text-xs font-medium text-white hover:bg-[#2C2C35] transition-colors cursor-pointer"
                  >
                    {copiedJson ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#0ECB81]" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#A1A1AA]" />
                        Copiar JSON
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-5 font-mono text-xs sm:text-[13px] leading-6 text-[#D4D4D8] overflow-x-auto bg-[#0C0C0E]">
                  <code>{MCP_SNIPPET}</code>
                </pre>
                <div className="px-5 py-3 border-t border-dashed border-[#2C2C35] bg-[#121216] flex items-center justify-between text-[11px] font-mono text-[#A1A1AA]">
                  <span>Claude, Cursor, Antigravity &amp; Codex</span>
                  <span className="text-[#0ECB81]">STDIO / SSE</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* #02 — 3 Motores Oficiais RFB */}
      <section
        id="motores"
        className="w-full bg-[#0E1635] border-b border-[#283873]"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-[88px] py-20 md:py-[104px]">
          <div className="flex flex-col gap-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
              <div className="lg:col-span-6 flex flex-col gap-3">
                <h2 className="font-serif text-[#F4F1EA] text-4xl md:text-[50px] leading-[1.08] tracking-[-0.02em] font-normal">
                  Três pilares oficiais da Receita Federal em nuvem.
                </h2>
                <p className="text-[#A8B5D6] text-base leading-7">
                  Arquitetura em 2 camadas mantém o núcleo tributário upstream puro e isolado em rede privada — garantindo atualização imediata a cada Nota Técnica.
                </p>
              </div>

              <div className="lg:col-span-6 flex justify-center lg:justify-end">
                <div className="relative w-full max-w-[500px] pointer-events-none select-none">
                  <img
                    src="/images/engraving-treasury-columns.jpg"
                    alt="Gravura clássica arquitetônica de três colunas jônicas representando os 3 motores fiscais oficiais"
                    className="w-full h-auto engraving-blend opacity-90"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {ENGINES.map((engine) => (
                <div
                  key={engine.title}
                  className="p-7 rounded-[8px] bg-[#192554] border border-[#283873] flex flex-col justify-between gap-6"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-dashed border-[#283873]">
                      <span className="font-mono text-[11px] tracking-wider text-[#C8B282]">
                        {engine.colNum}
                      </span>
                      <span className="font-mono text-[11px] text-[#A8B5D6]">
                        {engine.tag}
                      </span>
                    </div>
                    <h3 className="font-serif text-[#F4F1EA] text-[26px] leading-snug font-normal">
                      {engine.title}
                    </h3>
                    <p className="text-[#A8B5D6] text-sm leading-6">
                      {engine.desc}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-4 border-t border-[#283873]">
                    {engine.specs.map((spec) => (
                      <span
                        key={spec}
                        className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#0D1532] border border-[#283873] text-[#E2E8F8]"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* #03 — Rotina Contábil & Engenharia Fiscal */}
      <section
        id="dia-a-dia"
        className="w-full bg-[#141E44] border-b border-[#283873]"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-[88px] py-20 md:py-[104px]">
          <div className="flex flex-col gap-12">
            <div className="flex flex-col gap-3 max-w-[740px]">
              <h2 className="font-serif text-[#F4F1EA] text-4xl md:text-[50px] leading-[1.08] tracking-[-0.02em] font-normal">
                Feche em segundos no chat o que levava horas em planilha.
              </h2>
              <p className="text-[#A8B5D6] text-base leading-7">
                Sem exportar CSV, sem cruzar três tabelas da LC 214 manualmente. Cada rotina fiscal vira uma chamada determinística auditada.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {DAILY_ROUTINES.map((item) => (
                <div
                  key={item.title}
                  className="p-7 rounded-[8px] bg-[#192554] border border-[#283873] flex flex-col justify-between gap-6"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-dashed border-[#283873]">
                      <span className="font-mono text-[11px] tracking-wider text-[#C8B282]">
                        {item.label}
                      </span>
                      <span className="font-mono text-[11px] text-[#A8B5D6]">
                        {item.audience}
                      </span>
                    </div>
                    <h3 className="font-serif text-[#F4F1EA] text-[28px] leading-snug font-normal">
                      {item.title}
                    </h3>
                    <p className="text-[#A8B5D6] text-sm leading-6">
                      {item.desc}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-4 border-t border-[#283873]">
                    <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#0D1532] border border-[#283873] text-[#E2E8F8]">
                      {item.capability}
                    </span>
                    <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#0D1532] border border-[#283873] text-[#A8B5D6]">
                      {item.tool}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
