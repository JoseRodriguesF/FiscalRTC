import test from 'node:test';
import assert from 'node:assert/strict';
import { buildServer } from '../src/server.js';

test('fiscalRTC API & MCP Gatekeeper Suite', async (t) => {
  const app = buildServer();
  await app.ready();

  await t.test('1. GET /api/plans retorna os 4 planos com preços R$ 0, R$ 29, R$ 69 e R$ 129 e 13 ferramentas MCP', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/plans' });
    assert.equal(res.statusCode, 200);
    const body = res.json();
    assert.equal(body.plans.length, 4);
    assert.deepEqual(
      body.plans.map((p: any) => p.priceBrl),
      [0, 29, 69, 129]
    );
    assert.equal(body.tools.length, 13);
  });

  await t.test('2. Free Tier bloqueia automaticamente na 11ª requisição diária (HTTP 429) e entrega link de Checkout', async () => {
    // A chave rtc_free_test_active_7of10 inicia com 7/10 requisições usadas hoje
    const freeKey = 'rtc_free_test_active_7of10';

    // Requisições 8, 9 e 10 devem passar (HTTP 200)
    for (let i = 8; i <= 10; i++) {
      const res = await app.inject({
        method: 'POST',
        url: '/api/mcp/call',
        headers: { 'x-api-key': freeKey },
        payload: {
          tool: 'rtc_consultar_ncm_nbs',
          arguments: { codigo: '10063021', data: '2027-03-10' },
        },
      });
      assert.equal(res.statusCode, 200, `Requisição #${i} deveria ser permitida`);
    }

    // A 11ª requisição deve ser bloqueada com HTTP 429 FREE_TIER_DAILY_LIMIT
    const blockedRes = await app.inject({
      method: 'POST',
      url: '/api/mcp/call',
      headers: { 'x-api-key': freeKey },
      payload: {
        tool: 'rtc_consultar_ncm_nbs',
        arguments: { codigo: '10063021' },
      },
    });
    assert.equal(blockedRes.statusCode, 429);
    const blockedBody = blockedRes.json();
    assert.equal(blockedBody.isError, true);
    assert.equal(blockedBody.errorCode, 'FREE_TIER_DAILY_LIMIT');
    assert.ok(blockedBody.upgradeUrl.includes('/checkout'));
  });

  await t.test('3. Plano Pro (R$ 69) permite calcular Simples Nacional e Arbitragem B2B, mas bloqueia Suite 03 (DANFSe PDF — Enterprise R$ 129)', async () => {
    const proKey = 'rtc_live_98a7c402e19b88f31c';

    // Simples vs Regular (Suite 02 - Pro) -> Permitido (200)
    const allowedRes = await app.inject({
      method: 'POST',
      url: '/api/mcp/call',
      headers: { 'x-api-key': proKey },
      payload: {
        tool: 'rtc_comparar_simples_vs_regular',
        arguments: {
          anexo: 'ANEXO_III',
          rbt12: 480000,
          folhaSalarios12m: 150000,
          valorOperacao: 20000,
          cClassTribRegular: '000001',
        },
      },
    });
    assert.equal(allowedRes.statusCode, 200);
    const allowedBody = allowedRes.json();
    assert.equal(allowedBody.isError, false);
    assert.ok(allowedBody.data.analiseDeArbitragem.diferencaDeCreditoParaClienteB2B);

    // Gerar DANFSe PDF (Suite 03 - Enterprise) -> Bloqueado no Plano Pro (403 PLAN_SUITE_LOCKED)
    const lockedSuiteRes = await app.inject({
      method: 'POST',
      url: '/api/mcp/call',
      headers: { 'x-api-key': proKey },
      payload: {
        tool: 'rtc_gerar_danfse_pdf',
        arguments: { xmlNfse: '<NFSe><infNFSe>123</infNFSe></NFSe>' },
      },
    });
    assert.equal(lockedSuiteRes.statusCode, 403);
    assert.equal(lockedSuiteRes.json().errorCode, 'PLAN_SUITE_LOCKED');
  });

  await t.test('4. Checkout PIX para Enterprise (R$ 129/mês) promove a chave atual instantaneamente e libera DANFSe PDF', async () => {
    const proKey = 'rtc_live_98a7c402e19b88f31c';

    const checkoutRes = await app.inject({
      method: 'POST',
      url: '/api/checkout/confirm',
      payload: {
        apiKey: proKey,
        planId: 'ENTERPRISE',
        paymentMethod: 'PIX',
      },
    });
    assert.equal(checkoutRes.statusCode, 200);
    assert.equal(checkoutRes.json().unlockedToolsCount, 13);

    // Agora a mesma chave executa a Suite 03 (DANFSe PDF) com sucesso!
    const danfseRes = await app.inject({
      method: 'POST',
      url: '/api/mcp/call',
      headers: { 'x-api-key': proKey },
      payload: {
        tool: 'rtc_gerar_danfse_pdf',
        arguments: { xmlNfse: '<NFSe><infNFSe>123</infNFSe></NFSe>', stc: '0', canhoto: true },
      },
    });
    assert.equal(danfseRes.statusCode, 200);
    assert.equal(danfseRes.json().data.mimeType, 'application/pdf');
  });

  await app.close();
});
