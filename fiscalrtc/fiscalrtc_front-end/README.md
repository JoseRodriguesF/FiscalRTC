# ⚖️ fiscalRTC — Front-End (`fiscalrtc_front-end`)

Aplicação Web do **fiscalRTC** (projeto autoral independente de **José Antônio Rodrigues Feitosa**) construída em **Next.js + React 19 + TypeScript + Tailwind CSS v4**, pronta para deploy na **Vercel**.

## Telas Implementadas (1:1 com o Design System no Paper `01M876PEN7Y8KKTTGE14XR43BJ`)

1. **`/` (Landing Page — 10 Seções):** Hero, Faixa de IAs Compatíveis (Claude, Antigravity, Cursor, ChatGPT/Codex, Gemini), Como Funciona em 3 Passos, Os 3 Motores Oficiais da Receita Federal, Comparativo IA Comum vs. fiscalRTC, Casos de Uso, Tabela de Planos (`R$ 0 / R$ 29 / R$ 69 / R$ 129`), FAQ e CTA Final.
2. **`/login` (Login & Onboarding com Google OAuth):** Autenticação 1-clique com Google e e-mail/senha integrada à `fiscalrtc_api`.
3. **`/dashboard` (Console & Dashboard Headless):** Medidor de Consumo Mensal (`Ativo` em verde), Chave de Teste Free Tier (`Bloqueado` em vermelho), copiador do comando `npx @fiscalrtc/mcp --key ...`, simulador ao vivo do Gatekeeper MCP e status das 4 Suites.
4. **`/checkout` (Checkout PIX Instantâneo & Cartão):** Seleção entre Starter (`R$ 29/mês`), Pro (`R$ 69/mês`) e Enterprise (`R$ 129/mês`) com liberação imediata da chave MCP atual.

## Como Executar

```bash
npm install
npm run dev
```
