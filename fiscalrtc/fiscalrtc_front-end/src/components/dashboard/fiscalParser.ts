import { ParsedFiscalItem } from './types';

export interface ParsedDocumentResult {
  sourceType: 'XML' | 'CSV';
  documentLabel: string;
  uf: string;
  municipio: number;
  items: ParsedFiscalItem[];
  totals: {
    vProd: number;
    vPIS: number;
    vCOFINS: number;
    vICMS: number;
    vFCP: number;
  };
}

const UF_DEFAULT_IBGE: Record<string, number> = {
  SP: 3550308,
  RJ: 3304557,
  MG: 3106200,
  RS: 4314902,
  PR: 4106902,
  SC: 4205407,
  BA: 2927408,
  PE: 2611606,
  CE: 2304400,
  DF: 5300108,
  GO: 5208707,
  ES: 3205309,
};

export function suggestClassTribByNcm(ncmRaw: string): {
  cst: string;
  cClassTrib: string;
  motivo: string;
} {
  const ncm = ncmRaw.replace(/\D/g, '');
  if (
    ncm.startsWith('1006') ||
    ncm.startsWith('0713') ||
    ncm.startsWith('0401') ||
    ncm.startsWith('1101')
  ) {
    return {
      cst: '200',
      cClassTrib: '200003',
      motivo: 'Cesta Básica Nacional (Alíquota Zero — LC 214/2025)',
    };
  }
  if (ncm.startsWith('3004') || ncm.startsWith('3003') || ncm.startsWith('9018')) {
    return {
      cst: '200',
      cClassTrib: '200028',
      motivo: 'Saúde / Medicamentos (Redução 60% — LC 214/2025)',
    };
  }
  if (ncm.startsWith('2203') || ncm.startsWith('2204') || ncm.startsWith('2402')) {
    return {
      cst: '000',
      cClassTrib: '000001',
      motivo: 'Tributação Integral + Atenção a Imposto Seletivo (IS)',
    };
  }
  return {
    cst: '000',
    cClassTrib: '000001',
    motivo: 'Tributação Integral Padrão (CBS + IBS)',
  };
}

function getTagNumber(parent: Element | Document, tag: string): number {
  const el = parent.getElementsByTagName(tag)[0];
  if (!el?.textContent) return 0;
  const parsed = Number(el.textContent.trim().replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}

function getTagText(parent: Element | Document, tag: string): string {
  return parent.getElementsByTagName(tag)[0]?.textContent?.trim() || '';
}

export function parseFiscalXml(xmlString: string): ParsedDocumentResult {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, 'application/xml');
  const parseError = doc.getElementsByTagName('parsererror')[0];
  if (parseError) {
    throw new Error('XML inválido ou malformado. Verifique o conteúdo colado.');
  }

  const nNF = getTagText(doc, 'nNF') || getTagText(doc, 'Numero') || 'S/N';
  const emitNome =
    getTagText(doc, 'xNome') || getTagText(doc, 'RazaoSocial') || 'Documento XML';
  const uf =
    (getTagText(doc, 'UF') || 'SP').toUpperCase().slice(0, 2) || 'SP';
  const cMunRaw = Number(
    getTagText(doc, 'cMunFG') ||
      getTagText(doc, 'cMun') ||
      getTagText(doc, 'CodigoMunicipio'),
  );
  const municipio =
    Number.isFinite(cMunRaw) && cMunRaw > 1000000
      ? cMunRaw
      : UF_DEFAULT_IBGE[uf] || 3550308;

  const detNodes = Array.from(doc.getElementsByTagName('det'));
  const items: ParsedFiscalItem[] = [];

  if (detNodes.length > 0) {
    detNodes.forEach((det, idx) => {
      const prod = det.getElementsByTagName('prod')[0] || det;
      const imposto = det.getElementsByTagName('imposto')[0] || det;
      const ncm = (getTagText(prod, 'NCM') || '84713012').replace(/\D/g, '');
      const descricao = getTagText(prod, 'xProd') || `Item ${idx + 1}`;
      const vProd = getTagNumber(prod, 'vProd');
      const vPIS = getTagNumber(imposto, 'vPIS');
      const vCOFINS = getTagNumber(imposto, 'vCOFINS');
      const vICMS = getTagNumber(imposto, 'vICMS');
      const vFCP = getTagNumber(imposto, 'vFCP');
      const suggestion = suggestClassTribByNcm(ncm);

      items.push({
        numero: idx + 1,
        descricao,
        ncm,
        uf,
        municipio,
        baseCalculo: vProd > 0 ? vProd : 1000,
        vPIS,
        vCOFINS,
        vICMS,
        vFCP,
        cst: suggestion.cst,
        cClassTrib: suggestion.cClassTrib,
        sugestaoMotivo: suggestion.motivo,
      });
    });
  } else {
    // Fallback para NFS-e Nacional / ABRASF
    const valorServ =
      getTagNumber(doc, 'vServ') ||
      getTagNumber(doc, 'ValorServicos') ||
      getTagNumber(doc, 'vNF') ||
      0;
    const nbs =
      getTagText(doc, 'cNBS') || getTagText(doc, 'CodigoTributacaoMunicipio') || '122011200';
    const desc =
      getTagText(doc, 'xDescServ') ||
      getTagText(doc, 'Discriminacao') ||
      'Prestação de Serviços (NFS-e)';

    if (valorServ <= 0) {
      throw new Error(
        'Não foram encontradas tags <det>/<prod> (NF-e) nem <vServ>/<ValorServicos> (NFS-e) no XML.',
      );
    }

    items.push({
      numero: 1,
      descricao: desc.slice(0, 90),
      ncm: '',
      nbs: nbs.replace(/\D/g, '') || '122011200',
      uf,
      municipio,
      baseCalculo: valorServ,
      vPIS: getTagNumber(doc, 'vPIS') || getTagNumber(doc, 'ValorPis'),
      vCOFINS: getTagNumber(doc, 'vCOFINS') || getTagNumber(doc, 'ValorCofins'),
      vICMS: 0,
      vFCP: 0,
      cst: '000',
      cClassTrib: '000001',
      sugestaoMotivo: 'Serviço NFS-e — Tributação Padrão LC 214/2025',
    });
  }

  const totals = items.reduce(
    (acc, item) => ({
      vProd: acc.vProd + item.baseCalculo,
      vPIS: acc.vPIS + (item.vPIS || 0),
      vCOFINS: acc.vCOFINS + (item.vCOFINS || 0),
      vICMS: acc.vICMS + (item.vICMS || 0),
      vFCP: acc.vFCP + (item.vFCP || 0),
    }),
    { vProd: 0, vPIS: 0, vCOFINS: 0, vICMS: 0, vFCP: 0 },
  );

  return {
    sourceType: 'XML',
    documentLabel: `DF-e #${nNF} • ${emitNome}`,
    uf,
    municipio,
    items,
    totals,
  };
}

