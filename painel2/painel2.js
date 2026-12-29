'use strict';
// Painel 2 (quiz de janeiro). Login pelo painelAdmin (mesma senha do painel antigo),
// números pelo endpoint painel2. Token só na memória. Só leitura.
(() => {
const BASE = 'https://www.metodointimidade.com.br/_functions/';
const API_LOGIN = BASE + 'painelAdmin';
const API = BASE + 'painel2';
const LANCAMENTO = '2027-01-06';
const $ = (id) => document.getElementById(id);

let token = '', periodo = 'hoje', seq = 0, abortar = null;

// ---------- formatação ----------
const N = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const M = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const P = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 });
const SEM = 'sem dado';
const ehNum = (v) => typeof v === 'number' && Number.isFinite(v);
const n = (v) => (ehNum(v) ? N.format(v) : SEM);
const dinheiro = (v) => (ehNum(v) ? M.format(v) : SEM);
const pct = (a, b) => (ehNum(a) && ehNum(b) && b > 0 ? P.format(a / b) : '');
const plural = (v, um, varios) => n(v) + ' ' + (v === 1 ? um : varios);
const dataBr = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : String(iso || ''));

function el(tag, cls, texto) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texto !== undefined && texto !== null) e.textContent = String(texto);
  return e;
}
function painel(titulo, desc) {
  const p = el('section', 'panel');
  p.append(el('h2', '', titulo));
  if (desc) p.append(el('p', 'desc', desc));
  return p;
}
function aviso(texto, erro = false) { $('notice').textContent = texto; $('notice').classList.toggle('error', erro); }

// Dia de hoje em Brasília (AAAA-MM-DD), com deslocamento em dias
function dia(desloca = 0) {
  const partes = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const pega = (k) => partes.find((x) => x.type === k).value;
  return new Date(Date.UTC(+pega('year'), +pega('month') - 1, +pega('day') + desloca)).toISOString().slice(0, 10);
}

function filtrosDoPeriodo() {
  const hoje = dia();
  if (periodo === 'hoje') return { de: hoje, ate: hoje, nome: 'Hoje' };
  if (periodo === '7') return { de: dia(-6), ate: hoje, nome: 'Últimos 7 dias' };
  if (periodo === 'lancamento') return { de: LANCAMENTO, ate: hoje < LANCAMENTO ? LANCAMENTO : hoje, nome: 'Desde 06/01' };
  const de = $('de').value, ate = $('ate').value;
  return { de, ate, nome: 'De ' + dataBr(de) + ' até ' + dataBr(ate) };
}

// ---------- servidor ----------
async function entrar(segredo) {
  let res;
  try {
    res = await fetch(API_LOGIN, { method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action: 'login', segredo }) });
  } catch (e) { throw new Error('Não foi possível falar com o Wix. Confira a internet.'); }
  if (res.status === 429) throw new Error('Muitas tentativas. Espere 15 minutos.');
  if (res.status === 401) throw new Error('Senha incorreta.');
  if (res.status === 403) throw new Error('Painel desligado no Wix.');
  let d;
  try { d = await res.json(); } catch (e) { throw new Error('Resposta estranha do servidor.'); }
  if (!d || d.ok !== true || !d.data || typeof d.data.token !== 'string') throw new Error('Resposta estranha do servidor.');
  return d.data.token;
}

async function resumo(filters, signal) {
  let res;
  try {
    res = await fetch(API, { method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action: 'resumo', token, filters: { de: filters.de, ate: filters.ate } }), signal });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new Error('Não foi possível falar com o Wix. Confira a internet.');
  }
  if (res.status === 401 || res.status === 403) { const e = new Error('Seu acesso expirou. Entre de novo.'); e.auth = true; throw e; }
  if (res.status === 422) throw new Error('Confira as datas do período.');
  if (!res.ok) throw new Error('O servidor não conseguiu montar os números agora (erro ' + res.status + '). Tente de novo em alguns minutos.');
  let d;
  try { d = await res.json(); } catch (e) { throw new Error('Resposta estranha do servidor.'); }
  if (!d || d.ok !== true || !d.data || !d.data.colunas) throw new Error('Resposta estranha do servidor.');
  return d.data;
}

