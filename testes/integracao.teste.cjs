/* Teste de integração do funil v4: site de verdade + código REAL do backend do Wix (wix-data simulado em memória).
   Rodar: NODE_PATH=$(npm root -g) node testes/integracao.teste.cjs
   Precisa do repositório do backend em WIX_REPO (padrão /home/user/intimidade-wix-backend).
   Nada sai do computador: o site é servido como https://teste.metodointimidade.com.br (page.route, para valer o CORS de verdade),
   os endereços /_functions/ chamam as funções exportadas pelo http-functions.js, a Meta e a Hubla são simuladas
   e o webhook da Hubla é montado com os parâmetros do link de checkout que a página abriu. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path');
const { pathToFileURL } = require('url');

const RAIZ = path.resolve(__dirname, '..');
const WIX_REPO = process.env.WIX_REPO || '/home/user/intimidade-wix-backend';
const SITE = 'https://teste.metodointimidade.com.br';
const API = 'https://www.metodointimidade.com.br/_functions/';
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.svg': 'image/svg+xml' };
const ORDEM = ['p1', 'p2', 'p3', 'p4', 'p5', 'i1', 'p6', 'p7', 'i2', 'p8', 'p9', 'p10', 'p11', 'p12'];
const NUM = { apaga: 1, peso: 2, confianca: 3, valor: 4 };

let falhas = 0, oks = 0;
function confere(cond, msg, extra) { if (cond) oks++; else { falhas++; console.log('  FALHOU: ' + msg + (extra === undefined ? '' : ' ' + JSON.stringify(extra).slice(0, 400))); } }

// ---------- backend real numa pasta temporária (igual ao testes/rodar.mjs do backend) ----------
function prepararBackend() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wix-integ-'));
  const back = path.join(WIX_REPO, 'src', 'backend');
  fs.readdirSync(back).filter((f) => f.endsWith('.js')).forEach((f) => {
    const s = fs.readFileSync(path.join(back, f), 'utf8').replace(/from 'backend\/([\w.-]+)'/g, "from './$1.js'");
    fs.writeFileSync(path.join(tmp, f), s);
  });
  fs.cpSync(path.join(WIX_REPO, 'testes', 'simulados'), path.join(tmp, 'node_modules'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
  return tmp;
}

(async () => {
  const tmp = prepararBackend();
  const imp = (p) => import(pathToFileURL(path.join(tmp, p)).href);
  const H = await imp('http-functions.js');
  const wd = (await imp('node_modules/wix-data/index.js')).default;
  const { chamadas } = await imp('node_modules/wix-fetch/index.js');
  const { segredos } = await imp('node_modules/wix-secrets-backend/index.js');
  wd.db.QuizConfig = { a: { _id: 'a', title: 'whatsapp_ligado', valor: 'nao' } }; // nenhum WhatsApp

  // ===== 0. Ids, trilha, pontos, ordem e faixas: site (quiz4-conteudo.js) = servidor (quizv4-conteudo.js) =====
  console.log('0. Conteúdo do site igual ao do servidor');
  {
    const K = await imp('quizv4-conteudo.js');
    const caixa = { window: {} };
    require('vm').runInNewContext(fs.readFileSync(path.join(RAIZ, 'quiz4-conteudo.js'), 'utf8'), caixa);
    require('vm').runInNewContext(fs.readFileSync(path.join(RAIZ, 'resultado4-conteudo.js'), 'utf8'), caixa);
    const Q = caixa.window.QUIZ4, R4 = caixa.window.RESULTADO4;
    const telas = [Q.entrada].concat(Q.perguntas);
    confere(JSON.stringify(telas.map((t) => t.id)) === JSON.stringify(ORDEM), 'ordem das telas do site', telas.map((t) => t.id));
    confere(JSON.stringify(['abriu'].concat(ORDEM, ['contato', 'resultado', 'oferta', 'acao'])) === JSON.stringify(K.ORDEM_V4), 'ORDEM_V4 do servidor = passos que o site manda', K.ORDEM_V4);
    const ids = {}, pts = {}, rota = {};
    telas.filter((t) => !t.tipo).forEach((t) => ['A', 'B'].forEach((tr) => {
      const x = t.A ? Object.assign({}, t, t[tr]) : t;
      (ids[t.id] = ids[t.id] || {})[tr] = x.respostas.map((r) => r.id);
      if (t.ponto && !x.multi) x.respostas.forEach((r) => { (pts[t.id] = pts[t.id] || {})[r.id] = r.pontos; });
      if (t.id === 'p1') x.respostas.forEach((r) => { rota[r.id] = r.rota; });
      if (x.multi) confere(K.MULTI_V4.indexOf(t.id) >= 0, t.id + ' marca várias nos dois lados');
    }));
    confere(JSON.stringify(ids) === JSON.stringify(K.IDS_V4), 'ids das respostas iguais', { site: ids, srv: K.IDS_V4 });
    confere(JSON.stringify(pts) === JSON.stringify(K.PONTOS_V4), 'pontos da dor iguais', { site: pts, srv: K.PONTOS_V4 });
    confere(JSON.stringify(rota) === JSON.stringify(K.ROTA_P1), 'trilha da p1 igual', { site: rota, srv: K.ROTA_P1 });
    const fx = (l) => JSON.stringify((l || []).map((f) => [f.ate, f.rotulo]));
    confere(fx(Q.intensidade) === fx(K.FAIXAS_V4) && fx(R4.intensidade) === fx(K.FAIXAS_V4), 'faixas do medidor iguais (quiz, resultado e servidor)');
    const rs = fs.readFileSync(path.join(RAIZ, 'resultado4.js'), 'utf8'), qs = fs.readFileSync(path.join(RAIZ, 'quiz4.js'), 'utf8');
    const num = JSON.stringify(K.NUMERO_DO_PADRAO).replace(/"/g, '');
    confere([qs, rs].every((s) => s.replace(/\s/g, '').indexOf('{apaga:1,peso:2,confianca:3,valor:4}') >= 0) && num === '{apaga:1,peso:2,confianca:3,valor:4}', 'padrão da p2 -> cenário igual no site e no servidor');
  }

  // ---------- /_functions/ → funções reais ----------
  const log = []; // { nome, metodo, status, acao, origem, tipo }
  async function wix(route) {
    const req = route.request(), url = new URL(req.url());
    const nome = url.pathname.split('/').pop(), metodo = req.method();
    const fn = H[(metodo === 'GET' ? 'get_' : metodo === 'OPTIONS' ? 'options_' : 'post_') + nome];
    const headers = req.headers();
    const corpo = req.postData() || '';
    const entrada = { nome, metodo, origem: headers.origin || '' };
    if (!fn) { log.push({ ...entrada, status: 404 }); return route.fulfill({ status: 404, body: 'sem função' }); }
    const request = {
      headers, ip: '200.1.2.3', query: Object.fromEntries(url.searchParams),
      body: { text: async () => corpo, json: async () => JSON.parse(corpo || '{}') }
    };
    let r;
    try { r = await fn(request); } catch (e) { log.push({ ...entrada, status: 'exceção', erro: e.message }); return route.fulfill({ status: 500, body: '' }); }
    const h = r.headers || {};
    log.push({ ...entrada, status: r.status || 200, acao: h['Access-Control-Allow-Origin'], tipo: h['Content-Type'], body: r.body });
    return route.fulfill({ status: r.status || 200, headers: h, body: typeof r.body === 'string' ? r.body : JSON.stringify(r.body) });
  }

  // ---------- webhook da Hubla (com o token simulado) ----------
  let fatura = 0;
  async function webhook(urlCheckout, produto, cents, extra) {
    const params = Object.fromEntries(new URL(urlCheckout).searchParams);
    const corpo = { type: 'invoice.payment_succeeded', event: { product: produto, invoice: Object.assign({ id: 'fat-' + (++fatura), status: 'paid', amount: { totalCents: cents, installmentFeeCents: 0 }, payer: { firstName: 'Ana', email: 'ana' + fatura + '@exemplo.com', phone: '+55 11 98888-7777' }, paymentSession: { params, utm: {} }, paymentMethod: 'credit_card', installments: 1 }, extra || {}) } };
    const r = await H.post_hubla({ headers: { 'x-hubla-token': segredos.HUBLA_TOKEN }, body: { json: async () => corpo, text: async () => JSON.stringify(corpo) } });
    return { r, fatura: corpo.event.invoice.id };
  }
  const MATERIAL = { id: 'S69ptmLjFHCNhdU6Gf5o', name: 'O Amor que Eu Mereço' };
  const UPGRADE = { id: 'E7OuOLJhqBSnTheYSycf', name: 'Upgrade Minha Virada no Amor' };
  const pedidoDa = (f) => Object.values(wd.db.Pedidos || {}).find((p) => p.hublaFatura === f);

  const b = await chromium.launch();
  async function contexto() {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const fb = [], hubla = [], erros = [];
    await c.exposeBinding('__fbRec', (src, args) => { fb.push(args); });
    await c.addInitScript(() => { window.fbq = function () { window.__fbRec([].slice.call(arguments)); }; });
    await c.route('https://connect.facebook.net/**', (r) => r.fulfill({ body: '' }));
    await c.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (r) => r.fulfill({ body: '' }));
    await c.route(/^https:\/\/video\.wixstatic\.com\//, (r) => r.fulfill({ status: 404, body: '' }));
    await c.route(API + '**', wix);
    await c.route(/^https:\/\/pay\.(hubla\.com\.br|hub\.la)\//, (r) => { hubla.push(r.request().url()); return r.fulfill({ contentType: 'text/html', body: '<html><body>checkout simulado</body></html>' }); });
    await c.route(SITE + '/**', (r) => {
      let u = decodeURIComponent(new URL(r.request().url()).pathname);
      if (u.endsWith('/')) u += 'index.html';
      const f = path.join(RAIZ, u);
      if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '404' });
      return r.fulfill({ status: 200, contentType: TIPOS[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
    });
    c.on('page', (p) => p.on('pageerror', (e) => erros.push(e.message)));
    return { c, fb, hubla, erros };
  }
  async function responder(p, esc) {
    for (const id of ORDEM) {
      await p.waitForSelector('section.q4[data-tela="' + id + '"]', { timeout: 6000 });
      await p.waitForTimeout(40);
      if (id[0] === 'i') { await p.click('[data-seguir]'); continue; }
      if (id === 'p5') { for (const r of esc.p5) await p.click('[data-resp="' + r + '"]'); await p.click('[data-seguir]'); continue; }
      await p.click('[data-resp="' + esc[id] + '"]');
    }
  }
  const escolhas = (trilha, extra) => Object.assign({ p1: trilha === 'A' ? 'p1-2' : 'p1-4', p2: 'valor', p3: 'p3-3', p4: 'p4-3', p5: ['p5-2', 'p5-3', 'p5-4'], p6: 'p6-2', p7: 'p7-1', p8: 'p8-2', p9: 'terapia', p10: 'p10-3', p11: 'p11-1', p12: 'p12-4' }, extra || {});
  const totalEsperado = (e) => Number(e.p4.slice(-1)) + Math.min(3, e.p5.length) + Number(e.p6.slice(-1)) + Number(e.p7.slice(-1));
  const fbSemDados = (fb) => fb.every((a) => { const s = JSON.stringify(a); return !/p1-|p5-|valor"|apaga|confianca|peso"|98765|Ana/.test(s.replace(/"value":48\.14/, '')); });

  // Faz o quiz até o resultado e confere o que o servidor real gravou
  async function quiz(c, trilha, oferta, esc, contatoQuiz) {
    const p = await c.newPage();
    await p.goto(SITE + '/?oferta=' + oferta + '&utm_source=facebook&utm_campaign=%5B' + oferta.toUpperCase() + '%5D%20jan&utm_content=ad-' + trilha + '&fbclid=IwAR' + trilha, { waitUntil: 'load' });
    const s = await p.evaluate(() => window.__q4.sessao());
    await responder(p, esc);
    await p.waitForSelector('#q4-form', { timeout: 8000 });
    const q = wd.db.QuizV4 && wd.db.QuizV4[s];
    const cen = trilha + NUM[esc.p2];
    confere(q && q.concluidoEm && q.cenario === cen && q.trilha === trilha && q.padrao === esc.p2, trilha + '/' + oferta + ': QuizV4 concluído no servidor real com cenário ' + cen, q);
    confere(q && q.total === totalEsperado(esc) && q.totalNavegador === undefined, trilha + '/' + oferta + ': conta da dor do aparelho = servidor (' + totalEsperado(esc) + ')', q && { total: q.total, nav: q.totalNavegador });
    confere(q && JSON.stringify(q.respostas.p5) === JSON.stringify(esc.p5.slice().sort()), trilha + '/' + oferta + ': p5 com várias gravada', q && q.respostas);
    confere(q && q.oferta === oferta && q.utm_campaign === '[' + oferta.toUpperCase() + '] jan' && q.utm_content === 'ad-' + trilha && q.fbclid === 'IwAR' + trilha, trilha + '/' + oferta + ': oferta e UTMs no QuizV4', q);
    confere(q && q.etapa >= 14, trilha + '/' + oferta + ': etapas (sendBeacon) chegaram: etapa ' + (q && q.etapa));
    const tg = wd.db.TesteGratis && wd.db.TesteGratis[s];
    confere(tg && tg.quizVersion === 'v4' && tg.scenario === cen && tg.variant === 'f' && tg.utm_campaign === '[' + oferta.toUpperCase() + '] jan', trilha + '/' + oferta + ': linha ponte em TesteGratis', tg);
    confere(tg && !('aceitouWhatsapp' in tg) && !('whatsapp' in tg) && !tg.title && Array.isArray(tg.respostas) && tg.respostas.length === 0, trilha + '/' + oferta + ': ponte sem contato nem respostas', tg);
    confere(tg && /^fb\.1\.\d+\.IwAR/.test(tg.fbc), trilha + '/' + oferta + ': fbc montado do fbclid', tg && tg.fbc);
    if (contatoQuiz) { await p.fill('#q4-nome', contatoQuiz.nome); await p.fill('#q4-zap', contatoQuiz.zap); await p.click('#q4-ver'); }
    else await p.click('#q4-pular');
    await p.waitForURL(/meu-resultado/, { timeout: 8000 });
    await p.waitForSelector('#r4-titulo', { timeout: 8000 });
    await p.waitForTimeout(700);
    const q2 = wd.db.QuizV4[s];
    if (contatoQuiz) confere(q2.contato === 'deixou' && q2.whatsapp === '55' + contatoQuiz.zap.replace(/\D/g, '') && q2.nome === contatoQuiz.nome && q2.consentimento === true && q2.consentimentoEm, trilha + '/' + oferta + ': contato gravado só no QuizV4', q2);
    else confere(q2.contato === 'pulou' && !q2.whatsapp, trilha + '/' + oferta + ': pulou o contato', q2);
    confere(q2.resultadoEm && q2.etapa >= 16, trilha + '/' + oferta + ': resultado4 marcou resultadoEm', q2.etapa);
    confere(p.url().indexOf('s=' + s) > 0 && p.url().indexOf('oferta=' + oferta) > 0, trilha + '/' + oferta + ': URL do resultado com sessão e oferta');
    confere((await p.getAttribute('.r4-total', 'data-total')) === String(totalEsperado(esc)), trilha + '/' + oferta + ': medidor mostra o total do servidor');
    return { p, s, cen };
  }

  // ===== 1. Trilha A, material, com contato: compra, upsell, obrigado, segundo teste, PDF =====
  console.log('1. Trilha A, material: quiz -> checkout -> Hubla -> /sessao/ -> upsell -> /obrigado/ -> segundo teste -> PDF');
  {
    const { c, fb, hubla, erros } = await contexto();
    const esc = escolhas('A');
    const { p, s, cen } = await quiz(c, 'A', 'material', esc, { nome: 'Ana Maria', zap: '(11) 98765-4321' });
    confere(fb.filter((a) => a[1] === 'ContatoQuiz').length === 1, 'ContatoQuiz uma vez (servidor real respondeu ok ao contato)');
    await p.evaluate(() => document.getElementById('r4-oferta').scrollIntoView());
    await p.waitForTimeout(500);
    await p.click('#r4-oferta [data-comprar]');
    await p.waitForURL(/pay\.hubla\.com\.br/, { timeout: 8000 });
    const link = new URL(hubla[0]);
    confere(link.origin + link.pathname === 'https://pay.hubla.com.br/S69ptmLjFHCNhdU6Gf5o', 'checkout do material', link.href);
    confere(link.searchParams.get('sck') === s && link.searchParams.get('oferta') === 'material' && link.searchParams.get('utm_campaign') === '[MATERIAL] jan' && link.searchParams.get('fbclid') === 'IwARA', 'link com sck = sessão, oferta e UTMs', link.href);
    confere(!link.searchParams.has('s') && !link.searchParams.has('src') && !link.searchParams.has('sessao'), 'link sem outro parâmetro que o hubla.js leria como sessão', link.href);
    confere(wd.db.QuizV4[s].acaoEm && wd.db.QuizV4[s].ofertaVistaEm, 'QuizV4 marcou oferta vista e clique em comprar');
    const ic = fb.filter((a) => a[1] === 'InitiateCheckout');
    confere(ic.length === 1 && ic[0][3].eventID === 'ic-' + s, 'InitiateCheckout uma vez com eventID');
    confere(fbSemDados(fb), 'nenhuma resposta, nome ou telefone nos eventos da Meta', fb);

    // webhook: compra do material com os parâmetros do link
    const w1 = await webhook(link.href, MATERIAL, 4814);
    confere(w1.r.status === 200 && w1.r.body.r === 'pago', 'webhook do material: pago', w1.r);
    const mat = pedidoDa(w1.fatura);
    confere(mat && mat.sessaoTeste === s && mat.rotulo === 'migalhas' && mat.variante === 'f' && mat.utm_campaign === '[MATERIAL] jan' && mat.acesso, 'pedido ligado à sessão v4 (rótulo, versão f, UTM)', mat);
    confere(!(wd.db.FunilTeste || {})[s], 'painel antigo não ganhou linha da sessão v4');

    // a Hubla devolve a cliente para /sessao/ sem nada no link: acha pela sessão guardada no navegador
    await p.goto(SITE + '/sessao/', { waitUntil: 'load' });
    await p.waitForSelector('[data-action="upgrade"]', { timeout: 10000 });
    confere(true, '/sessao/ achou o pedido v4 e mostrou o upsell');
    const seguir = await p.getAttribute('[data-action="seguir"]', 'href');
    confere(seguir === SITE + '/completo/?a=' + mat.acesso, '/sessao/: link do segundo teste', seguir);
    await p.click('[data-action="upgrade"]');
    await p.waitForURL(/pay\.hubla\.com\.br\/E7Ou/, { timeout: 8000 });
    const up = new URL(hubla[hubla.length - 1]);
    confere(up.pathname === '/E7OuOLJhqBSnTheYSycf/upsell' && up.searchParams.get('installments') === '12' && up.searchParams.get('sck') === s, 'upsell one click com sck', up.href);
    const w2 = await webhook(up.href, UPGRADE, 14686);
    const ped2 = pedidoDa(w2.fatura);
    confere(w2.r.body.r === 'pago' && ped2.produto === 'sessao197' && ped2.oferta === 'upgrade' && ped2.pedidoOrigem === mat._id && ped2.sessaoTeste === s, 'upgrade ligado ao material pela sessão', ped2);

    await p.goto(SITE + '/obrigado/', { waitUntil: 'load' });
    await p.waitForSelector('[data-action="agenda"]', { timeout: 10000 });
    const ag = await p.getAttribute('[data-action="agenda"]', 'href');
    confere(/\/agendar\?p=h[0-9a-f]+/.test(ag), '/obrigado/ achou a sessão v4 e mostrou a agenda', ag);

    // segundo teste
    await p.goto(SITE + '/completo/?a=' + mat.acesso, { waitUntil: 'load' });
    await p.waitForTimeout(1200);
    const gc = log.filter((x) => x.nome === 'completo' && x.metodo === 'GET').pop();
    confere(gc && gc.body.ok && gc.body.variante === 'f' && gc.body.sck === s && gc.body.temSessao === true, 'segundo teste abre com versão f, sck e sessão', gc && gc.body);
    const fim = await p.evaluate(async (a) => {
      const post = (k, d) => fetch(window.CONFIG.api + k, { method: 'POST', mode: 'cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(d) }).then((r) => r.json());
      const r1 = await post('completo', { a, respostas: new Array(20).fill(0), final: 'agradador' });
      const r2 = await post('downloadPlano', { a, tipo: 'plano' });
      return { r1, r2 };
    }, mat.acesso);
    confere(fim.r1.ok && fim.r1.resultado.padrao === 'agradador', 'segundo teste salvo (agradador)', fim.r1);
    confere(fim.r2.ok && /^https:\/\//.test(fim.r2.url) && fim.r2.temSessao === true, 'PDF liberado', fim.r2);
    const dl = Object.values(wd.db.FunilEventos || {}).filter((e) => e.evento === 'download_plano' && e.title === s).pop();
    confere(dl && dl.dados.chave === 'f/yes/' + cen + '_agradador', 'PDF certo: f/yes/' + cen + '_agradador', dl && dl.dados);
    confere(erros.length === 0, 'sem erro de JavaScript', erros);
    await c.close();
  }

  // ===== 2. Trilha B, material, sem contato, padrão apaga: compra sem upsell -> PDF "no" B1 =====
  console.log('2. Trilha B, material, sem contato: compra sem upsell -> PDF B1');
  {
    const { c, hubla, erros } = await contexto();
    const esc = escolhas('B', { p2: 'apaga', p5: ['p5-1'], p4: 'p4-0', p6: 'p6-0', p7: 'p7-0' });
    const { p, s, cen } = await quiz(c, 'B', 'material', esc, null);
    confere(cen === 'B1', 'cenário B1');
    await p.evaluate(() => document.getElementById('r4-oferta').scrollIntoView());
    await p.waitForTimeout(400);
    await p.click('#r4-fixo [data-comprar]');
    await p.waitForURL(/pay\.hubla/, { timeout: 8000 });
    const w = await webhook(hubla[0], MATERIAL, 4814, { paymentMethod: 'pix' });
    const mat = pedidoDa(w.fatura);
    confere(mat && mat.sessaoTeste === s && mat.rotulo === 'invisivel' && mat.variante === 'f', 'pedido B1 ligado', mat);
    await p.goto(SITE + '/sessao/', { waitUntil: 'load' });
    await p.waitForSelector('[data-action="upgrade"]', { timeout: 10000 });
    const btn = await p.textContent('[data-action="upgrade"]');
    confere(/MINHA HORA COM O AIRON/i.test(btn), '/sessao/ (pix) mostra o upsell');
    const txtUp = await p.textContent('#conteudo');
    confere(txtUp.indexOf('R$ 97,00') >= 0 && txtUp.indexOf('R$ 197,00') >= 0 && !/146,86|195|R\$ 47/.test(txtUp), '/sessao/ com os preços novos do config.js (R$ 97 e R$ 47)');
    const fim = await p.evaluate(async (a) => {
      const post = (k, d) => fetch(window.CONFIG.api + k, { method: 'POST', mode: 'cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(d) }).then((r) => r.json());
      return { r1: await post('completo', { a, respostas: new Array(20).fill(0), final: 'rebelde' }), r2: await post('downloadPlano', { a, tipo: 'plano' }) };
    }, mat.acesso);
    const dl = Object.values(wd.db.FunilEventos || {}).filter((e) => e.evento === 'download_plano' && e.title === s).pop();
    confere(fim.r2.ok && fim.r2.temSessao === false && dl && dl.dados.chave === 'f/no/B1_rebelde', 'PDF certo: f/no/B1_rebelde', { r: fim.r2, d: dl && dl.dados });
    confere(erros.length === 0, 'sem erro de JavaScript', erros);
    await c.close();
  }

  // ===== 3. Trilha B, encontro, sem contato: inscrição no servidor real, Lead depois =====
  console.log('3. Trilha B, encontro: inscrição pelo aulaInscricao real');
  {
    const { c, fb, hubla, erros } = await contexto();
    const esc = escolhas('B', { p2: 'confianca' });
    const { p, s, cen } = await quiz(c, 'B', 'encontro', esc, null);
    await p.waitForSelector('#r4-encontro');
    confere(await p.$('[data-comprar]') === null, 'encontro sem botão de compra');
    if (await p.$('#enc-este')) {
      await p.click('#enc-este');
      await p.waitForSelector('#enc-form');
      confere(!fb.some((a) => a[1] === 'Lead'), 'sem Lead antes de salvar');
      await p.fill('#enc-nome', 'Bia Souza'); await p.fill('#enc-zap', '21987654321');
      await p.click('#enc-confirmar');
      await p.waitForSelector('#enc-grupo', { timeout: 6000 });
      const insc = wd.db.AulaInscricoes && wd.db.AulaInscricoes[s];
      confere(insc && insc.cenario === cen && insc.whatsapp === '5521987654321' && insc.temTeste === true && insc.utm_campaign === '[ENCONTRO] jan', 'inscrição gravada com cenário e UTMs da ponte', insc);
      const lead = fb.filter((a) => a[1] === 'Lead');
      confere(lead.length === 1 && lead[0][3].eventID === 'lead-' + s, 'Lead uma vez, depois da inscrição salva');
      confere(wd.db.QuizV4[s].acaoEm && wd.db.QuizV4[s].ofertaVistaEm, 'QuizV4 marcou convite visto e horário aberto');
    } else confere(false, 'nenhum horário do encontro disponível (data do teste?)');
    confere(hubla.length === 0 && !fb.some((a) => a[1] === 'InitiateCheckout'), 'encontro sem checkout');
    confere(fbSemDados(fb), 'nenhuma resposta, nome ou telefone nos eventos da Meta', fb);
    confere(erros.length === 0, 'sem erro de JavaScript', erros);
    await c.close();
  }

  // ===== 4. Trilha A, encontro, com contato: um toque confirma =====
  console.log('4. Trilha A, encontro, com contato: um toque');
  {
    const { c, fb, erros } = await contexto();
    const esc = escolhas('A', { p2: 'peso' });
    const { p, s, cen } = await quiz(c, 'A', 'encontro', esc, { nome: 'Carla', zap: '31987654321' });
    if (await p.$('#enc-este')) {
      await p.click('#enc-este');
      await p.waitForSelector('#enc-grupo', { timeout: 6000 });
      const insc = wd.db.AulaInscricoes[s];
      confere(insc && insc.title === 'Carla' && insc.whatsapp === '5531987654321' && insc.cenario === cen, 'um toque: inscrição com o contato do quiz', insc);
      confere(fb.filter((a) => a[1] === 'Lead').length === 1, 'Lead uma vez');
    } else confere(false, 'nenhum horário do encontro disponível');
    confere(erros.length === 0, 'sem erro de JavaScript', erros);
    await c.close();
  }

  // ===== 5. Os 8 cenários: concluir -> ponte -> Hubla com o link do site -> segundo teste -> PDF =====
  console.log('5. Os 8 cenários pelo caminho do servidor (A1..B4)');
  {
    let n = 0;
    for (const trilha of ['A', 'B']) for (const p2 of ['apaga', 'peso', 'confianca', 'valor']) {
      const s = 'feed' + String(++n).padStart(2, '0') + 'a1b2c3d4e5f6a7b8c9';
      const esc = escolhas(trilha, { p2 });
      const r = await H.post_quiz4({ headers: { origin: SITE }, body: { text: async () => JSON.stringify({ acao: 'concluir', sessao: s, oferta: 'material', respostas: esc, total: totalEsperado(esc) }) } });
      const cen = trilha + NUM[p2];
      confere(r.status === 200 && r.body.cenario === cen && r.body.url === SITE + '/meu-resultado/?s=' + s + '&oferta=material', cen + ': concluir', r.body);
      const w = await webhook('https://pay.hubla.com.br/S69ptmLjFHCNhdU6Gf5o?sck=' + s + '&oferta=material', MATERIAL, 4814);
      const ped = pedidoDa(w.fatura);
      wd.db.Pedidos[ped._id].completoPadrao = 'salvador';
      const d = await H.post_downloadPlano({ headers: { origin: SITE }, body: { text: async () => JSON.stringify({ a: ped.acesso, tipo: 'plano' }), json: async () => ({ a: ped.acesso, tipo: 'plano' }) } });
      const dl = Object.values(wd.db.FunilEventos).filter((e) => e.evento === 'download_plano' && e.title === s).pop();
      confere(d.body.ok && dl && dl.dados.chave === 'f/no/' + cen + '_salvador', cen + ': PDF f/no/' + cen + '_salvador', { b: d.body, d: dl && dl.dados });
    }
  }

  // ===== 6. Contrato HTTP: endereços, CORS, Content-Type, códigos de erro =====
  console.log('6. Contrato HTTP');
  {
    const usados = new Set(log.map((x) => x.nome));
    ['quiz4', 'resultado4', 'aulaInscricao', 'pedidoSessao', 'pedido', 'completo', 'downloadPlano'].forEach((k) => confere(usados.has(k), 'site chamou ' + k));
    const sem = log.filter((x) => x.status === 404 || x.status === 'exceção');
    confere(sem.length === 0, 'todo endereço chamado pelo site existe no backend', sem);
    const v4 = log.filter((x) => ['quiz4', 'resultado4', 'aulaInscricao', 'pedidoSessao', 'pedido', 'completo'].indexOf(x.nome) >= 0);
    confere(v4.every((x) => x.acao === SITE && /application\/json/.test(x.tipo)), 'CORS com a origem do site e JSON em todas as respostas', v4.filter((x) => x.acao !== SITE).slice(0, 3));
    confere(v4.filter((x) => x.nome === 'quiz4').every((x) => x.status === 200), 'nenhum envio do quiz recusado', v4.filter((x) => x.status !== 200).slice(0, 3));
    const post = async (d) => H.post_quiz4({ headers: { origin: 'https://aironalisson.github.io' }, body: { text: async () => (typeof d === 'string' ? d : JSON.stringify(d)) } });
    let r = await post('não é json');
    confere(r.status === 400 && r.body.erro === 'dados' && r.headers['Access-Control-Allow-Origin'] === 'https://aironalisson.github.io', 'JSON quebrado: 400 dados, CORS da outra origem');
    r = await post({ acao: 'concluir', sessao: 'xyz', respostas: escolhas('A') });
    confere(r.status === 400 && r.body.erro === 'sessao', 'sessão inválida: 400 sessao');
    r = await post({ acao: 'concluir', sessao: 'abcabcabcabc', respostas: escolhas('A', { p5: [] }) });
    confere(r.status === 400 && r.body.erro === 'resposta p5', 'p5 vazia: 400');
    r = await post({ acao: 'contato', sessao: 'abcabcabcabc', nome: 'Ana', whatsapp: '1133334444' });
    confere(r.status === 400 && r.body.erro === 'whatsapp', 'fixo recusado: 400 whatsapp');
    r = await post({ acao: 'xx' });
    confere(r.status === 400 && r.body.erro === 'acao', 'ação desconhecida: 400 acao');
    r = await H.get_resultado4({ headers: {}, query: { s: 'abcabcabcabc' } });
    confere(r.status === 200 && r.body.ok === false, 'resultado4 de sessão não concluída: ok false');
    confere(chamadas.filter((x) => /graph\.facebook\.com/.test(x.url)).length === 0, 'nenhuma chamada para a Meta (WhatsApp ou Conversions API)', chamadas.map((x) => x.url));
  }

  await b.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('\n' + oks + ' conferências certas, ' + falhas + ' falhas.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