export function parseFiscalCsv(
  csvText: string,
  fileName = 'planilha.csv',
): ParsedDocumentResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error(
      'A planilha precisa ter cabeçalho e pelo menos 1 linha de produto/serviço.',
    );
  }

  const delimiter = lines[0].includes(';') ? ';' : ',';
  const headers = lines[0]
    .split(delimiter)
    .map((h) => h.trim().toLowerCase().replace(/^"|"$/g, ''));

  const findIdx = (candidates: string[]) =>
    headers.findIndex((h) => candidates.some((c) => h.includes(c)));

  const idxNcm = findIdx(['ncm', 'nbs', 'codigo']);
  const idxDesc = findIdx(['desc', 'prod', 'item', 'nome']);
  const idxValor = findIdx(['valor', 'base', 'vprod', 'preco', 'total']);
  const idxUf = findIdx(['uf', 'estado']);
  const idxClass = findIdx(['cclasstrib', 'classtrib']);

  if (idxValor === -1) {
    throw new Error(
      'Coluna de valor não encontrada. Use cabeçalhos como: ncm;descricao;valor;uf;cClassTrib',
    );
  }

  const items: ParsedFiscalItem[] = [];
  let mainUf = 'SP';

  lines.slice(1).forEach((line, idx) => {
    const cols = line
      .split(delimiter)
      .map((c) => c.trim().replace(/^"|"$/g, ''));
    const rawVal = (cols[idxValor] || '0')
      .replace(/[R$\s]/g, '')
      .replace(/\.(?=\d{3}(?:,|$))/g, '')
      .replace(',', '.');
    const baseCalculo = Number(rawVal);
    if (!Number.isFinite(baseCalculo) || baseCalculo <= 0) return;

    const ncm = idxNcm >= 0 ? (cols[idxNcm] || '').replace(/\D/g, '') : '84713012';
    const uf =
      idxUf >= 0 && cols[idxUf]
        ? cols[idxUf].toUpperCase().slice(0, 2)
        : 'SP';
    if (idx === 0) mainUf = uf;

    const suggestion = suggestClassTribByNcm(ncm);
    const customClass = idxClass >= 0 ? (cols[idxClass] || '').replace(/\D/g, '') : '';

    items.push({
      numero: items.length + 1,
      descricao: idxDesc >= 0 && cols[idxDesc] ? cols[idxDesc] : `Item ${idx + 1}`,
      ncm: ncm.length === 8 ? ncm : ncm || '84713012',
      nbs: ncm.length === 9 ? ncm : undefined,
      uf,
      municipio: UF_DEFAULT_IBGE[uf] || 3550308,
      baseCalculo,
      cst: customClass && customClass !== '000001' ? '200' : suggestion.cst,
      cClassTrib: customClass || suggestion.cClassTrib,
      sugestaoMotivo: customClass
        ? 'Informado na planilha'
        : suggestion.motivo,
    });
  });

  if (items.length === 0) {
    throw new Error('Nenhuma linha com valor válido foi encontrada na planilha.');
  }

  const totalProd = items.reduce((acc, i) => acc + i.baseCalculo, 0);

  return {
    sourceType: 'CSV',
    documentLabel: `${fileName} (${items.length} itens)`,
    uf: mainUf,
    municipio: UF_DEFAULT_IBGE[mainUf] || 3550308,
    items,
    totals: {
      vProd: totalProd,
      vPIS: 0,
      vCOFINS: 0,
      vICMS: 0,
      vFCP: 0,
    },
  };
}

