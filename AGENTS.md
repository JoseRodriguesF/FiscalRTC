# AGENTS.md — Contexto Oficial do Projeto fiscalRTC

## 1. Identidade & Independência Institucional
- **Produto:** **fiscalRTC** — Plataforma SaaS de Infraestrutura Fiscal Headless & Gateway MCP para a Reforma Tributária (LC 214/2025) e evolução para suíte fiscal/contábil.
- **Autoria:** Projeto autoral independente de **José Antônio Rodrigues Feitosa**.
- **Regra de Desvinculação:** O **fiscalRTC** é completamente independente e **NÃO** possui vínculo institucional, comercial, de marca ou de pacotes (`@suporteintech/*`) com a Suporte In Tech. Nunca associe código, pacotes, domínios, textos de interface ou documentação do `fiscalRTC` à Suporte In Tech.

---

## 2. Arquitetura em 2 Camadas Desacopladas
1. **Camada A (`rtc-headless/`):** Core tributário upstream (3 motores open-source MIT da Receita Federal/SERPRO: Regime Regular Java 25, Simples Nacional Java 25 e Gerador DANFSe Go 1.27 + SQLite Read-Only `calculadora-pro.db`).
   - **Restrição:** Deve permanecer puro, stateless e em rede privada (`rtc_internal_net` / `*.railway.internal`). Nunca adicionar usuários, planos, pagamento ou protocolo MCP diretamente aqui, garantindo `git pull` limpo a cada atualização da RFB.
2. **Camada B (`fiscalrtc/fiscalrtc_api` e `fiscalrtc/fiscalrtc_front-end`):** Camada comercial SaaS proprietária.
   - `fiscalrtc_api`: Fastify 5 + TypeScript + `@modelcontextprotocol/sdk` + Prisma ORM (PostgreSQL) + Redis + CLI STDIO Proxy (`@fiscalrtc/mcp`).
   - `fiscalrtc_front-end`: Next.js 15 (App Router) + React 19 + Tailwind CSS v4 (Control Plane Self-Service: `/`, `/login`, `/dashboard`, `/checkout`).

---

## 3. Documentos de Referência Obrigatórios (`docs/`)
Antes de propor mudanças arquiteturais, novos módulos ou deploys, consulte:
- `docs/ESPECIFICACAO_COMPLETA_E_SYSTEM_DESIGN.md` — **Documento Mestre (System Design Blueprint)**: função de cada módulo, personas, 13 tools, stack, fluxos do Gatekeeper/Redis/AbacatePay, schema Prisma e guia completo de deploy.
- `docs/ARQUITETURA.md` — Visão de produto, camadas, planos, 13 tools MCP e Design System (Paper Pro `01M876PEN7Y8KKTTGE14XR43BJ`).
- `docs/REQUISITOS_CONTABEIS.md` — Requisitos funcionais (`RF-01` a `RF-05`) e não funcionais (`RNF-01` a `RNF-03`) das Fases 2 a 4.
- `docs/PLANEJAMENTO_SCRUM.md` — Backlog Scrum completo (Releases 1.0 a 4.0 / Sprints 1 a 15) e diagnóstico baseline.
- `docs/DEPLOY_E_PAGAMENTOS.md` — Ordem de deploy Fase 1 (Railway + Vercel), decisão pelo gateway **AbacatePay API v2** e pendências críticas antes de produção.

---

## 4. Diretrizes de Engenharia & Produção
- **Zero mocks em produção:** Substituir `InMemoryDatabase`, fallbacks determinísticos (`ENABLE_DETERMINISTIC_FALLBACK=false`), mock de Google OAuth e endpoint inseguro `POST /api/checkout/confirm` antes do Go-Live.
- **Pagamentos:** Gateway oficial definido é **AbacatePay (API v2)** com ativação/renovação/cancelamento exclusivamente via webhook assinado (HMAC) e idempotente.
- **Design System:** Estética institucional financeira em `#0C0C0E`, `#16161A`, `#1F1F25`, `#FFFFFF`, `#0ECB81` e `#F6465D`, tipografia `Geist` / `Geist Mono`.
- **Metodologia:** Execução orientada a Scrum/Kanban, seguindo rigorosamente o DoR e DoD definidos em `docs/PLANEJAMENTO_SCRUM.md`.
