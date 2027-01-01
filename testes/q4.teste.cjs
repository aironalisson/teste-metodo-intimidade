/* Teste automático do quiz v4 e do resultado v4 (Playwright, sem rede real).
   Rodar: NODE_PATH=$(npm root -g) node testes/q4.teste.cjs   (fotos em SHOTS, padrão /tmp/q4-shots)
   O servidor do Wix, o pixel da Meta e o checkout da Hubla são simulados com page.route: nada sai do computador. */
'use strict';
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');

const RAIZ = path.resolve(__dirname, '..');
const SHOTS = process.env.SHOTS || '/tmp/q4-shots';
const WIX = process.env.WIX_BACKEND || '/home/user/intimidade-wix-backend/src/backend';
fs.mkdirSync(SHOTS, { recursive: true });

// ---------- textos (os mesmos arquivos da página) ----------
const caixa = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(RAIZ, 'quiz4-conteudo.js'), 'utf8'), caixa);
vm.runInNewContext(fs.readFileSync(path.join(RAIZ, 'resultado4-conteudo.js'), 'utf8'), caixa);
const Q = caixa.window.QUIZ4, R = caixa.window.RESULTADO4;
const ORDEM = ['p1', 'p2', 'p3', 'p4', 'p5', 'i1', 'p6', 'p7', 'i2', 'p8', 'p9', 'p10', 'p11', 'p12'];
function pergunta(id, trilha) { const p = id === 'p1' ? Q.entrada : Q.perguntas.find(x => x.id === id); return p.A ? Object.assign({}, p, p[trilha]) : p; }

// ---------- servidor estático ----------
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };
const servidor = http.createServer((req, res) => {
  let u = decodeURIComponent(req.url.split('?')[0]);
  if (u.endsWith('/')) u += 'index.html';
  const f = path.join(RAIZ, u);
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
});

// ---------- servidor do Wix simulado (contrato do plano técnico) ----------
const NUM = { apaga: 1, peso: 2, confianca: 3, valor: 4 };
const banco = { quiz: {}, etapas: [], contatos: [], inscricoes: [] };
function validos(id, trilha) { return pergunta(id, trilha).respostas.map(r => r.id); }
function totalServidor(resp, trilha) {
  let s = 0;
  ['p4', 'p6', 'p7'].forEach(id => { const r = pergunta(id, trilha).respostas.find(x => x.id === resp[id]); s += r ? r.pontos : 0; });
  return s + Math.min(3, resp.p5.length);
}
function concluir(b) {
  if (!/^[a-f0-9]{8,40}$/i.test(b.sessao || '')) return [400, { ok: false, erro: 'sessao' }];
  const r = b.respostas || {};
  const p1 = Q.entrada.respostas.find(x => x.id === r.p1); if (!p1) return [400, { ok: false, erro: 'p1' }];
  const trilha = p1.rota;
  const ids = ORDEM.filter(x => x[0] === 'p');
  if (Object.keys(r).sort().join() !== ids.slice().sort().join()) return [400, { ok: false, erro: 'faltou' }];
  for (const id of ids) {
    if (id === 'p5') {
      const v = r.p5; if (!Array.isArray(v) || !v.length || v.length > 4 || new Set(v).size !== v.length || v.some(x => validos('p5', trilha).indexOf(x) < 0)) return [400, { ok: false, erro: 'p5' }];
    } else if (validos(id, trilha).indexOf(r[id]) < 0) return [400, { ok: false, erro: id }];
  }
  if (banco.quiz[b.sessao] && banco.quiz[b.sessao].concluido) return [200, banco.quiz[b.sessao].retorno];
  const total = totalServidor(r, trilha), oferta = b.oferta === 'encontro' ? 'encontro' : 'material';
  const faixa = R.intensidade.find(f => total <= f.ate).rotulo;
  const retorno = { ok: true, url: 'https://teste.metodointimidade.com.br/meu-resultado/?s=' + b.sessao + '&oferta=' + oferta, trilha, padrao: r.p2, cenario: trilha + NUM[r.p2], total, faixa };
  banco.quiz[b.sessao] = { concluido: true, respostas: r, oferta, trilha, padrao: r.p2, total, totalNavegador: b.total, utm_source: b.utm_source, retorno, nome: '' };
  return [200, retorno];
}
const simulacao = { foraDoAr: false, atrasoInscricao: 0 };
async function wix(route) {
  const req = route.request(), url = new URL(req.url());
  if (simulacao.foraDoAr) return route.abort('connectionrefused');
  const nome = url.pathname.split('/').pop();
  let corpo = {}; try { corpo = JSON.parse(req.postData() || '{}'); } catch (e) { corpo = {}; }
  const resp = (st, j) => route.fulfill({ status: st, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(j) });
  if (nome === 'quiz4') {
    if (corpo.acao === 'etapa') { banco.etapas.push(corpo); return resp(200, { ok: true }); }
    if (corpo.acao === 'concluir') { const [st, j] = concluir(corpo); return resp(st, j); }
    if (corpo.acao === 'contato') {
      banco.contatos.push(corpo);
      if (!banco.quiz[corpo.sessao]) return resp(200, { ok: false, erro: 'sessao' });
      if (!corpo.pulou) banco.quiz[corpo.sessao].nome = String(corpo.nome).split(' ')[0];
      return resp(200, { ok: true });
    }
    return resp(400, { ok: false });
  }
  if (nome === 'resultado4') {
    const d = banco.quiz[url.searchParams.get('s')];
    if (!d) return resp(200, { ok: false });
    return resp(200, { ok: true, oferta: d.oferta, trilha: d.trilha, padrao: d.padrao, cenario: d.trilha + NUM[d.padrao], total: d.total, respostas: d.respostas, nome: d.nome });
  }
  if (nome === 'aulaInscricao') {
    banco.inscricoes.push(corpo);
    if (simulacao.atrasoInscricao) await new Promise(r => setTimeout(r, simulacao.atrasoInscricao));
    return resp(200, { ok: true, aula: corpo.aula, whatsapp: 'aguardando' });
  }
  return resp(200, { ok: true });
}

