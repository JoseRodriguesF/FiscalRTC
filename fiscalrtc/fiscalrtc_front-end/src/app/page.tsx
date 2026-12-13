import React from 'react';
import { Navbar } from '@/components/landing/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { DashboardPreviewSection } from '@/components/landing/DashboardPreviewSection';
import { DailyWorkflowSection } from '@/components/landing/DailyWorkflowSection';
import { OriginSection } from '@/components/landing/OriginSection';
import { TaxReformSection } from '@/components/landing/TaxReformSection';
import { ComparisonPricingFaq } from '@/components/landing/ComparisonPricingFaq';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#141E44] text-white flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col">
        {/* Hero + Harnesses Strip */}
        <HeroSection />
        {/* Showcase Unico da Interface (Control Plane Azul Safra & Branco) */}
        <DashboardPreviewSection />
        {/* #01 Setup MCP (60s) -> #02 3 Motores RFB -> #03 Rotina Fiscal */}
        <DailyWorkflowSection />
        {/* #04 Paradoxo & Comparativo Direto (Unificado: Maos+Cerebro -> Cards -> Manifesto) */}
        <OriginSection />
        {/* #05 Contexto LC 214/2025 + Cronograma 2026-2033 */}
        <TaxReformSection />
        {/* #06 Planos & Suites -> #07 FAQ Tracejado -> CTA Final & Footer Monumental */}
        <ComparisonPricingFaq />
      </main>
    </div>
  );
}
