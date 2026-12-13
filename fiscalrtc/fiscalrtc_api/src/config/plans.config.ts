export type PlanTierId = 'FREE' | 'STARTER' | 'PRO' | 'ENTERPRISE';

export interface PlanDefinition {
  id: PlanTierId;
  name: string;
  priceBrl: number;
  priceUsdAnchor: number;
  dailyLimit: number | null; // null = sem trava diária (usa limite mensal)
  monthlyLimit: number;
  maxItemsPerCall: number;
  maxSuiteUnlocked: number; // 0 = Suite 00, 1 = Suites 00..01, 2 = Suites 00..02, 3 = Suites 00..03
  features: string[];
}

export const PLANS_CATALOG: Record<PlanTierId, PlanDefinition> = {
  FREE: {
    id: 'FREE',
    name: 'Free Tier',
    priceBrl: 0,
    priceUsdAnchor: 0,
    dailyLimit: 10,
    monthlyLimit: 300,
    maxItemsPerCall: 1,
    maxSuiteUnlocked: 0,
    features: [
      'Consulta de NCM e NBS',
      'Busca de Lei LC 214/2025',
      'Cálculo de 1 item por vez',
      'Bloqueia após 10 usos no dia',
    ],
  },
  STARTER: {
    id: 'STARTER',
    name: 'Starter',
    priceBrl: 29,
    priceUsdAnchor: 6,
    dailyLimit: null,
    monthlyLimit: 1500,
    maxItemsPerCall: 25,
    maxSuiteUnlocked: 1,
    features: [
      'Tudo do plano Grátis',
      'Sem limite diário de 10 usos',
      'Auditoria de até 25 itens',
      'Memória de Cálculo e Transição',
    ],
  },
  PRO: {
    id: 'PRO',
    name: 'Pro',
    priceBrl: 69,
    priceUsdAnchor: 15,
    dailyLimit: null,
    monthlyLimit: 10000,
    maxItemsPerCall: 100,
    maxSuiteUnlocked: 2,
    features: [
      'Tudo do plano Starter',
      'Lotes de até 100 itens por nota',
      'Calculadora Simples Nacional',
      'Comparador Simples vs. Regular',
    ],
  },
  ENTERPRISE: {
    id: 'ENTERPRISE',
    name: 'Enterprise',
    priceBrl: 129,
    priceUsdAnchor: 25,
    dailyLimit: null,
    monthlyLimit: 50000,
    maxItemsPerCall: 500,
    maxSuiteUnlocked: 3,
    features: [
      'Tudo do plano Pro',
      'Lotes de até 500 itens + API',
      'Gerador de XML e Validador XSD',
      'Emissor de DANFSe em PDF',
    ],
  },
};