export const CSV_TEMPLATE_CONTENT = [
  'ncm;descricao;valor;uf;cClassTrib',
  '10063021;Arroz Beneficiado (Cesta Basica);2500.00;SP;200003',
  '84713012;Notebook Corporativo;12000.00;SP;000001',
  '30049099;Medicamento Uso Continuo;4800.00;SP;200028',
  '22030000;Cerveja de Malte (Atencao IS);3200.00;SP;000001',
].join('\n');

export const SAMPLE_NFE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<NFe>
  <infNFe>
    <ide>
      <nNF>001842</nNF>
      <cMunFG>3550308</cMunFG>
    </ide>
    <emit>
      <xNome>DISTRIBUIDORA MODELO PAULISTA LTDA</xNome>
      <enderEmit><UF>SP</UF></enderEmit>
    </emit>
    <det nItem="1">
      <prod>
        <xProd>ARROZ TIPO 1 5KG (CESTA BASICA)</xProd>
        <NCM>10063021</NCM>
        <vProd>2500.00</vProd>
      </prod>
      <imposto>
        <ICMS><ICMS00><vICMS>175.00</vICMS></ICMS00></ICMS>
        <PIS><PISAliq><vPIS>0.00</vPIS></PISAliq></PIS>
        <COFINS><COFINSAliq><vCOFINS>0.00</vCOFINS></COFINSAliq></COFINS>
      </imposto>
    </det>
    <det nItem="2">
      <prod>
        <xProd>NOTEBOOK CORPORATIVO 16GB</xProd>
        <NCM>84713012</NCM>
        <vProd>12000.00</vProd>
      </prod>
      <imposto>
        <ICMS><ICMS00><vICMS>2160.00</vICMS></ICMS00></ICMS>
        <PIS><PISAliq><vPIS>198.00</vPIS></PISAliq></PIS>
        <COFINS><COFINSAliq><vCOFINS>912.00</vCOFINS></COFINSAliq></COFINS>
      </imposto>
    </det>
  </infNFe>
</NFe>`;

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function buildParecerMarkdown(params: {
  tool: string;
  sourceLabel: string;
  payload: Record<string, unknown>;
  outputText: string;
  status: number;
  latencyMs: number;
}): string {
  const now = new Date().toLocaleString('pt-BR');
  return [
    `# Parecer Técnico & Memória de Cálculo — LC 214/2025 (fiscalRTC)`,
    ``,
    `- **Data/Hora da Auditoria:** ${now}`,
    `- **Origem Auditada:** ${params.sourceLabel}`,
    `- **Tool Executada:** \`${params.tool}\``,
    `- **Status / Latência Motor RFB:** HTTP ${params.status} (${params.latencyMs}ms)`,
    ``,
    `---`,
    ``,
    `## 1. Memória de Cálculo & Retorno Oficial`,
    ``,
    '```',
    params.outputText,
    '```',
    ``,
    `## 2. Parâmetros Submetidos ao Motor`,
    ``,
    '```json',
    JSON.stringify(params.payload, null, 2),
    '```',
    ``,
    `---`,
    `*Gerado via fiscalRTC — Infraestrutura Fiscal Headless sobre motores oficiais RFB/SERPRO (LC 214/2025).*`,
  ].join('\n');
}
