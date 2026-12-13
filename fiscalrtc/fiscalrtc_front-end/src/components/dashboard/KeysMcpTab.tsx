'use client';

import React, { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';

interface KeysMcpTabProps {
  rawKey: string;
  sandboxKey: string;
  planName: string;
  apiUrl: string;
}

type HarnessFormat = 'npx' | 'claude' | 'cursor' | 'rest';

export function KeysMcpTab({
  rawKey,
  sandboxKey,
  planName,
  apiUrl,
}: KeysMcpTabProps) {
  const [revealKey, setRevealKey] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [harness, setHarness] = useState<HarnessFormat>('npx');

  const maskedKey = `${rawKey.slice(0, 12)}••••••••••••${rawKey.slice(-4)}`;

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const snippets: Record<
    HarnessFormat,
    { title: string; subtitle: string; code: string }
  > = {
    npx: {
      title: 'Thin NPX Proxy (STDIO) — @fiscalrtc/mcp',
      subtitle:
        'Execute diretamente no terminal ou cole como comando MCP no seu assistente de IA.',
      code: `npx -y @fiscalrtc/mcp --key ${rawKey}`,
    },
    claude: {
      title: 'Claude Desktop (claude_desktop_config.json)',
      subtitle:
        'Adicione dentro do objeto "mcpServers" do arquivo de configuração do Claude Desktop.',
      code: JSON.stringify(
        {
          mcpServers: {
            fiscalrtc: {
              command: 'npx',
              args: ['-y', '@fiscalrtc/mcp', '--key', rawKey],
            },
          },
        },
        null,
        2,
      ),
    },
    cursor: {
      title: 'Cursor IDE / Google Antigravity (Remote MCP)',
      subtitle:
        'Conexão HTTP Streamable JSON-RPC 2.0 sem processo local.',
      code: JSON.stringify(
        {
          mcpServers: {
            fiscalrtc: {
              url: `${apiUrl}/mcp`,
              headers: {
                'x-api-key': rawKey,
              },
            },
          },
        },
        null,
        2,
      ),
    },
    rest: {
      title: 'API REST / OpenAPI 3.1 (Integração ERP & Software Houses)',
      subtitle:
        'Chame diretamente via HTTP para validar <IBSCBS>, simular transição 2026–2033 ou gerar DANFSe em back-ends e ERPs.',
      code: `curl -X POST ${apiUrl}/api/mcp/call \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ${rawKey}" \\
  -d '{
    "tool": "rtc_calcular_tributo_unitario",
    "arguments": {
      "uf": "SP",
      "municipio": 3550308,
      "ncm": "84713012",
      "cst": "000",
      "cClassTrib": "000001",
      "baseCalculo": 10000
    }
  }'`,
    },
  };

  const activeSnippet = snippets[harness];

  return (
    <div className="flex flex-col gap-6">
      {/* Primary API Key Card */}
      <div className="p-6 md:p-7 rounded-[12px] bg-white border border-[#CBD6EA] shadow-[0_2px_10px_rgba(20,30,68,0.04)] flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[8px] bg-[#EEF2FA] border border-[#DCE3F0] flex items-center justify-center">
              <KeyRound className="w-4 h-4 text-[#141E44]" />
            </div>
            <div>
              <h2 className="text-[#141E44] text-base font-bold">
                Chave de Produção (Plano {planName})
              </h2>
              <p className="text-xs text-[#64748B]">
                Autentica chamadas via MCP, API REST e Simulador Web — atualizada automaticamente em caso de upgrade.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] font-mono text-xs font-bold w-fit">
            <ShieldCheck className="w-3.5 h-3.5" />
            Ativa
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#DCE3F0]">
          <span className="font-mono text-sm text-[#141E44] font-semibold break-all">
            {revealKey ? rawKey : maskedKey}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setRevealKey(!revealKey)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-white border border-[#CBD5E1] text-xs font-semibold text-[#141E44] hover:bg-[#F1F5F9] cursor-pointer"
            >
              {revealKey ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  Ocultar
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  Revelar
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => copyText('primary-key', rawKey)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#141E44] text-white text-xs font-bold hover:bg-[#192554] cursor-pointer"
            >
              {copiedId === 'primary-key' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copiada
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copiar Chave
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Harness & REST Integration Snippets */}
      <div className="p-6 md:p-7 rounded-[12px] bg-white border border-[#CBD6EA] shadow-[0_2px_10px_rgba(20,30,68,0.04)] flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Terminal className="w-5 h-5 text-[#141E44]" />
            <div>
              <h2 className="text-[#141E44] text-base font-bold">
                Integração Rápida — MCP &amp; API REST (ERPs)
              </h2>
              <p className="text-xs text-[#64748B]">
                Escolha seu canal (Agente de IA ou integração HTTP REST) e copie o snippet pronto com sua chave.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]">
            {(
              [
                { id: 'npx', label: 'NPX CLI' },
                { id: 'claude', label: 'Claude Desktop' },
                { id: 'cursor', label: 'Cursor / Antigravity' },
                { id: 'rest', label: 'API REST / ERP' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHarness(tab.id)}
                className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold transition-colors cursor-pointer ${
                  harness === tab.id
                    ? 'bg-[#141E44] text-white'
                    : 'text-[#64748B] hover:text-[#141E44]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[8px] bg-[#0C0C0E] border border-[#2C2C35] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#2C2C35] bg-[#121215] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
              </div>
              <Code2 className="w-3.5 h-3.5 text-[#D4A843]" />
              <span className="text-xs font-semibold text-white">
                {activeSnippet.title}
              </span>
            </div>
            <button
              type="button"
              onClick={() => copyText(`snippet-${harness}`, activeSnippet.code)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-[#1F1F25] border border-[#3E3E4A] text-xs font-semibold text-white hover:bg-[#2C2C35] cursor-pointer"
            >
              {copiedId === `snippet-${harness}` ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0ECB81]" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#CBD5E1]" />
                  Copiar
                </>
              )}
            </button>
          </div>
          <pre className="p-4 font-mono text-xs text-[#E4E4E7] overflow-x-auto leading-6">
            {activeSnippet.code}
          </pre>
        </div>
        <p className="text-xs text-[#64748B]">{activeSnippet.subtitle}</p>
      </div>

      {/* Sandbox Free Tier Key */}
      <div className="p-6 rounded-[12px] bg-white border border-[#CBD6EA] shadow-[0_2px_10px_rgba(20,30,68,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-[#141E44] text-sm font-bold">
              Chave Sandbox Free Tier (Simulação de Quota 10/10)
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Use esta chave para validar como seu agente ou ERP reage ao bloqueio automático{' '}
              <span className="font-mono text-[#141E44] font-semibold">HTTP 429</span>.
            </p>
            <span className="font-mono text-xs text-[#141E44] mt-2 inline-block px-2.5 py-1 rounded bg-[#F8FAFC] border border-[#DCE3F0]">
              {sandboxKey}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => copyText('sandbox-key', sandboxKey)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#141E44] text-xs font-bold text-white hover:bg-[#192554] shrink-0 cursor-pointer"
        >
          {copiedId === 'sandbox-key' ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Copiada
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copiar Sandbox
            </>
          )}
        </button>
      </div>
    </div>
  );
}
