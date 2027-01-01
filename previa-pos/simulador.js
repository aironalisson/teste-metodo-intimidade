/* Prévia das páginas depois da compra (sem servidor, sem pixel, sem pagamento).
   Carregado ANTES de tudo no <head> das páginas em /previa-pos/.
   - Troca o fetch e o sendBeacon: nada vai para www.metodointimidade.com.br/_functions, nem para a Meta.
   - Desliga o pixel (window.fbq vazio: o comum.js não carrega o script da Meta).
   - Cliques que iriam para a Hubla, agenda, WhatsApp ou download mostram um aviso em vez de sair da página.
   Parâmetros: ?nome=Ana (vazio = sem nome) ?cartao=1 ?semlink=1 ?sessao=1 ?etapa=inicio|meio|ultima|final
               ?frase=1..20 ?padrao=salvador|controlador|agradador|rebelde|vitima ?variante=f|m ?limpo=1 */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var PAGINA = (location.pathname.match(/\/previa-pos\/([^/]+)\//) || [])[1] || '';
  var NOME = q.has('nome') ? q.get('nome') : 'Ana';
  var SESSAO = q.get('sessao') === '1';
  var CARTAO = q.get('cartao') === '1';
  var ETAPA = /^(inicio|meio|ultima|final)$/.test(q.get('etapa') || '') ? q.get('etapa') : 'inicio';
  var PADRAO = /^(salvador|controlador|agradador|rebelde|vitima)$/.test(q.get('padrao') || '') ? q.get('padrao') : 'agradador';
  var VARIANTE = q.get('variante') === 'm' ? 'm' : 'f';
  var ACESSO = 'a0a0a0a0e0e0'; // só letras a-f e números (o app.js limpa o resto)
  var eventos = 0;

  function log(o, d) { eventos++; try { console.info('[prévia] bloqueado:', o, d || ''); } catch (e) { /* nada */ } }

  // ---------- pixel da Meta desligado ----------
  var fbq = function () { log('pixel', [].slice.call(arguments)[1]); };
  fbq.queue = []; fbq.loaded = true; fbq.push = fbq; fbq.callMethod = null;
  window.fbq = fbq; window._fbq = fbq;

  // ---------- parâmetros que a página real espera ----------
  if (PAGINA === 'sessao' || PAGINA === 'obrigado') {
    if (!q.get('p')) { q.set('p', 'previa'); history.replaceState(null, '', location.pathname + '?' + q.toString()); }
    try { localStorage.removeItem('funilb-quis-sessao'); } catch (e) { /* nada */ }
  }
  if (PAGINA === 'completo') {
    if (q.get('a') !== ACESSO) { q.set('a', ACESSO); history.replaceState(null, '', location.pathname + '?' + q.toString()); }
    // progresso salvo no aparelho: é o que faz a página abrir no começo, no meio ou na última pergunta
    var chave = 'completo-v2-' + ACESSO;
    try {
      if (ETAPA === 'meio' || ETAPA === 'ultima') {
        var n = ETAPA === 'ultima' ? 20 : Math.max(1, Math.min(20, parseInt(q.get('frase') || '10', 10) || 10)) - 1;
        var r = []; for (var i = 0; i < 20; i++) r.push(i < n ? [2, 1, 3, 0][i % 4] : null);
        localStorage.setItem(chave, JSON.stringify({ r: r, f: '' }));
      } else localStorage.removeItem(chave);
    } catch (e) { /* nada */ }
  }

  function linkPrevia(caminho, extra) {
    var u = new URLSearchParams(extra || {});
    if (NOME !== 'Ana') u.set('nome', NOME);
    if (q.get('limpo')) u.set('limpo', '1');
    var s = u.toString();
    return '/previa-pos/' + caminho + '/' + (s ? '?' + s : '');
  }

  // ---------- respostas simuladas do servidor ----------
  function responder(caminho, metodo, corpo) {
    if (caminho === 'pedido' || caminho === 'pedidoSessao') {
      if (caminho === 'pedidoSessao') return { ok: true, p: 'previa' };
      if (PAGINA === 'obrigado') return { ok: true, status: 'pago', produto: 'sessao197', temSessao: true, forma: 'pix', nome: NOME, s: '', linkTeste: linkPrevia('completo', { etapa: 'inicio', sessao: '1' }) };
      return { ok: true, status: 'pago', produto: 'teste47', temSessao: false, forma: CARTAO ? 'credit_card' : 'pix', nome: NOME, s: '',
        linkTeste: q.get('semlink') === '1' ? '' : linkPrevia('completo', { etapa: 'inicio' }) };
    }
    if (caminho === 'completo') {
      var base = { ok: true, nome: NOME, variante: VARIANTE, temSessao: SESSAO, agenda: SESSAO ? 'previa' : '', sck: '', feito: false };
      if (metodo === 'GET') {
        if (ETAPA === 'final') { base.feito = true; base.resultado = { padrao: PADRAO, nivel: 2 }; }
        return base;
      }
      var res = { padrao: PADRAO, nivel: 2 };
      try { var d = JSON.parse(corpo || '{}'); var c = window.CALCULO.calcular(d.respostas, d.final); res = { padrao: c.padrao, nivel: c.nivel }; } catch (e) { /* usa o padrão escolhido */ }
      base.feito = true; base.resultado = res;
      return base;
    }
    if (caminho === 'downloadPlano') return { ok: true, temSessao: SESSAO, url: 'https://previa.invalid/plano.pdf' };
    return { ok: true, previa: true }; // eventos, medição, funil: fingimos que gravou
  }

  var fetchReal = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (entrada, op) {
    var url = new URL(typeof entrada === 'string' ? entrada : entrada.url, location.href);
    op = op || {};
    if (url.origin === location.origin && fetchReal) return fetchReal(entrada, op);
    if (/\/_functions\//.test(url.pathname)) {
      var caminho = url.pathname.split('/_functions/')[1] || '';
      var metodo = (op.method || 'GET').toUpperCase();
      log('servidor ' + metodo + ' ' + caminho, op.body);
      var obj = responder(caminho, metodo, op.body);
      return new Promise(function (ok) { setTimeout(function () { ok(new Response(JSON.stringify(obj), { status: 200, headers: { 'Content-Type': 'application/json' } })); }, 250); });
    }
    log('rede ' + url.host);
    return Promise.reject(new TypeError('Prévia: rede bloqueada'));
  };
  try { navigator.sendBeacon = function (u, d) { log('beacon ' + u); return true; }; } catch (e) { /* nada */ }
  window.open = function (u) { log('janela ' + u); return null; };

  // ---------- aviso no lugar de sair da página ----------
  function aviso(texto, proximo, rotulo) {
    var v = document.getElementById('pv-aviso'); if (v) v.remove();
    v = document.createElement('div'); v.id = 'pv-aviso'; v.setAttribute('role', 'dialog');
    v.innerHTML = '<div class="pv-caixa"><b>PRÉVIA</b><p></p>' + (proximo ? '<a class="pv-prox"></a>' : '') + '<button type="button">Fechar</button></div>';
    v.querySelector('p').textContent = texto;
    if (proximo) { var a = v.querySelector('.pv-prox'); a.href = proximo; a.textContent = rotulo || 'Ver a próxima página'; }
    v.querySelector('button').onclick = function () { v.remove(); };
    v.addEventListener('click', function (e) { if (e.target === v) v.remove(); });
    document.body.appendChild(v);
  }
  function destino(href) {
    if (/hubla|hub\.la/.test(href)) return 'o pagamento da Hubla';
    if (/wa\.me|whatsapp/.test(href)) return 'o WhatsApp';
    if (/agendar/.test(href)) return 'a agenda para escolher o dia e o horário da sessão';
    if (/\.pdf|previa\.invalid/.test(href)) return 'o arquivo para baixar';
    return href;
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var para = function () { e.preventDefault(); e.stopImmediatePropagation(); };
    var up = t.closest('[data-action="upgrade"],[data-action="upgradeVista"]');
    if (up) {
      para();
      var vista = up.getAttribute('data-action') === 'upgradeVista';
      aviso('Aqui abriria o pagamento da Hubla da sessão (' + (vista ? 'à vista' : CARTAO ? '12x no mesmo cartão, sem digitar nada' : 'página de pagamento com o desconto') + '). Nada foi cobrado. Depois de pagar, ela vai para a página da agenda.',
        linkPrevia('obrigado'), 'Ver a página da agenda');
      return;
    }
    var dl = t.closest('[data-download]');
    if (dl) {
      para();
      var qual = { plano: 'o PDF do plano O Amor que Eu Mereço', livro: 'o livro Como faço você me amar?', bonus: 'o livro de presente Os 7 Inimigos do Amor' }[dl.getAttribute('data-download')] || 'o arquivo';
      aviso('Aqui abriria ' + qual + ' (o servidor confere o acesso e libera o arquivo). Na prévia nada é baixado.');
      return;
    }
    var a = t.closest('a[href]');
    if (a) {
      var u = new URL(a.getAttribute('href'), location.href);
      if (u.origin === location.origin && /^\/previa-(pos|v4)\//.test(u.pathname)) return; // navegar entre as prévias
      para();
      aviso('Aqui abriria ' + destino(u.href) + '. Na prévia a página não sai daqui.');
    }
  }, true);

  // ---------- etiqueta ----------
  var css = '.pv-tag{position:fixed;right:6px;top:6px;z-index:9998;max-width:230px;text-align:left;padding:4px 8px;border-radius:8px;background:#1A1714;color:#fff;font:11px/1.4 system-ui,sans-serif;opacity:.9;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}' +
    '.pv-tag b{color:#C9A84C}.pv-tag a{color:#fff;margin-right:8px;display:inline-block;padding:3px 0}.pv-tag .pv-op{display:none;margin-top:3px;cursor:auto}.pv-tag.aberta .pv-op{display:block}.pv-tag button{all:unset;text-decoration:underline;cursor:pointer;padding:3px 0}' +
    'html.pv-limpo .pv-tag{display:none}' +
    '#pv-aviso{position:fixed;inset:0;z-index:9999;background:rgba(26,23,20,.55);display:flex;align-items:center;justify-content:center;padding:20px}' +
    '#pv-aviso .pv-caixa{background:#fff;color:#1A1714;border-radius:14px;max-width:360px;padding:18px;font:15px/1.5 system-ui,sans-serif;display:flex;flex-direction:column;gap:10px;box-shadow:0 10px 30px rgba(0,0,0,.35)}' +
    '#pv-aviso b{color:#8A6514;font-size:12px;letter-spacing:.08em}#pv-aviso p{margin:0}#pv-aviso a{color:#8A6514;font-weight:700}#pv-aviso button{padding:10px;border-radius:10px;border:1px solid #E8E1D6;background:#FAF7F2;font:inherit;cursor:pointer}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  if (q.get('limpo')) document.documentElement.classList.add('pv-limpo');

  function opcoes() {
    function l(txt, mudar) { var u = new URLSearchParams(location.search); Object.keys(mudar).forEach(function (k) { if (mudar[k] === null) u.delete(k); else u.set(k, mudar[k]); }); return '<a href="?' + u.toString() + '">' + txt + '</a>'; }
    if (PAGINA === 'sessao') return l(CARTAO ? 'ver Pix/boleto' : 'ver cartão', { cartao: CARTAO ? null : '1' });
    if (PAGINA === 'completo') return l('início', { etapa: 'inicio' }) + l('meio', { etapa: 'meio' }) + l('última', { etapa: 'ultima' }) + l('final', { etapa: 'final' }) + l(SESSAO ? 'sem sessão' : 'com sessão', { sessao: SESSAO ? null : '1' });
    return '';
  }
  function etiqueta() {
    var d = document.createElement('div'); d.className = 'pv-tag'; d.id = 'pv-tag';
    d.innerHTML = '<b>PRÉVIA</b> · nada é enviado, nada é cobrado <span aria-hidden="true">▾</span><span class="pv-op"><a href="/previa-pos/">todas as páginas</a>' + opcoes() + '<button type="button">esconder etiqueta</button></span>';
    d.addEventListener('click', function (e) { if (!e.target.closest('a,button')) d.classList.toggle('aberta'); });
    d.querySelector('button').onclick = function () { d.remove(); };
    document.body.appendChild(d);
  }
  if (document.body) etiqueta(); else document.addEventListener('DOMContentLoaded', etiqueta);
  window.__previa = { eventos: function () { return eventos; } };
})();
