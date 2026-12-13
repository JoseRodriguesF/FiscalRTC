'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ChevronDown,
  LayoutDashboard,
} from 'lucide-react';
import {
  BlueprintCorners,
  RTCWordmarkGlyph,
} from './AccountingSymbols';

const PLANS = [
  {
    name: 'Free Tier',
    suite: 'Suite 00',
    price: 'R$ 0',
    period: '',
    quota: '10 requisições por dia',
    popular: false,
    ctaLabel: 'Começar Grátis',
    ctaHref: '/registro',
    features: [
      'Consulta oficial de NCM e NBS',
      'Busca de fundamentação LC 214/2025',
      'Cálculo tributário unitário (1 item/vez)',
      'Bloqueio automático após 10 usos no dia',
    ],
  },
  {
    name: 'Starter',
    suite: '+ Suite 01',
    price: 'R$ 29',
    period: '/mês',
    quota: '1.500 requisições por mês',
    popular: false,
    ctaLabel: 'Assinar Starter',
    ctaHref: '/checkout?plan=STARTER',
    features: [
      'Tudo do plano Free Tier',
      'Sem limite diário de 10 usos',
      'Auditoria em lote de até 25 itens',
      'Memória de cálculo e transição 2026–2033',
    ],
  },
  {
    name: 'Pro',
    suite: '+ Suite 02',
    price: 'R$ 69',
    period: '/mês',
    quota: '10.000 requisições por mês',
    popular: true,
    ctaLabel: 'Assinar Pro',
    ctaHref: '/checkout?plan=PRO',
    features: [
      'Tudo do plano Starter',
      'Lotes de até 100 itens por chamada',
      'Calculadora oficial Simples Nacional',
      'Comparador Simples vs. Regime Regular',
    ],
  },
  {
    name: 'Enterprise',
    suite: '+ Suite 03',
    price: 'R$ 129',
    period: '/mês',
    quota: '50.000 requisições por mês',
    popular: false,
    ctaLabel: 'Assinar Enterprise',
    ctaHref: '/checkout?plan=ENTERPRISE',
    features: [
      'Tudo do plano Pro',
      'Lotes de até 500 itens + acesso API REST',
      'Gerador de XML e Validador XSD oficial',
      'Emissor nativo de DANFSe em PDF',
    ],
  },
];

const FAQS = [
  {
    q: 'Preciso instalar Java, Go ou banco de dados no meu computador?',
    a: 'Não. Os 3 motores oficiais da Receita Federal e a base SQLite da LC 214/2025 rodam integralmente nos nossos servidores em nuvem. Você só precisa colar o comando MCP na sua IA.',
  },
  {
    q: 'Eu pago algum valor extra por tokens de IA ao usar o fiscalRTC?',
    a: 'Não. Você utiliza a sua própria conta do Claude, Antigravity, Cursor, ChatGPT ou Gemini. A assinatura do fiscalRTC cobre exclusivamente o acesso e o processamento nos motores fiscais.',
  },
  {
    q: 'Os cálculos seguem oficialmente a Lei Complementar 214/2025?',
    a: 'Sim. Nossa Camada A executa diretamente os repositórios open-source oficiais publicados pela Receita Federal do Brasil e pelo SERPRO, acompanhando cada Nota Técnica publicada durante a transição de 2026 a 2033.',
  },
  {
    q: 'O que acontece quando minhas 10 requisições grátis do dia acabam?',
    a: 'O Gatekeeper bloqueia novas chamadas até a virada do dia e retorna um link direto no chat caso você queira destravar imediatamente com um plano a partir de R$ 29/mês.',
  },
  {
    q: 'Ao fazer upgrade de plano, preciso trocar a chave na minha IA?',
    a: 'Não. Assim que o pagamento via PIX ou Cartão é confirmado, sua chave atual recebe automaticamente a nova quota mensal e as novas suites de ferramentas MCP.',
  },
  {
    q: 'O fiscalRTC serve tanto para contadores quanto para desenvolvedores de ERP?',
    a: 'Sim. Contadores e tributaristas operam tudo em linguagem natural dentro do chat da IA, enquanto engenheiros de software e ERPs podem validar XMLs, XSDs, gerar DANFSe em PDF e consumir a API REST no plano Enterprise.',
  },
];