// ---------- tela ----------
function marcarChips() {
  document.querySelectorAll('[data-periodo]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.periodo === periodo)));
  $('customForm').hidden = periodo !== 'custom';
}

function frase(dados, nome) {
  if (!dados) return nome + ': sem dado.';
  const t = dados.colunas.todas || {};
  if (!t.abriu) return nome + ': ninguém abriu o quiz ainda.';
  const partes = [plural(t.pagouMaterial, 'compra', 'compras'), plural(t.inscrita, 'inscrição', 'inscrições')];
  let custo;
  if (!dados.gastos) custo = 'custo por compra: ' + SEM;
  else if (!t.pagouMaterial) custo = 'custo por compra: ainda sem compra';
  else custo = 'custo por compra ' + dinheiro(dados.custoPorCompra);
  return nome + ': ' + partes.join(', ') + ', ' + custo + '.';
}

// Funil do quiz: abriu até viu o resultado
const CADEIA = [
  ['abriu', 'Abriram o quiz'], ['p1', 'Responderam a 1ª pergunta'], ['p2', 'Pergunta 2'], ['p3', 'Pergunta 3'], ['p4', 'Pergunta 4'], ['p5', 'Pergunta 5'],
  ['i1', 'Passaram o reforço 1'], ['p6', 'Pergunta 6'], ['p7', 'Pergunta 7'], ['i2', 'Passaram o reforço 2'],
  ['p8', 'Pergunta 8'], ['p9', 'Pergunta 9'], ['p10', 'Pergunta 10'], ['p11', 'Pergunta 11'], ['p12', 'Pergunta 12'],
  ['terminou', 'Terminaram o quiz'], ['deixouContato', 'Deixaram nome e WhatsApp'], ['viuResultado', 'Viram o resultado']
];

function funilQuiz(c) {
  const box = painel('Funil do quiz', 'Quantas pessoas chegaram em cada passo. Material e encontro juntos.');
  const base = c.abriu;
  if (!ehNum(base) || base === 0) { box.append(el('div', 'empty', 'Ninguém abriu o quiz neste período.')); return box; }
  // Onde mais gente desiste: maior perda de pessoas entre um passo e o seguinte.
  // "Deixou contato" fica de fora da conta: ela pode pular e mesmo assim ver o resultado.
  const linhas = CADEIA.map(([k, nome]) => ({ k, nome, v: c[k] }));
  let anterior = null, pior = null;
  linhas.forEach((l) => {
    if (l.k === 'deixouContato') return;
    if (anterior && ehNum(anterior.v) && ehNum(l.v)) {
      l.perda = Math.max(0, anterior.v - l.v);
      l.de = anterior;
      if (l.perda > 0 && (!pior || l.perda > pior.perda)) pior = l;
    }
    anterior = l;
  });
  if (pior) {
    const d = el('p', 'destaque');
    d.append(el('strong', '', 'Onde mais gente desiste: '), document.createTextNode('entre "' + pior.de.nome + '" e "' + pior.nome + '". Saíram ' + plural(pior.perda, 'pessoa', 'pessoas') + ' (' + pct(pior.perda, pior.de.v) + ' de quem estava ali).'));
    box.append(d);
  }
  const lista = el('ol', 'funil');
  linhas.forEach((l) => {
    const li = el('li', 'funil-linha' + (l === pior ? ' pior' : '') + (l.k === 'deixouContato' ? ' sub' : ''));
    const barra = el('div', 'trilho'), cheio = el('div', 'cheio');
    cheio.style.width = (ehNum(l.v) ? Math.max(0.5, Math.min(100, (l.v / base) * 100)) : 0) + '%';
    barra.append(cheio);
    const valor = el('span', 'valor', n(l.v));
    const p = pct(l.v, base);
    if (p) valor.append(el('small', '', ' ' + p));
    li.append(el('span', 'nome', l.nome), barra, valor);
    if (l === pior) li.append(el('span', 'selo', 'maior desistência: menos ' + n(l.perda)));
    else if (l.perda) li.append(el('span', 'perda', 'menos ' + n(l.perda)));
    lista.append(li);
  });
  box.append(lista);
  if (ehNum(c.pulouContato)) box.append(el('p', 'muted small', 'Pularam o contato e foram direto ao resultado: ' + n(c.pulouContato) + '.'));
  return box;
}

// Uma linha da coluna: rótulo, valor e, se fizer sentido, a % do passo anterior
function linhaCol(lista, rotulo, valor, dica) {
  const li = el('li');
  li.append(el('span', 'rot', rotulo), el('strong', valor === SEM ? 'sem' : '', valor));
  if (dica) li.append(el('small', 'dica', dica));
  lista.append(li);
}

function coluna(titulo, desc, linhas) {
  const box = painel(titulo, desc);
  box.classList.add('coluna');
  const ul = el('ul', 'col-lista');
  linhas.forEach((l) => linhaCol(ul, ...l));
  box.append(ul);
  return box;
}

function passo(c, k, prev, nomePrev) {
  const p = prev ? pct(c[k], c[prev]) : '';
  return p ? p + ' de ' + nomePrev : '';
}

function colunaMaterial(d) {
  const c = d.colunas.material || {};
  const g = d.gastos;
  const custo = !g ? SEM : (!c.pagouMaterial ? 'ainda sem compra' : dinheiro(d.custoPorCompra));
  return coluna('MATERIAL', 'Quem veio pelo anúncio do O Amor que Eu Mereço.', [
    ['Entraram no quiz', n(c.abriu)],
    ['Viram a oferta', n(c.viuOferta), passo(c, 'viuOferta', 'abriu', 'quem entrou')],
    ['Clicaram em comprar', n(c.acao), passo(c, 'acao', 'viuOferta', 'quem viu a oferta')],
    ['Compraram', n(c.pagouMaterial), passo(c, 'pagouMaterial', 'acao', 'quem clicou')],
    ['Viram a oferta da sessão', n(c.viuUpsell)],
    ['Aceitaram a sessão (upsell)', n(c.upsell), passo(c, 'upsell', 'pagouMaterial', 'quem comprou')],
    ['Agendaram a sessão', n(c.agendou), c.agendou === null ? 'a agenda do Wix não respondeu' : ''],
    ['Fizeram o segundo teste', n(c.segundoTeste)],
    ['Estornos', n(c.estornos)],
    ['Valor recebido', dinheiro(c.receita), 'sem os juros do parcelamento'],
    ['Gasto na Meta', g ? dinheiro(g.material) : SEM, g ? 'campanhas com [MATERIAL] no nome' : 'a Meta não respondeu'],
    ['Custo por compra', custo]
  ]);
}

function colunaEncontro(d) {
  const c = d.colunas.encontro || {};
  const g = d.gastos;
  const custo = !g ? SEM : (!c.inscrita ? 'ainda sem inscrição' : dinheiro(d.custoPorInscricao));
  const box = coluna('ENCONTRO', 'Quem veio pelo anúncio do encontro ao vivo "A cura pro amor".', [
    ['Entraram no quiz', n(c.abriu)],
    ['Viram o cartão do encontro', n(c.viuOferta), passo(c, 'viuOferta', 'abriu', 'quem entrou')],
    ['Abriram a agenda', n(c.acao), passo(c, 'acao', 'viuOferta', 'quem viu o cartão')],
    ['Se inscreveram', n(c.inscrita), passo(c, 'inscrita', 'acao', 'quem abriu a agenda')],
    ['Compraram a sessão avulsa', n(c.sessaoAvulsa)],
    ['Compraram a mentoria', ehNum(d.mentoria) ? n(d.mentoria) : SEM, ehNum(d.mentoria) ? '' : 'venda da mentoria ainda não ligada ao painel'],
    ['Valor recebido', dinheiro(c.receita)],
    ['Gasto na Meta', g ? dinheiro(g.encontro) : SEM, g ? 'campanhas com [ENCONTRO] no nome' : 'a Meta não respondeu'],
    ['Custo por inscrição', custo]
  ]);
  // Inscritas por encontro (dia e horário), quando o servidor mandar
  box.append(el('h3', 'sub-titulo', 'Inscritas por encontro'));
  const por = Array.isArray(d.porEncontro) ? d.porEncontro : null;
  if (!por) box.append(el('p', 'muted small', SEM + ': o servidor ainda não manda essa conta.'));
  else if (!por.length) box.append(el('p', 'muted small', 'Nenhuma inscrição neste período.'));
  else box.append(tabela([['Encontro', (r) => r.nome || r.encontro || dataBr(r.dia)], ['Inscritas', (r) => n(r.inscritas), true]], por));
  return box;
}

function tabela(cols, linhas) {
  const wrap = el('div', 'table-wrap'), t = el('table'), th = el('thead'), tr = el('tr');
  cols.forEach(([nome, , num]) => { const c = el('th', num ? 'num' : '', nome); c.scope = 'col'; tr.append(c); });
  th.append(tr); t.append(th);
  const tb = el('tbody');
  linhas.forEach((l) => { const r = el('tr'); cols.forEach(([, f, num]) => r.append(el('td', num ? 'num' : '', f(l)))); tb.append(r); });
  t.append(tb); wrap.append(t);
  return wrap;
}

function painelGastos(d) {
  const box = painel('Gasto na Meta', 'Quanto foi investido em anúncios no período.');
  const g = d.gastos;
  if (!g) { box.append(el('div', 'empty', SEM + ': a Meta não respondeu agora. Nenhum número foi inventado.')); return box; }
  const camp = Array.isArray(d.gastosPorCampanha) ? d.gastosPorCampanha : null;
  if (camp && camp.length) {
    box.append(tabela([['Campanha', (r) => r.campanha || '(sem nome)'], ['Gasto', (r) => dinheiro(r.gasto), true]], camp));
  } else {
    box.append(tabela([['Grupo', (r) => r[0]], ['Gasto', (r) => dinheiro(r[1]), true]], [
      ['Campanhas [MATERIAL]', g.material], ['Campanhas [ENCONTRO]', g.encontro], ['Outras campanhas', g.outros], ['Total', g.total]
    ]));
    if (!camp) box.append(el('p', 'muted small', 'O gasto de cada campanha separada ainda não vem do servidor. Aqui aparece somado pela marca no nome.'));
  }
  if (ehNum(g.outros) && g.outros > 0) box.append(el('p', 'alerta small', 'Tem gasto em campanha sem [MATERIAL] ou [ENCONTRO] no nome. Esse valor não entra no custo por compra nem no custo por inscrição.'));
  return box;
}

function painelDias(d) {
  const box = painel('Dia a dia', 'Pessoas que entraram no quiz em cada dia.');
  const dias = Array.isArray(d.porDia) ? d.porDia : [];
  if (!dias.length) { box.append(el('div', 'empty', 'Sem visitas neste período.')); return box; }
  box.append(tabela([
    ['Dia', (r) => dataBr(r.chave)], ['Abriram', (r) => n(r.abriu), true], ['Terminaram', (r) => n(r.terminou), true],
    ['Compras', (r) => n(r.compras), true], ['Inscrições', (r) => n(r.inscricoes), true], ['Valor', (r) => dinheiro(r.receita), true]
  ], dias));
  return box;
}

function desenhar(d) {
  const v = $('view');
  v.replaceChildren();
  const cols = el('div', 'cols');
  cols.append(colunaMaterial(d), colunaEncontro(d));
  v.append(funilQuiz(d.colunas.todas || {}), cols, painelGastos(d), painelDias(d));
  const avisos = [];
  if (d.fontes && d.fontes.meta === false) avisos.push('A Meta não respondeu: gasto e custo aparecem como "sem dado".');
  if (d.fontes && d.fontes.agenda === false) avisos.push('A agenda do Wix não respondeu: "agendaram" aparece como "sem dado".');
  if (d.cortado) avisos.push('Período muito grande: alguns registros ficaram de fora. Escolha um período menor.');
  if (d.aviso) avisos.push(d.aviso);
  if (avisos.length) {
    const ul = el('ul', 'avisos');
    avisos.forEach((a) => ul.append(el('li', '', a)));
    v.prepend(ul);
  }
}

async function carregar() {
  const f = filtrosDoPeriodo();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.de) || !/^\d{4}-\d{2}-\d{2}$/.test(f.ate) || f.de > f.ate) { aviso('Escolha a data de início e a data de fim (início antes do fim).', true); return; }
  const id = ++seq;
  if (abortar) abortar.abort();
  abortar = new AbortController();
  $('periodoTexto').textContent = f.nome + (f.de === f.ate ? ' (' + dataBr(f.de) + ')' : ' (' + dataBr(f.de) + ' a ' + dataBr(f.ate) + ')');
  if (periodo === 'lancamento' && dia() < LANCAMENTO) $('periodoTexto').textContent += '. O funil novo começa em 06/01/2027.';
  aviso('Carregando...');
  const hoje = dia();
  const ehHoje = f.de === hoje && f.ate === hoje;
  try {
    const [dados, dadosHoje] = await Promise.all([
      resumo(f, abortar.signal),
      ehHoje ? Promise.resolve(null) : resumo({ de: hoje, ate: hoje }, abortar.signal).catch((e) => { if (e.auth) throw e; return null; })
    ]);
    if (id !== seq) return;
    $('resumoDia').textContent = frase(ehHoje ? dados : dadosHoje, 'Hoje');
    desenhar(dados);
    aviso('Atualizado às ' + new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', timeStyle: 'short' }).format(new Date()) + '.');
  } catch (e) {
    if (id !== seq || e.name === 'AbortError') return;
    if (e.auth) { sair(e.message); return; }
    aviso(e.message, true);
  }
}

