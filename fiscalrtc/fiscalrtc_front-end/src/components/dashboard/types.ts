export type PlanTierId = 'FREE' | 'STARTER' | 'PRO' | 'ENTERPRISE';

export type DashboardTab = 'overview' | 'simulator' | 'keys' | 'logs';

export type SimulatorMode = 'xml' | 'csv' | 'quick' | 'mcp';

export const FRIENDLY_TOOL_NAMES: Record<string, string> = {
  rtc_status_quota: 'Consulta de Saldo do Plano',
  rtc_consultar_ncm_nbs: 'Consulta de Vigência NCM / NBS e Imposto Seletivo',
  rtc_consultar_cclasstrib: 'Consulta de Classificação Tributária (cClassTrib)',
  rtc_calcular_tributo_unitario: 'Cálculo de CBS, IBS e Imposto Seletivo (Item)',
  rtc_auditar_operacao_observabilidade: 'Auditoria de Nota Fiscal / Lote de Itens',
  rtc_calcular_base_unificada: 'Expurgo de PIS, COFINS e ICMS (Base Transição)',
  rtc_consultar_incidencia_nfse: 'Incidência Municipal de IBS em NFS-e',
  rtc_calcular_simples_nacional: 'Apuração Simples Nacional & Fator R',
  rtc_comparar_simples_vs_regular: 'Comparativo Simples (DAS) vs. Regime Regular (Crédito B2B)',
  rtc_calcular_regimes_especiais: 'Apuração de Regimes Especiais',
  rtc_gerar_xml_dfe: 'Geração de Grupo XML (<IBSCBS> / <IS>)',
  rtc_validar_xsd_dfe: 'Validação de Nota Fiscal (Schema RFB)',
  rtc_gerar_danfse_pdf: 'Emissão de DANFSe Nacional em PDF',
};

export interface DashboardTool {
  name: string;
  suite: number;
  requiredPlan: PlanTierId;
  engineRepo:
    | 'calculadora-rtc-regime-regular'
    | 'calculadora-rtc-simples-nacional'
    | 'calculadora-rtc-gerador-danfse'
    | 'rtc-gateway';
  title: string;
  description: string;
  unlocked?: boolean;
  statusLabel?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  tool: string;
  harnessClient: string;
  engineRepo: string;
  httpStatus: number;
  latencyMs: number;
  summary: string;
}

export interface SuiteSummary {
  suite: number;
  title: string;
  planName: string;
  unlocked: boolean;
}

export interface DashboardOverviewData {
  user?: {
    id: string;
    name: string;
    email: string;
    planTier: PlanTierId;
  };
  plan?: {
    id: PlanTierId;
    name: string;
    priceBrl: number;
    monthlyLimit: number;
    dailyLimit: number | null;
    maxItemsPerCall: number;
    maxSuiteUnlocked: number;
  };
  primaryKey?: {
    rawKey: string;
    monthlyUsage: number;
    monthlyLimit: number;
    dailyUsage?: number;
  };
  sandboxKey?: {
    rawKey: string;
    dailyUsage: number;
    dailyLimit: number;
    isBlocked: boolean;
  };
  suitesSummary?: SuiteSummary[];
  tools?: DashboardTool[];
  auditLogs?: AuditLogEntry[];
}

export interface ParsedFiscalItem {
  numero: number;
  descricao: string;
  ncm: string;
  nbs?: string;
  uf: string;
  municipio?: number;
  baseCalculo: number;
  vPIS?: number;
  vCOFINS?: number;
  vICMS?: number;
  vFCP?: number;
  cst: string;
  cClassTrib: string;
  sugestaoMotivo: string;
}

