'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy } from 'lucide-react';

export function HeroSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyCommand = () => {
    navigator.clipboard.writeText('npx @fiscalrtc/mcp');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="relative w-full bg-[#141E44] overflow-hidden">
      <div className="relative max-w-[1440px] mx-auto px-6 md:px-[88px] pt-12 pb-10 md:pt-14 md:pb-12 grid grid-cols-1 lg:grid-cols-12 items-start gap-10 lg:gap-10">
        {/* Left Column */}
        <div className="lg:col-span-7 flex flex-col gap-5 z-10">
          <h1 className="font-serif text-[#F4F1EA] text-[36px] sm:text-[46px] lg:text-[50px] xl:text-[56px] leading-[1.05] tracking-[-0.02em] font-normal">
            <span className="block lg:whitespace-nowrap">A matemática oficial da Reforma</span>
            <span className="block lg:whitespace-nowrap">Tributária, direto na sua IA.</span>
          </h1>

          <p className="text-[#A8B5D6] text-base md:text-[16px] leading-7 max-w-[580px]">
            Conecte os 3 motores open-source da Receita Federal ao seu Claude, Antigravity, Cursor ou ChatGPT via MCP. Apure{' '}
            <strong className="text-[#F4F1EA] font-medium">CBS, IBS e Imposto Seletivo</strong> com memória de cálculo jurídica — sem cruzar planilhas e sem alucinação fiscal.
          </p>

          {/* Zero-Friction Terminal Command Strip */}
          <div className="mt-1 w-full max-w-[540px] rounded-[6px] bg-[#0C0C0E] border border-[#2C2C35] overflow-hidden">
            <div className="px-4 py-2 border-b border-[#2C2C35] bg-[#141418] flex items-center justify-between">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
              </div>
              <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#C8B282]">
                Conexão Zero-Friction (MCP STDIO)
              </span>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-3 font-mono text-sm">
              <div className="flex items-center gap-2.5 overflow-x-auto text-[#F4F1EA]">
                <span className="text-[#C8B282] select-none">$</span>
                <span>npx @fiscalrtc/mcp</span>
              </div>
              <button
                type="button"
                onClick={handleCopyCommand}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#1F1F25] border border-[#3E3E4A] text-white text-xs font-sans font-semibold hover:bg-[#2C2C35] transition-colors cursor-pointer shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#0ECB81]" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#A1A1AA]" />
                    Copiar
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Primary CTAs (#D4A843 Sovereign Gold) aligned 1:1 with terminal width */}
          <div className="pt-1 w-full max-w-[540px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
              <Link
                href="/registro"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[6px] bg-[#D4A843] text-[#0E1635] text-sm md:text-[15px] font-bold hover:brightness-105 transition-all whitespace-nowrap"
              >
                Testar Grátis (10 usos/dia)
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <a
                href="#reforma-tributaria"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[6px] bg-[#192554] border border-[#283873] text-[#F4F1EA] text-sm md:text-[15px] font-medium hover:border-[#D4A843]/50 hover:bg-[#21306B] transition-colors whitespace-nowrap"
              >
                Entender a LC 214/2025
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Classical Engraving of Scales, Tax Volumes & Calculator */}
        <div className="lg:col-span-5 flex items-center justify-center lg:-mt-8">
          <div className="relative w-full max-w-[540px] flex items-center justify-center select-none pointer-events-none">
            <img
              src="/images/engraving-scales-books-calculator.jpg"
              alt="Gravura clássica da balança da justiça sobre pilha de livros jurídicos e calculadora contábil"
              className="w-full h-auto object-contain engraving-blend opacity-95"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
