'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X, ArrowRight } from 'lucide-react';
import { RTCWordmarkGlyph } from './AccountingSymbols';

const NAV_LINKS = [
  { href: '#como-funciona', label: 'Setup MCP' },
  { href: '#motores', label: 'Motores RFB' },
  { href: '#dia-a-dia', label: 'Rotina Fiscal' },
  { href: '#reforma-tributaria', label: 'LC 214/2025' },
  { href: '#planos', label: 'Planos' },
  { href: '#faq', label: 'FAQ' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="w-full relative z-50 border-b border-[#283873] bg-[#141E44]">
      <div className="max-w-[1440px] mx-auto h-20 px-6 md:px-[88px] flex items-center justify-between gap-4">
        {/* Brand Wordmark (Fiscal + Continuous-Beam RTC) */}
        <Link href="/" className="flex items-center group shrink-0">
          <span className="inline-flex items-end gap-[3px] text-[#F4F1EA] text-[28px] md:text-[31px] leading-[28px] md:leading-[31px] font-semibold tracking-[-0.02em] [font-family:var(--font-chakra-petch)]">
            <span>Fiscal</span>
            <RTCWordmarkGlyph className="w-[34.5px] h-[24px] md:w-[38px] md:h-[26.5px] mb-[4.8px] md:mb-[5.4px]" />
          </span>
        </Link>

        {/* Clean Flat Navigation */}
        <nav className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] font-medium text-[#A8B5D6] hover:text-[#F4F1EA] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <Link
            href="/login"
            className="px-4 py-2 rounded-[6px] bg-transparent border border-[#283873] text-[#F4F1EA] text-sm font-medium hover:bg-[#192554] transition-colors"
          >
            Entrar
          </Link>
          <Link
            href="/registro"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[6px] bg-[#D4A843] text-[#0E1635] text-sm font-bold hover:brightness-105 transition-all"
          >
            Criar Conta Grátis
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Abrir menu"
          className="lg:hidden p-2 rounded-[6px] bg-[#192554] border border-[#283873] text-white hover:bg-[#22316B] transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#283873] bg-[#141E44] px-6 py-5 flex flex-col gap-4">
          <nav className="flex flex-col gap-2 text-sm font-medium text-[#E2E8F8]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 px-3 rounded-[6px] hover:bg-[#192554] hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-[#283873]">
            <Link
              href="/login"
              className="px-4 py-2.5 rounded-[6px] bg-[#192554] border border-[#283873] text-white text-sm font-semibold text-center"
            >
              Entrar
            </Link>
            <Link
              href="/registro"
              className="px-4 py-2.5 rounded-[6px] bg-[#D4A843] text-[#0E1635] text-sm font-bold text-center"
            >
              Criar Conta Grátis
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
