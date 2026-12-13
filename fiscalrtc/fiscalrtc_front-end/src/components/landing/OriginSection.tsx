'use client';

import React from 'react';

const COMMON_AI_RISKS = [
  'Inventa alíquotas e códigos cClassTrib que não existem na LC 214/2025',
  'Erra a matemática decimal em notas fiscais com múltiplos itens e reduções',
  'Não domina a tabela progressiva de transição entre 2026 e 2033',
  'Gera blocos XML fora do padrão rejeitados pela validação XSD da RFB',
];

const FISCALRTC_BENEFITS = [
  'Executa o código-fonte aberto oficial publicado pela Receita Federal e SERPRO',
  'Calcula lotes de até 500 itens com aritmética BigDecimal e memória de cálculo',
  'Aplica automaticamente reduções de Cesta Básica, Saúde, Educação e Fator R',
  'Valida o XML nos schemas oficiais da Receita e entrega o PDF do DANFSe',
];

export function OriginSection() {
  return (
    <section
      id="por-que-surgiu"
      className="relative w-full bg-[#0E1635] border-b border-[#283873] overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-[88px] pt-6 pb-10 md:pt-6 md:pb-14">
        <div className="flex flex-col gap-7 md:gap-8">
          {/* 1. Classical Renaissance Hands + Gold-Illuminated Brain Engraving */}
          <div className="w-full flex justify-center pointer-events-none select-none -mt-10 -mb-8 md:-mt-20 md:-mb-16">
            <img
              src="/images/engraving-hands-brain.jpg"
              alt="Gravura clássica de duas mãos renascentistas alcançando um cérebro iluminado em dourado — atingindo o conhecimento fiscal exato"
              className="w-full max-w-[1100px] h-auto engraving-blend opacity-95"
            />
          </div>

          {/* 2. Direct Text Comparison Columns (No Card Boxes) */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 pt-2">
            {/* Common AI */}
            <div className="flex flex-col gap-4">
              <h3 className="font-serif text-[#F4F1EA] text-[28px] leading-snug font-normal pb-3 border-b border-dashed border-[#283873]">
                IA Comum (Probabilística)
              </h3>
              <ul className="flex flex-col gap-3 text-sm text-[#A8B5D6] leading-6">
                {COMMON_AI_RISKS.map((risk) => (
                  <li key={risk} className="flex items-start gap-2.5">
                    <span className="text-[#F6465D] select-none font-bold">✕</span>
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* fiscalRTC Connected */}
            <div className="flex flex-col gap-4">
              <h3 className="font-serif text-[#F4F1EA] text-[28px] leading-snug font-normal pb-3 border-b border-dashed border-[#283873]">
                Sua IA + fiscalRTC Conectado
              </h3>
              <ul className="flex flex-col gap-3 text-sm text-[#E2E8F8] leading-6">
                {FISCALRTC_BENEFITS.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5">
                    <span className="text-[#0ECB81] select-none font-bold">✓</span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3. Manifesto Statement */}
          <div className="flex flex-col items-center text-center gap-4 pt-2">
            <h2 className="font-serif text-[#F4F1EA] text-4xl sm:text-5xl md:text-[54px] leading-[1.06] tracking-[-0.02em] font-normal max-w-[820px]">
              A IA entende o seu contexto. O motor da Receita crava a alíquota.
            </h2>
            <p className="text-[#A8B5D6] text-base leading-7 max-w-[680px]">
              Confiar apenas em LLMs probabilísticas para a Reforma Tributária gera alucinação fiscal. Conecte os motores oficiais da RFB para obter lastro jurídico em cada cálculo.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