export interface McpToolSpec {
  name: string;
  suite: number; // 0, 1, 2, 3
  requiredPlan: PlanTierId;
  engineRepo: 'calculadora-rtc-regime-regular' | 'calculadora-rtc-simples-nacional' | 'calculadora-rtc-gerador-danfse' | 'rtc-gateway';
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export const MCP_TOOLS_CATALOG: McpToolSpec[] = [
  // ================= SUITE 00: FREE TIER (R$ 0) =================
  {
    name: 'rtc_status_quota',
    suite: 0,
    requiredPlan: 'FREE',
    engineRepo: 'rtc-gateway',
    title: 'Status da Quota & Plano MCP',
    description: 'Consulta o saldo de requisições diárias/mensais restantes da API Key atual e lista as ferramentas habilitadas no plano.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'rtc_consultar_ncm_nbs',
    suite: 0,
    requiredPlan: 'FREE',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Consultar Vigência NCM/NBS e Imposto Seletivo',
    description: 'Valida código NCM (8 dígitos) ou NBS (9 dígitos) na base oficial da Receita Federal (LC 214/2025) e informa incidência de Imposto Seletivo.',
    inputSchema: {
      type: 'object',
      properties: {
        codigo: { type: 'string', description: 'Código NCM (8 dígitos, ex: 10063021 ou 22030000) ou NBS (9 dígitos, ex: 122011200)' },
        data: { type: 'string', description: 'Data do fato gerador no formato AAAA-MM-DD (ex: 2027-03-10)' },
      },
      required: ['codigo'],
    },
  },
  {
    name: 'rtc_consultar_cclasstrib',
    suite: 0,
    requiredPlan: 'FREE',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Consultar Classificação Tributária (cClassTrib) e Lei LC 214/2025',
    description: 'Retorna o CST, percentual de redução de alíquota de CBS/IBS e a fundamentação legal exata na LC 214/2025 para um código cClassTrib.',
    inputSchema: {
      type: 'object',
      properties: {
        cClassTrib: { type: 'string', description: 'Código de 6 dígitos da Classificação Tributária (ex: 200003 Cesta Básica, 200028 Educação, 000001 Tributação Integral)' },
        data: { type: 'string', description: 'Data de vigência AAAA-MM-DD' },
      },
      required: ['cClassTrib'],
    },
  },
  {
    name: 'rtc_calcular_tributo_unitario',
    suite: 0,
    requiredPlan: 'FREE',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Calcular CBS, IBS e Imposto Seletivo (Unitário — 1 Item)',
    description: 'Calcula CBS, IBS Estadual, IBS Municipal e Imposto Seletivo para 1 único item no Regime Regular.',
    inputSchema: {
      type: 'object',
      properties: {
        uf: { type: 'string', description: 'Sigla da UF de destino (ex: RS, SP, MG)' },
        municipio: { type: 'number', description: 'Código IBGE do município (7 dígitos, ex: 4314902)' },
        dhFatoGerador: { type: 'string', description: 'Data/hora ISO-8601 (ex: 2027-03-10T10:00:00-03:00)' },
        ncm: { type: 'string', description: 'NCM de 8 dígitos (para mercadorias)' },
        nbs: { type: 'string', description: 'NBS de 9 dígitos (para serviços)' },
        cst: { type: 'string', description: 'Código de Situação Tributária (ex: 000, 200)' },
        cClassTrib: { type: 'string', description: 'Classificação Tributária de 6 dígitos (ex: 200003, 200028, 000001)' },
        baseCalculo: { type: 'number', description: 'Valor da base de cálculo em R$' },
      },
      required: ['uf', 'cst', 'cClassTrib', 'baseCalculo'],
    },
  },

  // ================= SUITE 01: PLANO STARTER (R$ 29/mês) =================
  {
    name: 'rtc_auditar_operacao_observabilidade',
    suite: 1,
    requiredPlan: 'STARTER',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Auditar Lote de Itens com Memória de Cálculo (Observabilidade)',
    description: 'Audita múltiplos itens de uma nota fiscal sem interromper o lote em caso de erro, gerando Memória de Cálculo textual oficial e diagnóstico REG-*.',
    inputSchema: {
      type: 'object',
      properties: {
        uf: { type: 'string' },
        municipio: { type: 'number' },
        dhFatoGerador: { type: 'string' },
        itens: {
          type: 'array',
          description: 'Lista de itens da nota fiscal para auditoria simultânea',
          items: {
            type: 'object',
            properties: {
              numero: { type: 'number' },
              ncm: { type: 'string' },
              nbs: { type: 'string' },
              cst: { type: 'string' },
              cClassTrib: { type: 'string' },
              baseCalculo: { type: 'number' },
            },
            required: ['numero', 'cst', 'cClassTrib', 'baseCalculo'],
          },
        },
      },
      required: ['uf', 'itens'],
    },
  },
  {
    name: 'rtc_calcular_base_unificada',
    suite: 1,
    requiredPlan: 'STARTER',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Calcular Base de Cálculo Unificada na Transição (2026 a 2033)',
    description: 'Calcula baseRG, baseIS e baseSN aplicando automaticamente as regras anuais de expurgo de PIS, COFINS, ICMS e FCP entre 2026 e 2033.',
    inputSchema: {
      type: 'object',
      properties: {
        anoFatoGerador: { type: 'number', description: 'Ano entre 2026 e 2033' },
        tipoDocumento: { type: 'number', description: '55 (NF-e) ou 65 (NFC-e)' },
        natureza: { type: 'string', enum: ['bem', 'servico'] },
        vProd: { type: 'number' },
        vFrete: { type: 'number' },
        vSeg: { type: 'number' },
        vOutro: { type: 'number' },
        vDesc: { type: 'number' },
        vIS: { type: 'number' },
        vPIS: { type: 'number' },
        vCOFINS: { type: 'number' },
        vICMS: { type: 'number' },
        vFCP: { type: 'number' },
      },
      required: ['anoFatoGerador', 'vProd'],
    },
  },
  {
    name: 'rtc_consultar_incidencia_nfse',
    suite: 1,
    requiredPlan: 'STARTER',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Determinar Município de Incidência do IBS em NFS-e',
    description: 'Resolve automaticamente se o IBS do serviço é devido no município do prestador, do tomador ou do local da execução com base no NBS.',
    inputSchema: {
      type: 'object',
      properties: {
        nbs: { type: 'string' },
        indicadorOperacao: { type: 'string' },
        municipioPrestador: { type: 'number' },
        municipioTomador: { type: 'number' },
      },
      required: ['nbs'],
    },
  },

  // ================= SUITE 02: PLANO PRO (R$ 69/mês) =================
  {
    name: 'rtc_calcular_simples_nacional',
    suite: 2,
    requiredPlan: 'PRO',
    engineRepo: 'calculadora-rtc-simples-nacional',
    title: 'Calcular Simples Nacional na Reforma Tributária (NT 2026.005 & Fator R)',
    description: 'Apura CBS e IBS dentro do Simples Nacional (Anexos I a V), avalia a máquina de estados do Fator R e diagnostica códigos VSN-*.',
    inputSchema: {
      type: 'object',
      properties: {
        cnpj: { type: 'string' },
        anexo: { type: 'string', enum: ['ANEXO_I', 'ANEXO_II', 'ANEXO_III', 'ANEXO_IV', 'ANEXO_V'] },
        rbt12: { type: 'number', description: 'Receita Bruta Acumulada nos últimos 12 meses (R$)' },
        folhaSalarios12m: { type: 'number', description: 'Folha de salários acumulada em 12 meses para cálculo do Fator R (R$)' },
        valorOperacao: { type: 'number', description: 'Valor da venda/serviço em R$' },
      },
      required: ['anexo', 'rbt12', 'valorOperacao'],
    },
  },
  {
    name: 'rtc_comparar_simples_vs_regular',
    suite: 2,
    requiredPlan: 'PRO',
    engineRepo: 'calculadora-rtc-simples-nacional',
    title: 'Comparar Simples Nacional (Por Dentro) vs. Regime Regular (Crédito B2B Por Fora)',
    description: 'Executa a operação simultaneamente nos motores do Simples Nacional e do Regime Regular para calcular a vantagem competitiva de transferência de crédito B2B.',
    inputSchema: {
      type: 'object',
      properties: {
        anexo: { type: 'string', enum: ['ANEXO_I', 'ANEXO_II', 'ANEXO_III', 'ANEXO_IV', 'ANEXO_V'] },
        rbt12: { type: 'number' },
        folhaSalarios12m: { type: 'number' },
        valorOperacao: { type: 'number' },
        cClassTribRegular: { type: 'string', description: 'cClassTrib caso opte por recolher IBS/CBS por fora (ex: 000001 ou 200028)' },
      },
      required: ['anexo', 'rbt12', 'valorOperacao'],
    },
  },
  {
    name: 'rtc_calcular_regimes_especiais',
    suite: 2,
    requiredPlan: 'PRO',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Calcular Regimes Especiais (Compras Governamentais & Pedágio)',
    description: 'Calcula redutores de alíquota em licitações/compras públicas e rateio municipal de concessão de pedágio.',
    inputSchema: {
      type: 'object',
      properties: {
        modalidade: { type: 'string', enum: ['COMPRA_GOVERNAMENTAL', 'PEDAGIO'] },
        baseCalculo: { type: 'number' },
        extensaoTotalKm: { type: 'number' },
        trechosMunicipios: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              municipio: { type: 'number' },
              extensaoKm: { type: 'number' },
            },
          },
        },
      },
      required: ['modalidade', 'baseCalculo'],
    },
  },

  // ================= SUITE 03: PLANO ENTERPRISE (R$ 129/mês) =================
  {
    name: 'rtc_gerar_xml_dfe',
    suite: 3,
    requiredPlan: 'ENTERPRISE',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Gerar Bloco XML Oficial (<IBSCBS> e <IS>) para DF-e',
    description: 'Serializa o cálculo tributário diretamente nas tags XML oficiais para NFe, NFCe, NFSe, CTe, BPe, NF3e e NFCom.',
    inputSchema: {
      type: 'object',
      properties: {
        tipoDocumento: { type: 'string', enum: ['nfe', 'nfce', 'nfse', 'cte', 'bpe', 'nf3e', 'nfcom'] },
        cst: { type: 'string' },
        cClassTrib: { type: 'string' },
        baseCalculo: { type: 'number' },
        uf: { type: 'string' },
      },
      required: ['tipoDocumento', 'cst', 'cClassTrib', 'baseCalculo'],
    },
  },
  {
    name: 'rtc_validar_xsd_dfe',
    suite: 3,
    requiredPlan: 'ENTERPRISE',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Validar XML contra Schemas XSD Oficiais da Receita Federal',
    description: 'Valida o grupo XML (<IBSCBS>) ou a nota completa contra os schemas XSD oficiais, apontando linha e coluna em caso de erro.',
    inputSchema: {
      type: 'object',
      properties: {
        tipoDocumento: { type: 'string', enum: ['nfe', 'nfce', 'nfse', 'cte'] },
        subtipo: { type: 'string', enum: ['grupo', 'nota'] },
        xmlContent: { type: 'string', description: 'Conteúdo bruto do XML a ser validado' },
      },
      required: ['tipoDocumento', 'xmlContent'],
    },
  },
  {
    name: 'rtc_gerar_danfse_pdf',
    suite: 3,
    requiredPlan: 'ENTERPRISE',
    engineRepo: 'calculadora-rtc-gerador-danfse',
    title: 'Gerar PDF Oficial do DANFSe Nacional (Motor Go 1.27)',
    description: 'Aciona o serviço Go oficial da Receita Federal para renderizar o PDF do DANFSe a partir do XML de uma NFS-e Nacional.',
    inputSchema: {
      type: 'object',
      properties: {
        xmlNfse: { type: 'string', description: 'XML completo da NFS-e Nacional (ou dados estruturados para geração)' },
        stc: { type: 'string', enum: ['0', '1', '2'], description: '0=Válida, 1=Substituída, 2=Cancelada' },
        canhoto: { type: 'boolean', description: 'Exibir recibo/canhoto no rodapé do PDF' },
      },
      required: ['xmlNfse'],
    },
  },
];
