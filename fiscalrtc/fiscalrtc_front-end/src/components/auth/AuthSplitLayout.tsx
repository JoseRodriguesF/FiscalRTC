'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { RTCWordmarkGlyph } from '@/components/landing/AccountingSymbols';
import { AuthShowcasePanel } from './AuthShowcasePanel';

interface AuthSplitLayoutProps {
  title: string;
  subtitle: string;
  googleLabel: string;
  dividerLabel: string;
  loading?: boolean;
  onGoogleAuth: () => void;
  footerSwitchText: string;
  footerSwitchLinkLabel: string;
  footerSwitchHref: string;
  legalPrefix: string;
  children: React.ReactNode;
}

export function AuthSplitLayout({
  title,
  subtitle,
  googleLabel,
  dividerLabel,
  loading = false,
  onGoogleAuth,
  footerSwitchText,
  footerSwitchLinkLabel,
  footerSwitchHref,
  legalPrefix,
  children,
}: AuthSplitLayoutProps) {
  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden w-full bg-white text-[#141E44] grid grid-cols-1 lg:grid-cols-[44%_56%]">
      {/* LEFT PANEL: Clean Minimalist Auth Column (exact 44% reference proportion, zero scroll) */}
      <div className="relative h-full flex flex-col items-center justify-center px-6 sm:px-10 py-6 overflow-hidden">
        {/* Subtle radial dot texture along the bottom corners */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%] opacity-[0.32]"
          style={{
            backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
            backgroundSize: '16px 16px',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
          }}
        />

        {/* Discreet Floating Back Link (takes 0px of vertical flow) */}
        <Link
          href="/"
          className="absolute top-5 left-6 z-20 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#94A3B8] hover:text-[#141E44] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Início</span>
        </Link>

        {/* Perfectly Centered Compact Auth Stack */}
        <div className="relative z-10 w-full max-w-[368px] mx-auto flex flex-col items-center">
          {/* Official Centered FiscalRTC Wordmark */}
          <Link
            href="/"
            className="inline-flex items-end gap-[2.5px] text-[#141E44] text-[24px] leading-[24px] font-semibold tracking-[-0.02em] [font-family:var(--font-chakra-petch)] mb-3.5 hover:opacity-90 transition-opacity"
          >
            <span>Fiscal</span>
            <RTCWordmarkGlyph
              letterColor="#141E44"
              beamColor="#D4A843"
              className="w-[30px] h-[21px] mb-[3.5px]"
            />
          </Link>

          {/* Single-Line Crisp Heading & Concise Subtitle */}
          <div className="flex flex-col items-center text-center gap-1.5 mb-5">
            <h1 className="text-[24px] xl:text-[27px] font-bold tracking-[-0.03em] text-[#141E44] leading-[1.15]">
              {title}
            </h1>
            <p className="text-[13px] text-[#64748B] leading-[1.45] max-w-[324px]">
              {subtitle}
            </p>
          </div>

          {/* Google OAuth Pill CTA */}
          <button
            type="button"
            onClick={onGoogleAuth}
            disabled={loading}
            className="w-full h-[44px] px-5 rounded-full bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] hover:bg-[#F8FAFC] text-[#141E44] text-[13.5px] font-semibold flex items-center justify-center gap-2.5 shadow-[0_1px_2px_rgba(20,30,68,0.03)] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            <span>{loading ? 'Conectando...' : googleLabel}</span>
          </button>

          {/* Subtle Divider */}
          <div className="w-full flex items-center gap-3 my-4">
            <div className="h-[1px] flex-1 bg-[#EAEFF6]" />
            <span className="text-[11.5px] text-[#94A3B8] font-medium whitespace-nowrap">
              {dividerLabel}
            </span>
            <div className="h-[1px] flex-1 bg-[#EAEFF6]" />
          </div>

          {/* Auth Form Content */}
          <div className="w-full">{children}</div>

          {/* Cross-link Login <-> Registro */}
          <p className="mt-4 text-[12.5px] text-[#64748B] text-center">
            {footerSwitchText}{' '}
            <Link
              href={footerSwitchHref}
              className="font-semibold text-[#141E44] hover:text-[#B4851E] underline underline-offset-4 decoration-[#D4A843]/70 transition-colors"
            >
              {footerSwitchLinkLabel}
            </Link>
          </p>

          {/* Legal Terms & LGPD Notice */}
          <p className="mt-2.5 text-[11px] text-[#94A3B8] text-center leading-relaxed max-w-[330px]">
            {legalPrefix}{' '}
            <Link
              href="/#faq"
              className="text-[#475569] underline underline-offset-2 hover:text-[#141E44] transition-colors"
            >
              termos de uso
            </Link>{' '}
            e{' '}
            <Link
              href="/#faq"
              className="text-[#475569] underline underline-offset-2 hover:text-[#141E44] transition-colors"
            >
              política de privacidade
            </Link>
            .
          </p>
        </div>
      </div>

      {/* RIGHT PANEL: Floating Rounded FiscalRTC Interface Showcase (56% width, 100vh locked) */}
      <div className="hidden lg:flex h-full min-h-0 p-3.5 xl:p-4 bg-white">
        <AuthShowcasePanel />
      </div>
    </div>
  );
}
