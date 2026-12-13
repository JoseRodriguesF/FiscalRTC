'use client';

import React from 'react';

const OLD_TAXES = [
  { code: 'PIS · COFINS · IPI', scope: 'Esfera Federal' },
  { code: 'ICMS', scope: '27 legislações estaduais' },
  { code: 'ISS', scope: '5.570 regras municipais' },
];

const NEW_TAXES = [
  {
    title: 'CBS — Contribuição sobre Bens e Serviços',
    desc: 'Substitui PIS, COFINS e parte do IPI em regra única nacional.',
  },
  {
    title: 'IBS — Imposto sobre Bens e Serviços',
    desc: 'Unifica ICMS e ISS com legislação uniforme e cobrança no destino.',
  },
  {
    title: 'IS — Imposto Seletivo',
    desc: 'Regulatório federal sobre bens prejudiciais à saúde ou ao meio ambiente.',
  },
];

const STRUCTURAL_PILLARS = [
  {
    num: 'I.',
    title: 'Não-Cumulatividade Plena',
    desc: 'Fim do efeito cascata com crédito amplo nas aquisições.',
  },
  {
    num: 'II.',
    title: 'Tributação no Destino',
    desc: 'O tributo pertence ao estado e município do consumo.',
  },
  {
    num: 'III.',
    title: 'Split Payment Automático',
    desc: 'Recolhimento segregado direto na liquidação financeira.',
  },
  {
    num: 'IV.',
    title: 'Alíquotas Reduzidas & Simples',
    desc: 'Cesta Básica 0%, -60% saúde/educação e arbitragem B2B.',
  },
];

const TIMELINE = [
  {
    phase: 'FASE I',
    period: '2026',
    label: 'Ano-Teste',
    highlight: '0,9% CBS + 0,1% IBS',
    desc: 'Alíquotas compensáveis com PIS/COFINS e novos campos obrigatórios na NF-e e NFS-e.',
    finalPhase: false,
  },
  {
    phase: 'FASE II',
    period: '2027',
    label: 'Vigência Federal',
    highlight: 'Extinção PIS / COFINS',
    desc: 'CBS entra em alíquota cheia, inicia o Imposto Seletivo e o IPI é zerado (exceto ZFM).',
    finalPhase: false,
  },
  {
    phase: 'FASE III',
    period: '2029–2032',
    label: 'Transição Gradual',
    highlight: 'Redução ICMS / ISS',
    desc: 'ICMS e ISS caem progressivamente (10% a 40%) enquanto o IBS sobe na mesma proporção.',
    finalPhase: false,
  },
  {
    phase: 'FASE IV',
    period: '2033',
    label: 'Modelo Pleno',
    highlight: '100% IVA Dual',
    desc: 'Extinção definitiva de ICMS e ISS. O novo sistema tributário opera integralmente.',
    finalPhase: true,
  },
];