// ---------- resultado do teste ----------
let falhas = 0, oks = 0;
function confere(cond, msg) { if (cond) { oks++; } else { falhas++; console.log('  FALHOU: ' + msg); } }
const fotosQuebradas = new Set(), errosJs = [];
const TRAVESSAO = /[\u2013\u2014]/;

async function novoContexto(b, vp) {
  const c = await b.newContext({ viewport: vp || { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const fb = [], hubla = [];
  await c.exposeBinding('__fbRec', (src, args) => { fb.push(args); });
  await c.addInitScript(() => { window.fbq = function () { window.__fbRec([].slice.call(arguments)); }; });
  await c.route('https://connect.facebook.net/**', r => r.fulfill({ body: '' }));
  await c.route('https://www.metodointimidade.com.br/**', wix);
  await c.route('https://pay.hubla.com.br/**', r => { hubla.push(r.request().url()); return r.fulfill({ contentType: 'text/html', body: '<html><body>checkout simulado</body></html>' }); });
  c.on('response', r => { if (/\/img\//.test(r.url()) && r.status() !== 200) fotosQuebradas.add(r.url() + ' ' + r.status()); });
  c.on('requestfailed', r => { if (/\/img\//.test(r.url())) fotosQuebradas.add(r.url() + ' falhou'); });
  c.on('page', p => p.on('pageerror', e => errosJs.push(e.message)));
  return { c, fb, hubla };
}
async function semTravessao(p, onde) {
  const txt = await p.evaluate(() => document.body.innerText);
  confere(!TRAVESSAO.test(txt), 'travessão em ' + onde);
}
async function fotosOk(p, onde) {
  const ruins = await p.evaluate(() => Array.from(document.images).filter(i => i.complete && i.naturalWidth === 0).map(i => i.src));
  confere(ruins.length === 0, 'foto quebrada em ' + onde + ': ' + ruins.join(', '));
}
async function telaAtual(p) { return p.getAttribute('section.q4', 'data-tela').catch(() => null); }
async function esperarTela(p, id) { await p.waitForSelector('section.q4[data-tela="' + id + '"]', { timeout: 5000 }); }

// Responde o quiz inteiro. escolhas: { p1:'p1-1', p2:'valor', ..., p5:['p5-1','p5-2'] }
async function responder(p, escolhas, opc) {
  opc = opc || {};
  for (let i = 0; i < ORDEM.length; i++) {
    const id = ORDEM[i];
    await esperarTela(p, id);
    await p.waitForTimeout(60);
    if (opc.shots && opc.shots[id]) await p.waitForTimeout(450); // espera a animação de entrada
    if (opc.shots && opc.shots[id]) await p.screenshot({ path: path.join(SHOTS, opc.shots[id]) });
    if (opc.aoEntrar) await opc.aoEntrar(id, i);
    if (id[0] === 'i') { await p.click('[data-seguir]'); continue; }
    if (id === 'p5') {
      confere(await p.isDisabled('[data-seguir]'), 'p5: CONTINUAR deveria começar desligado');
      for (const r of escolhas.p5) await p.click('[data-resp="' + r + '"]');
      confere(!(await p.isDisabled('[data-seguir]')), 'p5: CONTINUAR deveria ligar com 1 marcada');
      await p.click('[data-seguir]');
      continue;
    }
    await p.click('[data-resp="' + escolhas[id] + '"]');
  }
}
function escolhasPadrao(trilha, extra) {
  return Object.assign({ p1: trilha === 'A' ? 'p1-1' : 'p1-3', p2: 'valor', p3: 'p3-2', p4: 'p4-2', p5: ['p5-1', 'p5-4'], p6: 'p6-1', p7: 'p7-3', p8: 'p8-1', p9: 'internet', p10: 'p10-1', p11: 'p11-2', p12: 'p12-2' }, extra || {});
}
async function contato(p, nome, zap) {
  await p.waitForSelector('#q4-form', { timeout: 8000 });
  if (nome === null) { await p.click('#q4-pular'); return; }
  await p.fill('#q4-nome', nome); await p.fill('#q4-zap', zap);
  await p.click('#q4-ver');
}

(async () => {
  await new Promise(ok => servidor.listen(0, ok));
  const BASE = 'http://localhost:' + servidor.address().port;
  const b = await chromium.launch();

  // 1. Primeira tela sem rolar
  console.log('1. Primeira tela cabe sem rolar');
  for (const [w, h, nome] of [[375, 812, '375x812'], [390, 664, '390x664-instagram'], [360, 640, '360x640'], [375, 667, 'iphone-se']]) {
    const { c } = await novoContexto(b, { width: w, height: h });
    const p = await c.newPage();
    await p.goto(BASE + '/?oferta=material', { waitUntil: 'networkidle' });
    await p.waitForTimeout(300);
    const m = await p.evaluate(() => ({ ih: innerHeight, sh: document.scrollingElement.scrollHeight, fundo: Math.max.apply(null, Array.from(document.querySelectorAll('[data-resp]')).map(e => e.getBoundingClientRect().bottom)), n: document.querySelectorAll('[data-resp]').length }));
    confere(m.n === 4 && m.fundo <= m.ih, nome + ': as 4 respostas inteiras na tela (' + Math.round(m.fundo) + ' de ' + m.ih + ')');
    confere(m.sh <= m.ih + 1, nome + ': a primeira tela inteira cabe sem rolar (' + m.sh + ' de ' + m.ih + ')');
    await fotosOk(p, 'primeira tela ' + nome);
    await p.screenshot({ path: path.join(SHOTS, 'v4-quiz-primeira-' + nome + '.png') });
    await c.close();
  }

  // 2. Trilha A, com contato, oferta material
  console.log('2. Trilha A, com contato, material');
  {
    const { c, fb, hubla } = await novoContexto(b);
    const p = await c.newPage();
    await p.goto(BASE + '/?oferta=material&utm_source=fb&utm_campaign=MATERIAL&utm_content=ad1&fbclid=xyz', { waitUntil: 'networkidle' });
    const s = await p.evaluate(() => window.__q4.sessao());
    confere(/^[a-f0-9]{24}$/.test(s), 'sessão hexadecimal de 24 letras');
    const esc = escolhasPadrao('A');
    let anterior = null;
    await responder(p, esc, {
      shots: { p2: 'v4-quiz-p2-comentario.png', p5: 'v4-quiz-p5-varias.png', i1: 'v4-quiz-i1-reforco.png', i2: 'v4-quiz-i2-autor.png', p10: 'v4-quiz-p10.png' },
      aoEntrar: async (id, i) => {
        await semTravessao(p, 'tela ' + id); await fotosOk(p, 'tela ' + id);
        if (i > 0) {
          const conta = await p.textContent('.q4-conta');
          const n = ORDEM.slice(0, i + 1).filter(x => x[0] === 'p').length;
          confere(conta.trim() === n + ' de 12', id + ': contador "' + conta + '" esperado "' + n + ' de 12"');
          // comentário da resposta anterior no topo
          let esperado = '';
          if (anterior && anterior[0] === 'p') {
            const pa = pergunta(anterior, 'A');
            esperado = pa.multi ? pa.comentario : pa.respostas.find(r => r.id === esc[anterior]).comentario;
          }
          const faixa = await p.$('.q4-comentario');
          const txt = faixa ? (await faixa.textContent()).trim() : '';
          confere(txt === esperado, id + ': comentário "' + txt + '" esperado "' + esperado + '"');
        }
        if (id === 'p4') {
          // voltar mantém a resposta e não mostra comentário; botão voltar do celular também volta
          await p.click('[data-voltar]'); await esperarTela(p, 'p3');
          confere(await p.$('[data-resp="' + esc.p3 + '"].marcada') !== null, 'voltar: resposta da p3 continua marcada');
          confere(await p.$('.q4-comentario') === null, 'voltar: sem faixa de comentário');
          await p.goBack(); await esperarTela(p, 'p2');
          confere(await p.$('[data-resp="valor"].marcada') !== null, 'voltar do celular: p2 marcada');
          await p.click('[data-resp="valor"]'); await esperarTela(p, 'p3');
          await p.click('[data-resp="' + esc.p3 + '"]'); await esperarTela(p, 'p4');
        }
        if (id === 'p5') {
          await p.click('[data-resp="p5-2"]'); await p.click('[data-resp="p5-2"]'); // marca e desmarca
          confere(await p.isDisabled('[data-seguir]'), 'p5: desmarcar volta a desligar o botão');
        }
        anterior = id;
      }
    });
    await p.waitForSelector('.q4-analise', { timeout: 3000 });
    confere((await p.textContent('.q4-analise')).indexOf(pergunta('p12', 'A').respostas.find(r => r.id === esc.p12).comentario) >= 0, 'análise mostra o comentário da p12');
    await p.waitForTimeout(1300);
    await p.screenshot({ path: path.join(SHOTS, 'v4-quiz-analise.png') });
    await p.waitForSelector('#q4-form', { timeout: 6000 });
    confere(banco.quiz[s] && banco.quiz[s].concluido, 'respostas gravadas no início da análise (antes do contato)');
    confere(banco.quiz[s] && banco.quiz[s].total === banco.quiz[s].totalNavegador, 'conta do aparelho igual à do servidor');
    confere(banco.quiz[s] && banco.quiz[s].utm_source === 'fb', 'UTM chega ao servidor');
    await semTravessao(p, 'contato');
    await p.screenshot({ path: path.join(SHOTS, 'v4-quiz-contato.png') });
    // WhatsApp errado não segue
    await p.fill('#q4-nome', 'Ana Maria'); await p.fill('#q4-zap', '1199999');
    await p.click('#q4-ver'); await p.waitForTimeout(400);
    confere(await p.$('#q4-c-zap.erro') !== null && p.url().indexOf('meu-resultado') < 0, 'WhatsApp errado mostra aviso e não segue');
    await p.fill('#q4-zap', '(11) 98765-4321');
    await p.click('#q4-ver');
    await p.waitForURL(/meu-resultado/, { timeout: 6000 });
    confere(p.url().indexOf('s=' + s) >= 0 && p.url().indexOf('oferta=material') >= 0, 'resultado abre com sessão e oferta material');
    const ct = banco.contatos.find(x => x.sessao === s);
    confere(ct && ct.whatsapp === '11987654321' && ct.nome === 'Ana Maria' && ct.consentimento === true, 'contato enviado ao servidor (com consentimento)');
    confere(fb.filter(a => a[0] === 'trackCustom' && a[1] === 'ContatoQuiz').length === 1, 'ContatoQuiz uma vez');
    const cq = fb.find(a => a[1] === 'ContatoQuiz');
    confere(cq && JSON.stringify(cq[2]) === JSON.stringify({ oferta: 'material' }) && cq[3].eventID === 'cq-' + s, 'ContatoQuiz só com a oferta e eventID');
    confere(!fb.some(a => a[1] === 'Lead'), 'quiz não manda Lead');
    await p.waitForSelector('#r4-titulo');
    await p.waitForTimeout(1400);
    confere((await p.textContent('.r4-sobre')).indexOf('Ana,') === 0, 'resultado começa com o nome');
    confere((await p.textContent('#r4-titulo')).trim() === R.padroes.valor.nome, 'nome do padrão certo');
    const tot = totalServidor(esc, 'A');
    confere((await p.getAttribute('.r4-total', 'data-total')) === String(tot), 'total no medidor = ' + tot);
    const left = await p.evaluate(() => document.querySelector('.r4-agulha').style.left);
    confere(Math.abs(parseFloat(left) - Math.max(3, Math.min(97, tot / 12 * 100))) < 0.01, 'medidor animado até a posição certa (' + left + ')');
    const lista = await p.$$eval('.r4-contou li', l => l.map(x => x.textContent));
    confere(lista.length === 5 && lista[1] === 'Isso já tirou de você o sono e a confiança em você.', 'O que você me contou com p5 em "e": ' + lista[1]);
    confere((await p.textContent('.r4-futuro')).indexOf('Ainda presa nessa história') >= 0, 'se nada mudar usa a resposta da p10');
    confere(await p.$('#r4-encontro') === null && await p.$('#r4-oferta') !== null, 'final material sem cartão do encontro');
    const txtPagina = await p.evaluate(() => document.body.innerText);
    confere(txtPagina.indexOf('Minha Virada') < 0 && txtPagina.indexOf('146,86') < 0, 'a sessão não aparece no resultado');
    await semTravessao(p, 'resultado material'); await fotosOk(p, 'resultado material');
    await p.screenshot({ path: path.join(SHOTS, 'v4-resultado-material-topo.png') });
    confere(!(await p.evaluate(() => document.getElementById('r4-fixo').classList.contains('on'))), 'barra fixa escondida antes da oferta');
    await p.evaluate(() => document.getElementById('r4-oferta').scrollIntoView());
    await p.waitForTimeout(600);
    confere(await p.evaluate(() => document.getElementById('r4-fixo').classList.contains('on')), 'barra fixa aparece com a oferta');
    await p.screenshot({ path: path.join(SHOTS, 'v4-resultado-material-oferta.png') });
    confere(banco.etapas.some(e => e.sessao === s && e.passo === 'resultado') && banco.etapas.some(e => e.sessao === s && e.passo === 'oferta'), 'marcos resultado e oferta enviados');
    // compra
    await p.click('#r4-oferta [data-comprar]');
    await p.waitForURL(/pay\.hubla/, { timeout: 6000 });
    const u1 = new URL(hubla[hubla.length - 1]);
    confere(u1.origin + u1.pathname === 'https://pay.hubla.com.br/S69ptmLjFHCNhdU6Gf5o', 'checkout do material');
    confere(u1.searchParams.get('sck') === s, 'checkout leva sck = sessão');
    confere(u1.searchParams.get('oferta') === 'material' && u1.searchParams.get('utm_campaign') === 'MATERIAL' && u1.searchParams.get('fbclid') === 'xyz', 'checkout leva oferta e UTMs');
    confere(banco.etapas.some(e => e.sessao === s && e.passo === 'acao'), 'clique em comprar marcado');
    await p.goBack(); await p.waitForSelector('#r4-oferta [data-comprar]');
    confere(await p.evaluate(() => localStorage.getItem('funilb-s')), 'funilb-s gravado para a /sessao/');
    await p.waitForTimeout(300);
    await p.click('.r4-fecho [data-comprar]');
    await p.waitForURL(/pay\.hubla/, { timeout: 6000 });
    const ic = fb.filter(a => a[0] === 'track' && a[1] === 'InitiateCheckout');
    confere(ic.length === 1, 'InitiateCheckout uma vez só (' + ic.length + ')');
    confere(ic[0] && ic[0][3] && ic[0][3].eventID === 'ic-' + s && ic[0][2].value === 48.14 && Object.keys(ic[0][2]).sort().join() === 'content_name,currency,value', 'InitiateCheckout com eventID e sem dados pessoais');
    confere(!fb.some(a => a[1] === 'Lead'), 'material não manda Lead');
    await c.close();
  }

  // 3. Trilha B, sem contato, oferta encontro (Lead só depois da inscrição salva)
  console.log('3. Trilha B, sem contato, encontro');
  {
    const { c, fb, hubla } = await novoContexto(b);
    const p = await c.newPage();
    await p.goto(BASE + '/?oferta=encontro&utm_campaign=ENCONTRO', { waitUntil: 'networkidle' });
    const s = await p.evaluate(() => window.__q4.sessao());
    const esc = escolhasPadrao('B', { p2: 'peso', p5: ['p5-3'], p12: 'p12-4', p10: 'p10-4' });
    await responder(p, esc, { shots: { p1: 'v4-quiz-trilhaB-inicio.png', p3: 'v4-quiz-p3-trilhaB.png' }, aoEntrar: async id => { await semTravessao(p, 'B ' + id); await fotosOk(p, 'B ' + id); } });
    await contato(p, null);
    await p.waitForURL(/meu-resultado/, { timeout: 6000 });
    confere(p.url().indexOf('oferta=encontro') >= 0, 'resultado com oferta encontro');
    confere(banco.contatos.some(x => x.sessao === s && x.pulou), 'pulou registrado');
    await p.waitForSelector('#r4-encontro'); await p.waitForTimeout(1300);
    confere((await p.textContent('.r4-sobre')).indexOf('Pelo que você me contou') === 0, 'sem nome: frase sem nome');
    confere(await p.$('#r4-oferta') === null && await p.$('[data-comprar]') === null, 'encontro sem preço nem checkout');
    confere((await p.evaluate(() => document.body.innerText)).indexOf('R$') < 0, 'encontro sem preço');
    confere(await p.$('.r4-rotab') !== null, 'trilha B mostra a linha de quem está junto');
    confere((await p.textContent('.r4-futuro')).indexOf('nem pensar') >= 0, 'p10 "prefiro nem pensar" usa a frase própria');
    await semTravessao(p, 'resultado encontro'); await fotosOk(p, 'resultado encontro');
    await p.screenshot({ path: path.join(SHOTS, 'v4-resultado-encontro-topo.png') });
    await p.evaluate(() => document.getElementById('r4-encontro').scrollIntoView());
    await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(SHOTS, 'v4-resultado-encontro-cartao.png') });
    confere(await p.evaluate(() => document.getElementById('r4-fixo').classList.contains('on')), 'barra do encontro aparece com o cartão');
    const temHorario = await p.$('#enc-este');
    if (temHorario) {
      await p.click('#enc-este');
      await p.waitForSelector('#enc-form');
      confere(banco.etapas.some(e => e.sessao === s && e.passo === 'acao'), 'abrir horário marca ação');
      await p.fill('#enc-nome', 'Bia'); await p.fill('#enc-zap', '21987654321');
      simulacao.atrasoInscricao = 900;
      await p.click('#enc-confirmar');
      await p.waitForTimeout(400);
      confere(!fb.some(a => a[1] === 'Lead'), 'Lead ainda não saiu enquanto a inscrição não voltou');
      await p.waitForSelector('#enc-grupo', { timeout: 5000 });
      simulacao.atrasoInscricao = 0;
      const lead = fb.filter(a => a[0] === 'track' && a[1] === 'Lead');
      confere(lead.length === 1 && lead[0][3].eventID === 'lead-' + s, 'Lead uma vez, depois da inscrição salva');
      const ins = banco.inscricoes.find(x => x.sessao === s);
      confere(ins && ins.publico === 'f' && ins.cenario === 'B2' && ins.whatsapp === '21987654321', 'inscrição com cenário B2 e público f');
      await p.screenshot({ path: path.join(SHOTS, 'v4-resultado-encontro-inscrita.png') });
      // trocar horário não manda outro Lead
      await p.click('#enc-trocar'); await p.click('.enc-opcao >> nth=1'); await p.waitForSelector('#enc-grupo');
      confere(fb.filter(a => a[1] === 'Lead').length === 1, 'trocar horário não repete o Lead');
    } else console.log('  (sem horário disponível hoje: parte da inscrição não testada)');
    confere(!fb.some(a => a[1] === 'InitiateCheckout') && hubla.length === 0, 'encontro sem InitiateCheckout');
    confere(!fb.some(a => a[1] === 'ContatoQuiz'), 'pulou: sem ContatoQuiz');
    await c.close();
  }

  // 4. Trilha A, com contato, encontro: um toque confirma o horário
  console.log('4. Contato do quiz preenche a inscrição');
  {
    const { c, fb } = await novoContexto(b);
    const p = await c.newPage();
    await p.goto(BASE + '/?oferta=encontro', { waitUntil: 'networkidle' });
    const s = await p.evaluate(() => window.__q4.sessao());
    await responder(p, escolhasPadrao('A', { p1: 'p1-2', p2: 'confianca', p5: ['p5-1', 'p5-2', 'p5-3', 'p5-4'], p4: 'p4-3', p6: 'p6-3', p7: 'p7-3' }));
    await contato(p, 'Carla', '31 99876-5432');
    await p.waitForURL(/meu-resultado/); await p.waitForSelector('#r4-encontro'); await p.waitForTimeout(1300);
    confere((await p.getAttribute('.r4-total', 'data-total')) === '12' && (await p.textContent('.r4-nivel strong')) === 'MUITO ALTA', 'tudo no máximo: 12, MUITO ALTA');
    if (await p.$('#enc-este')) {
      await p.click('#enc-este');
      await p.waitForSelector('#enc-grupo', { timeout: 5000 });
      const ins = banco.inscricoes.find(x => x.sessao === s);
      confere(ins && ins.nome === 'Carla' && ins.whatsapp === '31998765432' && ins.cenario === 'A3', 'um toque inscreve com o contato do quiz');
      confere(fb.filter(a => a[1] === 'Lead').length === 1, 'Lead depois da inscrição (um toque)');
    }
    await c.close();
  }

  // 5. Trocar a trilha apaga as respostas seguintes; links antigos abrem o caminho material
  console.log('5. Troca de trilha e links antigos');
  {
    const { c } = await novoContexto(b);
    const p = await c.newPage();
    await p.goto(BASE + '/?publico=m', { waitUntil: 'networkidle' });
    confere((await p.evaluate(() => window.__q4.oferta)) === 'material', 'publico=m abre o caminho material');
    confere((await p.textContent('h1')).trim() === Q.entrada.pergunta, 'publico=m abre o quiz feminino, direto na pergunta 1 (sem capa)');
    confere(!Q.capa && (await p.$$('.q4-selo')).length === 0 && (await p.$$('[data-voltar]')).length === 0, 'sem capa: só a marca, o contador e a pergunta 1 (sem botão voltar)');
    await p.click('[data-resp="p1-1"]'); await esperarTela(p, 'p2');
    await p.click('[data-resp="peso"]'); await esperarTela(p, 'p3');
    await p.click('[data-voltar]'); await esperarTela(p, 'p2');
    await p.click('[data-voltar]'); await esperarTela(p, 'p1');
    await p.click('[data-resp="p1-4"]'); await esperarTela(p, 'p2');
    confere(await p.$('.marcada') === null, 'trilha mudou: p2 sem resposta marcada');
    confere((await p.textContent('h1')).trim() === pergunta('p2', 'B').pergunta, 'p2 da trilha B');
    // toque duplo rápido não pula pergunta
    await p.click('[data-resp="valor"]'); await p.click('[data-resp="valor"]', { force: true }).catch(() => {});
    await esperarTela(p, 'p3'); await p.waitForTimeout(500);
    confere((await telaAtual(p)) === 'p3', 'toque duplo não pula pergunta');
    await p.goto(BASE + '/?oferta=xyz', { waitUntil: 'networkidle' });
    confere((await p.evaluate(() => window.__q4.oferta)) === 'material', 'oferta estranha vira material');
    await c.close();
    const { c: c2 } = await novoContexto(b);
    const p2 = await c2.newPage();
    await p2.goto(BASE + '/', { waitUntil: 'networkidle' });
    confere((await p2.evaluate(() => window.__q4.oferta)) === 'material', 'sem parâmetro abre o caminho material');
    await c2.close();
  }

  // 6. Servidor fora do ar: o resultado aparece pelos dados do aparelho e o pagamento ainda abre
  console.log('6. Servidor fora do ar');
  {
    const { c, hubla } = await novoContexto(b);
    const p = await c.newPage();
    await p.goto(BASE + '/?oferta=material', { waitUntil: 'networkidle' });
    const s = await p.evaluate(() => window.__q4.sessao());
    simulacao.foraDoAr = true;
    await responder(p, escolhasPadrao('B', { p2: 'apaga', p5: ['p5-2'] }));
    await contato(p, null);
    await p.waitForURL(/meu-resultado/, { timeout: 8000 });
    await p.waitForSelector('#r4-titulo', { timeout: 6000 });
    confere((await p.textContent('#r4-titulo')).trim() === R.padroes.apaga.nome, 'resultado pelos dados do aparelho');
    confere(await p.evaluate(k => !!localStorage.getItem(k), 'q4-pendente-' + s), 'conclusão pendente guardada');
    simulacao.foraDoAr = false;
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(500);
    confere(banco.quiz[s] && banco.quiz[s].concluido, 'resultado reenviou a conclusão pendente');
    confere(!(await p.evaluate(k => localStorage.getItem(k), 'q4-pendente-' + s)), 'pendência apagada depois do reenvio');
    await p.click('#r4-oferta [data-comprar]');
    await p.waitForURL(/pay\.hubla/, { timeout: 6000 });
    confere(new URL(hubla[0]).searchParams.get('sck') === s, 'checkout com sck depois do reenvio');
    await c.close();
  }

  // 7. Link do resultado aberto em outro aparelho (só servidor) e link sem resultado
  console.log('7. Resultado aberto em outro aparelho');
  {
    const s = Object.keys(banco.quiz).find(k => banco.quiz[k].nome === 'Ana');
    const { c } = await novoContexto(b);
    const p = await c.newPage();
    await p.goto(BASE + '/meu-resultado/?s=' + s + '&oferta=material', { waitUntil: 'networkidle' });
    await p.waitForSelector('#r4-titulo', { timeout: 6000 });
    confere((await p.textContent('.r4-sobre')).indexOf('Ana,') === 0, 'outro aparelho: resultado vem do servidor, com o nome');
    await p.goto(BASE + '/meu-resultado/?s=abcdef0123456789abcdef01', { waitUntil: 'networkidle' });
    await p.waitForSelector('#erro-pagina:not(.oculto)', { timeout: 12000 });
    confere(true, 'sem resultado: mensagem e botão para refazer');
    await p.screenshot({ path: path.join(SHOTS, 'v4-resultado-nao-achei.png') });
    await c.close();
  }

  // 8. Prévia: 8 resultados x 2 finais
  console.log('8. Prévia /previa-v4/');
  {
    const { c, fb } = await novoContexto(b);
    const p = await c.newPage();
    const PAD = { 1: 'apaga', 2: 'peso', 3: 'confianca', 4: 'valor' };
    for (const t of ['A', 'B']) for (const d of [1, 2, 3, 4]) for (const o of ['material', 'encontro']) {
      await p.goto(BASE + '/previa-v4/?k=' + t + d + '&oferta=' + o + '&limpo=1&agora=2027-01-06T09:00', { waitUntil: 'networkidle' });
      const h1 = (await p.textContent('#r4-titulo')).trim();
      confere(h1 === R.padroes[PAD[d]].nome, 'prévia ' + t + d + ' ' + o + ': ' + h1);
      confere(await p.$(o === 'material' ? '#r4-oferta' : '#r4-encontro') !== null, 'prévia ' + t + d + ' ' + o + ': final certo');
      confere((await p.textContent('.r4-convite, .r4-oferta p')).length > 10, 'prévia ' + t + d + ' ' + o + ': texto do final');
      await semTravessao(p, 'prévia ' + t + d + ' ' + o);
      await fotosOk(p, 'prévia ' + t + d + ' ' + o);
      if (t + d === 'A4' || t + d === 'B1') await p.screenshot({ path: path.join(SHOTS, 'v4-previa-' + t + d + '-' + o + '.png'), fullPage: true });
    }
    confere(fb.length === 0, 'prévia não carrega o pixel');
    // "O que você me contou" com 1, 2, 3 itens na p5
    for (const [tot, n] of [[1, 'o sono'], [2, 'o sono'], [8, 'o sono e a concentração no trabalho'], [12, 'o sono, a concentração no trabalho e a vontade de sair e ver gente']]) {
      await p.goto(BASE + '/previa-v4/?k=A1&total=' + tot, { waitUntil: 'networkidle' });
      const l = await p.$$eval('.r4-contou li', x => x.map(i => i.textContent));
      confere(l.some(x => x === 'Isso já tirou de você ' + n + '.'), 'p5 com total ' + tot + ': ' + l.join(' | '));
      const faixa = await p.textContent('.r4-nivel strong');
      confere(faixa === R.intensidade.find(f => tot <= f.ate).rotulo, 'faixa do total ' + tot + ': ' + faixa);
    }
    await c.close();
  }

  // 9. Páginas antigas continuam abrindo
  console.log('9. Páginas antigas');
  {
    const { c } = await novoContexto(b);
    const p = await c.newPage();
    await p.goto(BASE + '/anterior/?publico=f', { waitUntil: 'networkidle' });
    await p.waitForSelector('.tela', { timeout: 5000 });
    confere(await p.$('[data-resp], [data-comecar]') !== null, '/anterior/ abre o quiz antigo');
    await fotosOk(p, '/anterior/');
    await p.goto(BASE + '/resultado/?s=abc123def456&v=3&trilha=a&r=migalhas', { waitUntil: 'networkidle' });
    await p.waitForTimeout(3500);
    confere(await p.$('#r17-titulo, .r17 h1, #conteudo:not(.oculto)') !== null, '/resultado/ antigo continua abrindo');
    await c.close();
  }

  // 10. Conferências de arquivos
  console.log('10. Arquivos');
  {
    const arq = ['quiz4-conteudo.js', 'resultado4-conteudo.js', 'quiz4.js', 'resultado4.js', 'encontro.js', 'index.html', 'meu-resultado/index.html', 'previa-v4/index.html', 'visual14.js', 'completo/app.js'];
    arq.forEach(a => confere(!TRAVESSAO.test(fs.readFileSync(path.join(RAIZ, a), 'utf8')), 'sem travessão em ' + a));
    const pega = (txt, nome) => { const m = txt.match(new RegExp('(?:var|const)\\s+' + nome + '\\s*=\\s*([^;]+);')); return m ? m[1].replace(/\s+/g, '').replace(/\/\/.*$/, '') : null; };
    const r17 = fs.readFileSync(path.join(RAIZ, 'resultado17.js'), 'utf8'), enc = fs.readFileSync(path.join(RAIZ, 'encontro.js'), 'utf8');
    const aula = fs.existsSync(path.join(WIX, 'aula.js')) ? fs.readFileSync(path.join(WIX, 'aula.js'), 'utf8') : null;
    ['AGENDA', 'PAUSAS', 'INICIO'].forEach(n => {
      confere(pega(r17, n) && pega(r17, n) === pega(enc, n), n + ' igual em resultado17.js e encontro.js');
      if (aula) confere(pega(aula, n) === pega(enc, n), n + ' igual em encontro.js e aula.js do Wix');
    });
    const cfg = fs.readFileSync(path.join(RAIZ, 'config.js'), 'utf8');
    confere(cfg.indexOf("hublaTeste: 'https://pay.hubla.com.br/S69ptmLjFHCNhdU6Gf5o'") >= 0, 'checkout do material no config.js');
    confere(R.produto.parcela === 'R$ 48,14' && cfg.indexOf("aVistaTeste: 'R$48,14'") >= 0 && cfg.indexOf("precoUpgrade: 'R$ 95,38'") >= 0 && cfg.indexOf("precoSessao: 'R$ 197,00'") >= 0, 'preço do texto igual ao config.js');
    // ids das respostas: únicos por pergunta, p2 = padrões, p9 = porQueNaoResolveu
    ['A', 'B'].forEach(t => {
      ORDEM.filter(x => x[0] === 'p').forEach(id => { const ids = pergunta(id, t).respostas.map(r => r.id); confere(new Set(ids).size === ids.length && ids.length === 4, id + ' ' + t + ': 4 ids únicos'); });
      confere(pergunta('p2', t).respostas.map(r => r.id).sort().join() === 'apaga,confianca,peso,valor', 'p2 ' + t + ': ids dos padrões');
    });
    confere(Object.keys(R.porQueNaoResolveu).sort().join() === pergunta('p9', 'A').respostas.map(r => r.id).sort().join(), 'p9: um texto por resposta');
    // frases de compromisso: uma por resposta da p12, sem pôr na boca dela o que ela não disse
    const p12 = Q.perguntas.filter(x => x.id === 'p12')[0].respostas.map(r => r.id).sort().join();
    ['compromisso', 'compromissoEncontro'].forEach(k => {
      confere(Object.keys(R.resultado[k]).sort().join() === p12, k + ': uma frase por resposta da p12');
      confere(!/não aguenta|só olhando/.test(JSON.stringify(R.resultado[k])), k + ': sem "não aguenta mais" nem "só olhando" (ela não respondeu isso)');
    });
    // decisões de 29/12: nome novo do encontro, sem âncora de sessão no resultado, sem desconto de sessão no fim do segundo teste
    ['resultado4-conteudo.js', 'resultado17.js', 'encontro.js', 'visual14.js', 'completo/app.js', 'pos2.js'].forEach(a => confere(!/cura pro amor|A cura/.test(fs.readFileSync(path.join(RAIZ, a), 'utf8')), 'sem "A cura pro amor" em ' + a));
    confere(R.encontro.titulo === 'Quando o amor dói: o que fazer agora', 'encontro com o nome novo');
    confere(!/195|Minha Virada|sessão individual/i.test(JSON.stringify(R.oferta)), 'oferta do material sem âncora nem menção à sessão');
    confere(!/hublaUpgrade|desconto/i.test(fs.readFileSync(path.join(RAIZ, 'completo/app.js'), 'utf8')), 'fim do segundo teste sem oferta de sessão com desconto');
    const fotos = []; JSON.stringify(Q.imagens).replace(/"([a-z0-9-]+)"/g, (_, n) => { if (/^(v2|capa|[ab][0-9]-)/.test(n)) fotos.push(n); });
    fotos.concat(['r14-airon', 'r16-f-capa-amor', 'r15-f-exercicio']).forEach(n => confere(fs.existsSync(path.join(RAIZ, 'img', n + '.webp')), 'foto existe: ' + n));
  }

  confere(fotosQuebradas.size === 0, 'fotos que não abriram: ' + Array.from(fotosQuebradas).join(', '));
  confere(errosJs.length === 0, 'erros de JavaScript: ' + errosJs.join(' | '));
  await b.close(); servidor.close();
  console.log('\n' + oks + ' conferências certas, ' + falhas + ' falhas. Fotos em ' + SHOTS);
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
