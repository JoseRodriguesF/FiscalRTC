'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { RTCWordmarkGlyph } from '@/components/landing/AccountingSymbols';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

type PlanChoice = 'STARTER' | 'PRO' | 'ENTERPRISE';

const PLAN_OPTIONS: Record<PlanChoice, { name: string; price: number; desc: string }> = {
  STARTER: {
    name: 'Plano Starter',
    price: 29,
    desc: '1.500 reqs/mês • Lotes de 25 itens',
  },
  PRO: {
    name: 'Plano Pro',
    price: 69,
    desc: '10.000 reqs/mês • Simples Nacional',
  },
  ENTERPRISE: {
    name: 'Plano Enterprise',
    price: 129,
    desc: '50.000 reqs/mês • XML e DANFSe PDF',
  },
};

export default function CheckoutPage() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<PlanChoice>('PRO');
  const [paymentMethod, setPaymentMethod] = useState<'PIX' | 'CARD'>('PIX');
  const [copiedPix, setCopiedPix] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const currentPlan = PLAN_OPTIONS[selectedPlan];

  const handleCopyPix = () => {
    navigator.clipboard.writeText(
      `00020126580014br.gov.bcb.pix0136fiscalrtc-${selectedPlan.toLowerCase()}-${currentPlan.price}`,
    );
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2000);
  };

  const handleConfirmPayment = async () => {
    setConfirming(true);
    try {
      await fetch(`${API_URL}/api/checkout/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: selectedPlan,
          paymentMethod,
        }),
      });
    } catch {
      // Prossegue para o dashboard atualizado
    } finally {
      setConfirming(false);
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#141E44] flex flex-col">
      {/* Inverted Light Header (White primary + Safra Navy & Gold details) */}
      <header className="w-full h-[76px] border-b border-[#E6ECF5] bg-white">
        <div className="max-w-[1440px] mx-auto h-full px-6 md:px-[80px] flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <span className="inline-flex items-end gap-[3px] text-[#141E44] text-[28px] leading-[28px] font-semibold tracking-[-0.02em] [font-family:var(--font-chakra-petch)]">
              <span>Fiscal</span>
              <RTCWordmarkGlyph
                letterColor="#141E44"
                className="w-[34.5px] h-[24px] mb-[4.8px]"
              />
            </span>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#EEF2FA] border border-[#D8E2F4] text-[#141E44] font-semibold">
              Checkout Seguro
            </span>
          </Link>
          <Link
            href="/dashboard"
            className="text-[#475569] hover:text-[#141E44] text-sm font-semibold transition-colors"
          >
            ← Voltar para a Dashboard
          </Link>
        </div>
      </header>

      {/* Pure White Body */}
      <main className="flex-grow max-w-[1360px] mx-auto w-full px-6 md:px-[80px] py-12 flex flex-col lg:flex-row items-start justify-center gap-8">
        {/* 1. Escolha seu Plano */}
        <div className="w-full lg:w-[540px] p-8 rounded-[10px] bg-white border border-[#DCE3F0] shadow-[0_6px_24px_rgba(20,30,68,0.04)] flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-[#141E44] text-[22px] font-bold tracking-[-0.02em]">
              1. Escolha seu Plano
            </h1>
            <p className="text-[#64748B] text-xs">
              Sua chave MCP atual é promovida automaticamente após confirmação.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {(['STARTER', 'PRO', 'ENTERPRISE'] as PlanChoice[]).map((tier) => {
              const item = PLAN_OPTIONS[tier];
              const isSelected = selectedPlan === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setSelectedPlan(tier)}
                  className={`w-full px-5 py-4 rounded-[8px] bg-white flex items-center justify-between text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-2 border-[#141E44] shadow-[0_4px_14px_rgba(20,30,68,0.08)]'
                      : 'border border-[#DCE3F0] hover:border-[#94A3B8]'
                  }`}
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-[#141E44] text-base font-bold flex items-center gap-2">
                      {item.name}
                      {isSelected && (
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#141E44] text-white">
                          Selecionado
                        </span>
                      )}
                    </span>
                    <span className="text-[#64748B] text-[13px]">{item.desc}</span>
                  </div>
                  <span className="font-mono text-[#141E44] text-lg font-bold shrink-0">
                    R$ {item.price}/mês
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 pt-4 border-t border-[#E2E8F0] text-sm text-[#334155]">
            <span>✓ Liberação imediata na sua chave atual</span>
            <span>✓ Remove o bloqueio diário de 10 requisições</span>
            <span>✓ Cancelamento livre a qualquer momento</span>
          </div>
        </div>

        {/* 2. Pagamento */}
        <div className="w-full lg:w-[500px] p-8 rounded-[10px] bg-white border border-[#DCE3F0] border-t-4 border-t-[#141E44] shadow-[0_6px_24px_rgba(20,30,68,0.05)] flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[#141E44] text-[22px] font-bold tracking-[-0.02em]">
              2. Pagamento
            </h2>
            <span className="font-mono text-[11px] px-2.5 py-1 rounded bg-[#EEF2FF] text-[#141E44] font-semibold">
              AbacatePay v2
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('PIX')}
              className={`py-3 rounded-[6px] bg-white text-[#141E44] text-sm font-bold cursor-pointer transition-all ${
                paymentMethod === 'PIX'
                  ? 'border-2 border-[#141E44]'
                  : 'border border-[#DCE3F0] text-[#64748B] hover:border-[#94A3B8]'
              }`}
            >
              PIX Instantâneo
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('CARD')}
              className={`py-3 rounded-[6px] bg-white text-[#141E44] text-sm font-bold cursor-pointer transition-all ${
                paymentMethod === 'CARD'
                  ? 'border-2 border-[#141E44]'
                  : 'border border-[#DCE3F0] text-[#64748B] hover:border-[#94A3B8]'
              }`}
            >
              Cartão de Crédito
            </button>
          </div>

          {paymentMethod === 'PIX' ? (
            <div className="flex items-center gap-5 p-5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="w-[108px] h-[108px] p-2.5 rounded-[6px] bg-white border border-[#DCE3F0] flex items-center justify-center shrink-0">
                <svg width="88" height="88" viewBox="0 0 120 120" fill="none">
                  <rect x="4" y="4" width="34" height="34" stroke="#141E44" strokeWidth="6" />
                  <rect x="14" y="14" width="14" height="14" fill="#141E44" />
                  <rect x="82" y="4" width="34" height="34" stroke="#141E44" strokeWidth="6" />
                  <rect x="92" y="14" width="14" height="14" fill="#141E44" />
                  <rect x="4" y="82" width="34" height="34" stroke="#141E44" strokeWidth="6" />
                  <rect x="14" y="92" width="14" height="14" fill="#141E44" />
                  <rect x="48" y="46" width="24" height="24" fill="#141E44" />
                  <rect x="78" y="80" width="28" height="28" fill="#141E44" />
                </svg>
              </div>
              <div className="flex flex-col gap-3">
                <p className="text-[#334155] text-sm leading-5">
                  Escaneie o QR Code ou copie o código PIX para liberar seu plano na hora.
                </p>
                <button
                  type="button"
                  onClick={handleCopyPix}
                  className="w-fit px-4 py-2 rounded-[6px] bg-[#141E44] text-white text-[13px] font-semibold hover:bg-[#192554] transition-colors cursor-pointer"
                >
                  {copiedPix ? 'Código PIX Copiado!' : 'Copiar Código PIX'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3 p-5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]">
              <input
                type="text"
                placeholder="Número do Cartão"
                defaultValue="4532 •••• •••• 8891"
                className="px-3.5 py-2.5 rounded-[6px] bg-white border border-[#CBD5E1] text-[#0F172A] text-sm focus:outline-none focus:border-[#141E44]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Validade (MM/AA)"
                  defaultValue="08/30"
                  className="px-3.5 py-2.5 rounded-[6px] bg-white border border-[#CBD5E1] text-[#0F172A] text-sm focus:outline-none focus:border-[#141E44]"
                />
                <input
                  type="text"
                  placeholder="CVC"
                  defaultValue="942"
                  className="px-3.5 py-2.5 rounded-[6px] bg-white border border-[#CBD5E1] text-[#0F172A] text-sm focus:outline-none focus:border-[#141E44]"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-[#E2E8F0] text-[#141E44]">
            <span className="text-base font-semibold">Total a pagar</span>
            <span className="font-mono text-2xl font-bold">
              R$ {currentPlan.price},00 / mês
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirmPayment}
            disabled={confirming}
            className="w-full py-4 rounded-[6px] bg-[#141E44] text-white text-[15px] font-bold hover:bg-[#192554] transition-colors cursor-pointer"
          >
            {confirming ? 'Liberando Acesso...' : 'Confirmar e Liberar Acesso →'}
          </button>

          <p className="text-center text-[11px] text-[#64748B]">
            Processado via AbacatePay API v2 • Liberação automática por webhook HMAC
          </p>
        </div>
      </main>
    </div>
  );
}