export function TaxReformSection() {
  return (
    <section
      id="reforma-tributaria"
      className="relative w-full bg-[#141E44] border-b border-[#283873]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-[88px] py-20 md:py-[104px]">
        <div className="flex flex-col gap-14">
          {/* Editorial Header + Pacioli Ledger Copperplate Engraving */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <h2 className="font-serif text-[#F4F1EA] text-4xl md:text-[50px] leading-[1.08] tracking-[-0.02em] font-normal">
                Cinco tributos saem de cena. O IVA Dual assume o livro-razão.
              </h2>
              <p className="text-[#A8B5D6] text-base leading-7 max-w-[620px]">
                A Reforma Tributária substitui cinco impostos sobrepostos por um modelo de{' '}
                <strong className="text-[#F4F1EA] font-medium">CBS + IBS</strong> e um{' '}
                <strong className="text-[#F4F1EA] font-medium">Imposto Seletivo</strong>, redesenhando preços, créditos e notas entre 2026 e 2033.
              </p>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[380px] pointer-events-none select-none">
                <img
                  src="/images/engraving-pacioli-ledger-v2.jpg"
                  alt="Gravura clássica de Livro-Razão de Luca Pacioli, ábaco e compasso contábil"
                  className="w-full h-auto engraving-blend opacity-85"
                />
              </div>
            </div>
          </div>

          {/* 2 Unified Sober Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 p-7 rounded-[8px] bg-[#192554] border border-[#283873] flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <h3 className="font-serif text-[#F4F1EA] text-[28px] leading-snug font-normal pb-3 border-b border-dashed border-[#283873]">
                  Sistema Anterior Fragmentado
                </h3>
                <div className="flex flex-col divide-y divide-[#24346B]">
                  {OLD_TAXES.map((tax) => (
                    <div
                      key={tax.code}
                      className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 gap-3"
                    >
                      <span className="font-mono text-[13px] font-semibold text-[#F4F1EA]">
                        {tax.code}
                      </span>
                      <span className="text-[13px] text-[#A8B5D6]">
                        {tax.scope}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-4 border-t border-[#283873]">
                <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#0D1532] border border-[#283873] text-[#A8B5D6]">
                  Efeito cascata
                </span>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#0D1532] border border-[#283873] text-[#A8B5D6]">
                  Guerra fiscal na origem
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 p-7 rounded-[8px] bg-[#192554] border border-[#283873] flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <h3 className="font-serif text-[#F4F1EA] text-[28px] leading-snug font-normal pb-3 border-b border-dashed border-[#283873]">
                  Base Unificada no Destino
                </h3>
                <div className="flex flex-col divide-y divide-[#24346B]">
                  {NEW_TAXES.map((tax) => (
                    <div
                      key={tax.title}
                      className="flex flex-col gap-0.5 py-2.5 first:pt-0 last:pb-0"
                    >
                      <span className="font-mono text-[13px] font-semibold text-[#F4F1EA]">
                        {tax.title}
                      </span>
                      <span className="text-[13px] text-[#A8B5D6]">
                        {tax.desc}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-4 border-t border-[#283873]">
                <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#0D1532] border border-[#283873] text-[#E2E8F8]">
                  Não-cumulatividade plena
                </span>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#0D1532] border border-[#283873] text-[#E2E8F8]">
                  Split Payment automático
                </span>
              </div>
            </div>
          </div>

          {/* 4 Borderless Structural Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#283873] pt-6 border-t border-dashed border-[#C8B282]/30">
            {STRUCTURAL_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="py-5 sm:py-2 sm:px-5 first:sm:pl-0 last:sm:pr-0 flex flex-col gap-2"
              >
                <span className="font-serif text-base text-[#C8B282]">
                  {pillar.num}
                </span>
                <h3 className="text-[#F4F1EA] text-sm font-bold">
                  {pillar.title}
                </h3>
                <p className="text-[#A8B5D6] text-xs leading-5">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Transition Timeline 2026–2033 */}
          <div className="flex flex-col gap-6 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-dashed border-[#283873]">
              <h3 className="font-serif text-[#F4F1EA] text-3xl font-normal leading-tight">
                Cronograma da Transição Tributária (2026–2033)
              </h3>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#C8B282]">
                Simulado nativamente no Motor RFB
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TIMELINE.map((step) => (
                <div
                  key={step.period}
                  className="p-6 rounded-[8px] bg-[#192554] border border-[#283873] flex flex-col justify-between gap-5"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between pb-2.5 border-b border-dashed border-[#283873]">
                      <span
                        className={`font-mono text-[11px] ${
                          step.finalPhase ? 'text-[#0ECB81]' : 'text-[#C8B282]'
                        }`}
                      >
                        {step.phase}
                      </span>
                      <span className="font-mono text-[11px] text-[#A8B5D6] tabular-fiscal">
                        {step.period}
                      </span>
                    </div>
                    <h4 className="font-serif text-[#F4F1EA] text-[26px] leading-tight font-normal">
                      {step.label}
                    </h4>
                    <p className="text-[13px] text-[#A8B5D6] leading-5">
                      {step.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#283873]">
                    <span className="inline-block text-[11px] font-mono px-2.5 py-1 rounded bg-[#0D1532] border border-[#283873] text-[#E2E8F8]">
                      {step.highlight}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