function sair(msg = '') {
  ++seq;
  if (abortar) abortar.abort();
  token = '';
  $('view').replaceChildren();
  $('resumoDia').textContent = '';
  $('workspace').hidden = true;
  $('login').hidden = false;
  $('logout').hidden = true;
  $('connection').textContent = 'Desconectado';
  $('senha').value = '';
  $('loginError').textContent = msg;
}

$('loginForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const botao = ev.submitter || $('loginForm').querySelector('button');
  botao.disabled = true;
  $('loginError').textContent = '';
  try {
    token = await entrar($('senha').value);
    $('senha').value = '';
    $('login').hidden = true;
    $('workspace').hidden = false;
    $('logout').hidden = false;
    $('connection').textContent = 'Conectado';
    marcarChips();
    carregar();
  } catch (e) {
    $('loginError').textContent = e.message;
  } finally { botao.disabled = false; }
});
$('logout').addEventListener('click', () => sair());
document.querySelectorAll('[data-periodo]').forEach((b) => b.addEventListener('click', () => {
  periodo = b.dataset.periodo;
  marcarChips();
  if (periodo === 'custom') {
    if (!$('de').value) $('de').value = dia() < LANCAMENTO ? dia(-6) : LANCAMENTO;
    if (!$('ate').value) $('ate').value = dia();
    $('de').focus();
    return;
  }
  carregar();
}));
$('customForm').addEventListener('submit', (ev) => { ev.preventDefault(); carregar(); });
})();