export const DEFAULT_TOOLS_CATALOG: DashboardTool[] = [
  {
    name: 'rtc_status_quota',
    suite: 0,
    requiredPlan: 'FREE',
    engineRepo: 'rtc-gateway',
    title: 'Status da Quota & Plano MCP',
    description:
      'Consulta saldo de requisições diárias/mensais da API Key e lista ferramentas habilitadas.',
  },
  {
    name: 'rtc_consultar_ncm_nbs',
    suite: 0,
    requiredPlan: 'FREE',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Consultar Vigência NCM/NBS e IS',
    description:
      'Valida código NCM (8 dígitos) ou NBS (9 dígitos) na base RFB (LC 214/2025) e informa incidência de IS.',
  },
  {
    name: 'rtc_consultar_cclasstrib',
    suite: 0,
    requiredPlan: 'FREE',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Consultar cClassTrib e Lei LC 214/2025',
    description:
      'Retorna CST, percentual de redução de alíquota de CBS/IBS e fundamentação legal exata.',
  },
  {
    name: 'rtc_calcular_tributo_unitario',
    suite: 0,
    requiredPlan: 'FREE',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Calcular CBS, IBS e IS (Unitário)',
    description:
      'Calcula CBS, IBS Estadual, IBS Municipal e Imposto Seletivo para 1 item no Regime Regular.',
  },
  {
    name: 'rtc_auditar_operacao_observabilidade',
    suite: 1,
    requiredPlan: 'STARTER',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Auditar Lote com Memória de Cálculo',
    description:
      'Audita múltiplos itens sem interromper o lote, gerando Memória de Cálculo oficial e diagnósticos REG-*.',
  },
  {
    name: 'rtc_calcular_base_unificada',
    suite: 1,
    requiredPlan: 'STARTER',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Base de Cálculo na Transição (2026–2033)',
    description:
      'Calcula baseRG, baseIS e baseSN aplicando expurgos anuais de PIS, COFINS, ICMS e FCP.',
  },
  {
    name: 'rtc_consultar_incidencia_nfse',
    suite: 1,
    requiredPlan: 'STARTER',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Incidência Municipal do IBS em NFS-e',
    description:
      'Determina se o IBS do serviço é devido no município do prestador, tomador ou local da execução.',
  },
  {
    name: 'rtc_calcular_simples_nacional',
    suite: 2,
    requiredPlan: 'PRO',
    engineRepo: 'calculadora-rtc-simples-nacional',
    title: 'Simples Nacional (NT 2026.005 & Fator R)',
    description:
      'Apura CBS e IBS nos Anexos I a V, avalia máquina de estados do Fator R e códigos VSN-*.',
  },
  {
    name: 'rtc_comparar_simples_vs_regular',
    suite: 2,
    requiredPlan: 'PRO',
    engineRepo: 'calculadora-rtc-simples-nacional',
    title: 'Simples (DAS) vs. Regular (Crédito B2B)',
    description:
      'Compara recolhimento por dentro no DAS contra recolhimento por fora para transferência de crédito integral.',
  },
  {
    name: 'rtc_calcular_regimes_especiais',
    suite: 2,
    requiredPlan: 'PRO',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Regimes Especiais (Gov & Pedágio)',
    description:
      'Calcula redutores de alíquota em compras governamentais e rateio municipal de pedágio.',
  },
  {
    name: 'rtc_gerar_xml_dfe',
    suite: 3,
    requiredPlan: 'ENTERPRISE',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Gerar Bloco XML Oficial (<IBSCBS> / <IS>)',
    description:
      'Serializa o cálculo diretamente nas tags XML oficiais para NF-e, NFC-e, NFS-e, CT-e e NFCom.',
  },
  {
    name: 'rtc_validar_xsd_dfe',
    suite: 3,
    requiredPlan: 'ENTERPRISE',
    engineRepo: 'calculadora-rtc-regime-regular',
    title: 'Validar XML contra Schemas XSD RFB',
    description:
      'Valida o grupo XML ou nota completa nos schemas oficiais apontando linha e coluna de erro.',
  },
  {
    name: 'rtc_gerar_danfse_pdf',
    suite: 3,
    requiredPlan: 'ENTERPRISE',
    engineRepo: 'calculadora-rtc-gerador-danfse',
    title: 'Gerar PDF Oficial do DANFSe (Go 1.27)',
    description:
      'Aciona o serviço Go oficial da RFB para renderizar o PDF do DANFSe Nacional.',
  },
];

export const TOOL_PLAYGROUND_PRESETS: Record<
  string,
  { label: string; arguments: Record<string, unknown> }
> = {
  rtc_status_quota: {
    label: 'Consultar saldo da API Key',
    arguments: {},
  },
  rtc_consultar_ncm_nbs: {
    label: 'NCM 22030000 (Cerveja — IS)',
    arguments: { codigo: '22030000', data: '2027-03-10' },
  },
  rtc_consultar_cclasstrib: {
    label: 'cClassTrib 200003 (Cesta Básica)',
    arguments: { cClassTrib: '200003', data: '2027-03-10' },
  },
  rtc_calcular_tributo_unitario: {
    label: 'Cálculo CBS/IBS SP (R$ 10.000)',
    arguments: {
      uf: 'SP',
      municipio: 3550308,
      dhFatoGerador: '2027-03-10T10:00:00-03:00',
      ncm: '84713012',
      cst: '000',
      cClassTrib: '000001',
      baseCalculo: 10000,
    },
  },
  rtc_auditar_operacao_observabilidade: {
    label: 'Auditar Lote (2 itens NF-e)',
    arguments: {
      uf: 'SP',
      municipio: 3550308,
      dhFatoGerador: '2027-03-10T10:00:00-03:00',
      itens: [
        { numero: 1, ncm: '10063021', cst: '200', cClassTrib: '200003', baseCalculo: 2500 },
        { numero: 2, ncm: '84713012', cst: '000', cClassTrib: '000001', baseCalculo: 12000 },
      ],
    },
  },
  rtc_calcular_base_unificada: {
    label: 'Transição 2027 (NF-e 55)',
    arguments: {
      anoFatoGerador: 2027,
      tipoDocumento: 55,
      natureza: 'bem',
      vProd: 15000,
      vPIS: 247.5,
      vCOFINS: 1140,
      vICMS: 2700,
    },
  },
  rtc_comparar_simples_vs_regular: {
    label: 'Anexo III • RBT12 R$ 360k vs. Regular',
    arguments: {
      anexo: 'ANEXO_III',
      rbt12: 360000,
      folhaSalarios12m: 110000,
      valorOperacao: 15000,
      cClassTribRegular: '000001',
    },
  },
  rtc_calcular_simples_nacional: {
    label: 'Simples Anexo V + Fator R',
    arguments: {
      anexo: 'ANEXO_V',
      rbt12: 420000,
      folhaSalarios12m: 126000,
      valorOperacao: 18500,
    },
  },
};

export const ENGINE_LABEL: Record<string, string> = {
  'calculadora-rtc-regime-regular': 'Regime Regular (Java 25)',
  'calculadora-rtc-simples-nacional': 'Simples Nacional (Java 25)',
  'calculadora-rtc-gerador-danfse': 'XML & DANFSe (Go 1.27)',
  'rtc-gateway': 'Gateway MCP / REST',
};
