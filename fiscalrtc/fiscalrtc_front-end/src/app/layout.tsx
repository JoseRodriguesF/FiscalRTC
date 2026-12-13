import type { Metadata } from 'next';
import { Geist, Geist_Mono, Instrument_Serif, Chakra_Petch } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
});

const chakraPetch = Chakra_Petch({
  variable: '--font-chakra-petch',
  weight: ['500', '600', '700'],
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'FiscalRTC — Infraestrutura Fiscal Oficial da Reforma Tributária na sua IA',
  description:
    'Conecte os 3 motores oficiais da Receita Federal (Regime Regular, Simples Nacional e DANFSe — LC 214/2025) diretamente ao seu Claude, Antigravity, Cursor ou ChatGPT via MCP.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} ${chakraPetch.variable} scroll-smooth`}
    >
      <body className="bg-[#0C0C0E] text-white font-sans antialiased min-h-screen selection:bg-[#0ECB81] selection:text-[#0C0C0E]">
        {children}
      </body>
    </html>
  );
}
