# ⚖️ fiscalRTC — API & MCP Gateway (`fiscalrtc_api`)

Gateway oficial do **fiscalRTC** para **Model Context Protocol (MCP)**, **Controle de Quotas (Free Tier Diário + 3 Planos)** e **Orquestração dos 3 Motores Abertos da Receita Federal / SERPRO (LC 214/2025)**.

> **Autoria:** Projeto autoral independente de **José Antônio Rodrigues Feitosa**.

## Arquitetura & Planos

- **Free Tier (`R$ 0`):** 10 requisições/dia (máx. 1 item/vez) — **Suite 00** (`rtc_status_quota`, `rtc_consultar_ncm_nbs`, `rtc_consultar_cclasstrib`, `rtc_calcular_tributo_unitario`). Bloqueia automaticamente na 11ª requisição do dia (`HTTP 429`).
- **Plano Starter (`R$ 29/mês — ~$6`):** 1.500 reqs/mês (lotes de 25 itens) — **+Suite 01** (`rtc_auditar_operacao_observabilidade`, `rtc_calcular_base_unificada`, `rtc_consultar_incidencia_nfse`).
- **Plano Pro (`R$ 69/mês — ~$15`):** 10.000 reqs/mês (lotes de 100 itens) — **+Suite 02** (`rtc_calcular_simples_nacional`, `rtc_comparar_simples_vs_regular`, `rtc_calcular_regimes_especiais`).
- **Plano Enterprise (`R$ 129/mês — ~$25`):** 50.000 reqs/mês (lotes de 500 itens + API REST) — **+Suite 03** (`rtc_gerar_xml_dfe`, `rtc_validar_xsd_dfe`, `rtc_gerar_danfse_pdf`).

## Como Executar

```bash
npm install
npm test
npm run dev
```
