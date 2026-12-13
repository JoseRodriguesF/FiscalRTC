# ⚖️ fiscalRTC — Infraestrutura Fiscal Headless & MCP da Reforma Tributária (LC 214/2025)

**Autor & Fundador:** José Antônio Rodrigues Feitosa  
**Natureza:** Produto SaaS autoral independente (sem vínculo institucional ou comercial com terceiros).

O **fiscalRTC** é uma plataforma de **Headless Software Fiscal (Zero-UI Operacional)** construída sobre os **3 motores oficiais de código aberto (MIT)** publicados pela **Receita Federal do Brasil e SERPRO** para a **Reforma Tributária do Consumo (LC 214/2025)**.

A plataforma permite que contadores, tributaristas, analistas fiscais e engenheiros de ERP executem cálculos tributários, auditorias de memória de cálculo, simulações de transição (2026–2033), arbitragem Simples Nacional vs. Regime Regular, validação XSD e emissão de DANFSe em PDF diretamente de dentro de seus Harnesses de IA (**Claude Desktop/Code, Google Antigravity, Cursor, OpenAI Codex/ChatGPT e Gemini CLI**), combinando **Gateway MCP + Control Plane Web Self-Service**.

---

## 📁 Estrutura do Workspace

```text
FiscalRTC/
├── AGENTS.md                        # Contexto técnico e diretrizes para agentes de IA
├── README.md                        # Visão geral do projeto (este arquivo)
├── docs/                            # Base oficial de engenharia, produto e governança
│   ├── ARQUITETURA.md               # Arquitetura em 2 camadas, 13 tools MCP, planos e Design System
│   ├── REQUISITOS_CONTABEIS.md      # Levantamento de requisitos (6 pilares, RF-01..05, RNF-01..03)
│   ├── PLANEJAMENTO_SCRUM.md        # Backlog completo (Releases 1.0 a 4.0 / Sprints 1 a 15)
│   └── DEPLOY_E_PAGAMENTOS.md       # Ordem de deploy (Railway + Vercel), AbacatePay v2 e pendências
├── rtc-headless/                    # Camada A — Core Tributário Upstream (RFB/SERPRO puro e privado)
│   ├── database/                    # Base SQLite Read-Only (calculadora-pro.db — 73+ migrações Flyway)
│   └── engines/
│       ├── calculadora-rtc-regime-regular/    # Java 25 + Spring Boot 4.1.2 (JEXL3, JAXB, Caffeine)
│       ├── calculadora-rtc-simples-nacional/  # Java 25 + Spring Boot 4.1.2 (NT 2026.005, Fator R)
│       └── calculadora-rtc-gerador-danfse/    # Go 1.27+ + Echo + Folio PDF / WebAssembly
└── fiscalrtc/                       # Camada B — Camada Comercial SaaS (fiscalRTC)
    ├── fiscalrtc_api/               # Back-End, Gatekeeper de Quotas & MCP Gateway (Fastify 5 + Prisma)
    └── fiscalrtc_front-end/         # Web Control Plane & Landing Page (Next.js 15 + React 19 + Tailwind v4)
```

---

## 📚 Documentação Central

- **[Arquitetura, Monetização & Design System](docs/ARQUITETURA.md)** — Separação `rtc-headless` vs. Gateway SaaS, catálogo das 13 tools MCP, tiers de planos (`Free`, `Starter`, `Pro`, `Enterprise`) e telas oficiais no Paper Pro (`01M876PEN7Y8KKTTGE14XR43BJ`).
- **[Requisitos & Planejamento Contábil](docs/REQUISITOS_CONTABEIS.md)** — Evolução para suíte contábil/fiscal 360º (DF-e/SPED, Lucro Presumido/Real, conferência CFOP/CST/NCM, plano de contas, conciliação OFX/CNAB, demonstrativos, portal cliente–contador e módulo trabalhista).
- **[Planejamento Scrum Completo](docs/PLANEJAMENTO_SCRUM.md)** — Governança ágil, diagnóstico baseline e Product Backlog detalhado em **4 Releases e 15 Sprints**, com foco imediato no **Go-Live da Release 1.0 (Sprints 1–3)**.
- **[Deploy, Infraestrutura & Pagamentos](docs/DEPLOY_E_PAGAMENTOS.md)** — Ordem de deploy de baixo para cima (Railway privado + Vercel Edge), especificação de assinatura recorrente via **AbacatePay API v2** e checklist de pendências críticas pré-produção.

---

## ⚡ Execução Local Rápida (Camada B)

### 1. Back-End & MCP Gateway (`fiscalrtc/fiscalrtc_api`)
```bash
cd fiscalrtc/fiscalrtc_api
npm install
npm test
npm run dev
```

### 2. Front-End & Control Plane (`fiscalrtc/fiscalrtc_front-end`)
```bash
cd fiscalrtc/fiscalrtc_front-end
npm install
npm run dev
```

> Para detalhes de build dos 3 motores oficiais em `rtc-headless/`, geração do `calculadora-pro.db` e deploy em produção, consulte [`docs/DEPLOY_E_PAGAMENTOS.md`](docs/DEPLOY_E_PAGAMENTOS.md).