export function ComparisonPricingFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* #06 — Planos & Suites MCP */}
      <section
        id="planos"
        className="w-full bg-[#0E1635] border-b border-[#283873]"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-[88px] py-20 md:py-[104px] flex flex-col gap-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col gap-3 max-w-[660px]">
              <h2 className="font-serif text-[#F4F1EA] text-4xl md:text-[50px] leading-[1.08] tracking-[-0.02em] font-normal">
                Transparência de livro-razão. Escale conforme o escritório.
              </h2>
              <p className="text-[#A8B5D6] text-base leading-7">
                Comece gratuitamente com 10 usos diários. Cada nível desbloqueia uma nova suite de ferramentas oficiais da Receita Federal — sem taxa oculta por token.
              </p>
            </div>
            <span className="font-mono text-xs px-3.5 py-2 rounded-[6px] bg-[#192554] border border-[#283873] text-[#C8B282] w-fit">
              PIX ou Cartão · Ativação instantânea na mesma chave
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`relative p-7 rounded-[8px] flex flex-col justify-between transition-colors ${
                  plan.popular
                    ? 'bg-[#192554] border border-[#D4A843]'
                    : 'bg-[#141E44] border border-[#283873]'
                }`}
              >
                {plan.popular && <BlueprintCorners />}

                <div className="flex flex-col gap-5">
                  <div
                    className={`flex flex-col gap-2 pb-5 border-b border-dashed ${
                      plan.popular ? 'border-[#C8B282]/40' : 'border-[#283873]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-[#F4F1EA] text-2xl font-normal">
                        {plan.name}
                      </span>
                      <span
                        className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-[4px] ${
                          plan.popular
                            ? 'bg-[#D4A843]/15 border border-[#D4A843]/45 text-[#D4A843]'
                            : 'bg-[#0D1532] border border-[#283873] text-[#C8B282]'
                        }`}
                      >
                        {plan.popular ? 'Recomendado' : plan.suite}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1 pt-2 tabular-fiscal">
                      <span className="text-[#F4F1EA] text-4xl font-bold font-mono tracking-tight">
                        {plan.price}
                      </span>
                      {plan.period && (
                        <span className="text-sm text-[#A8B5D6]">
                          {plan.period}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono text-[#A8B5D6]">
                      {plan.quota}
                    </span>
                  </div>

                  <ul className="flex flex-col gap-3 text-sm text-[#E2E8F8] leading-5">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#D4A843] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={plan.ctaHref}
                  className={`w-full py-3.5 mt-7 rounded-[6px] text-sm font-bold text-center transition-all ${
                    plan.popular
                      ? 'bg-[#D4A843] text-[#0E1635] hover:brightness-105'
                      : 'bg-[#192554] border border-[#394D94] text-[#F4F1EA] hover:bg-[#21306B]'
                  }`}
                >
                  {plan.ctaLabel}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* #07 — FAQ Editorial em Linhas Tracejadas */}
      <section
        id="faq"
        className="w-full bg-[#141E44] border-b border-[#283873]"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-[88px] py-20 md:py-[96px] grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 flex flex-col gap-3">
            <h2 className="font-serif text-[#F4F1EA] text-4xl md:text-[46px] leading-[1.08] tracking-[-0.02em] font-normal">
              Sem letras miúdas.
            </h2>
            <p className="text-[#A8B5D6] text-sm leading-6">
              Tudo o que você precisa saber antes de conectar os motores oficiais da Reforma Tributária na sua IA.
            </p>
          </div>

          <div className="lg:col-span-8 flex flex-col border-t border-dashed border-[#C8B282]/35">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="border-b border-dashed border-[#C8B282]/28"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-xs text-[#C8B282] shrink-0">
                        0{idx + 1}
                      </span>
                      <span className="text-[#F4F1EA] text-base font-medium leading-6 group-hover:text-[#D4A843] transition-colors">
                        {item.q}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#C8B282] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#D4A843]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pl-8 pr-6 pb-6 text-sm text-[#A8B5D6] leading-6">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="w-full bg-[#0E1635] border-b border-[#283873]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-[88px] py-20 md:py-[104px]">
          <div className="relative p-10 md:p-16 rounded-[10px] bg-[#141E44] border border-[#283873] flex flex-col items-center text-center gap-6 overflow-hidden">
            <BlueprintCorners />

            <h2 className="font-serif text-[#F4F1EA] text-4xl sm:text-5xl md:text-[58px] leading-[1.06] tracking-[-0.02em] font-normal max-w-[780px]">
              Traga precisão notarial para a sua inteligência artificial.
            </h2>

            <p className="text-[#A8B5D6] text-base leading-7 max-w-[560px]">
              Crie sua conta com Google em segundos e faça até 10 consultas oficiais por dia gratuitamente direto no Claude, Antigravity, Cursor ou ChatGPT.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/registro"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-[6px] bg-[#D4A843] text-[#0E1635] text-base font-bold hover:brightness-105 transition-all"
              >
                Criar Conta Grátis
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-[6px] bg-[#0D1532] border border-[#283873] text-[#F4F1EA] text-base font-medium hover:border-[#D4A843]/50 transition-colors"
              >
                <LayoutDashboard className="w-4 h-4 text-[#C8B282]" />
                Acessar Console
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Monumental Footer */}
      <footer className="relative w-full bg-[#0E1635] overflow-hidden">
        <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-[88px] pt-14 pb-10 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-dashed border-[#283873]">
            <div className="flex flex-col gap-1.5">
              <span className="inline-flex items-end gap-[3px] text-[#F4F1EA] text-[28px] leading-[28px] font-semibold tracking-[-0.02em] [font-family:var(--font-chakra-petch)]">
                <span>Fiscal</span>
                <RTCWordmarkGlyph className="w-[34.5px] h-[24px] mb-[4.8px]" />
              </span>
              <span className="text-xs text-[#A8B5D6]">
                Infraestrutura Fiscal Headless &amp; Gateway MCP (LC 214/2025)
              </span>
            </div>

            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#192554] border border-[#283873]">
              <span className="w-2 h-2 rounded-full bg-[#0ECB81]" />
              <span className="font-mono text-xs text-[#E2E8F8]">
                Todos os 3 motores RFB operacionais
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-dashed border-[#283873]">
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C8B282]">
                Base Oficial
              </span>
              <p className="text-[13px] text-[#A8B5D6] leading-6 max-w-[380px]">
                Baseado nos motores open-source oficiais da Receita Federal &amp; SERPRO (Licença MIT). Atualizado a cada Nota Técnica da LC 214/2025.
              </p>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-2 text-[13px] text-[#A8B5D6]">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C8B282] mb-1">
                Plataforma
              </span>
              <a href="#como-funciona" className="hover:text-[#F4F1EA] transition-colors">
                Setup MCP
              </a>
              <a href="#motores" className="hover:text-[#F4F1EA] transition-colors">
                Motores RFB
              </a>
              <a href="#reforma-tributaria" className="hover:text-[#F4F1EA] transition-colors">
                LC 214/2025
              </a>
              <Link href="/dashboard" className="hover:text-[#D4A843] transition-colors">
                Planos &amp; Console
              </Link>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-2 text-[13px] text-[#A8B5D6]">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C8B282] mb-1">
                Jurídico &amp; LGPD
              </span>
              <a href="#faq" className="hover:text-[#F4F1EA] transition-colors">
                Política de Privacidade
              </a>
              <a href="#faq" className="hover:text-[#F4F1EA] transition-colors">
                Termos de Uso
              </a>
              <a href="#faq" className="hover:text-[#F4F1EA] transition-colors">
                Conformidade LGPD
              </a>
              <a href="#motores" className="hover:text-[#F4F1EA] transition-colors">
                Licença MIT (RFB)
              </a>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-2 text-[13px] text-[#A8B5D6]">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C8B282] mb-1">
                Redes &amp; Contato
              </span>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#F4F1EA] transition-colors"
              >
                GitHub
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#F4F1EA] transition-colors"
              >
                LinkedIn
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#F4F1EA] transition-colors"
              >
                X / Twitter
              </a>
              <a
                href="mailto:contato@fiscalrtc.com.br"
                className="font-mono text-xs text-[#E2E8F8] hover:text-[#D4A843] transition-colors pt-0.5"
              >
                contato@fiscalrtc.com.br
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] font-mono text-[#A8B5D6]">
            <span>© 2026 fiscalRTC. Todos os direitos reservados.</span>
            <span>São Paulo, Brasil · Infraestrutura Headless MCP</span>
          </div>
        </div>

        {/* Monumental subtle serif watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none w-full text-center font-serif italic text-[110px] sm:text-[170px] md:text-[230px] leading-[0.82] tracking-[-0.04em] text-[#C8B282]/[0.06] -mb-6"
        >
          fiscalRTC
        </div>
      </footer>
    </>
  );
}
