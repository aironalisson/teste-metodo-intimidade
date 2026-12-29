/* Quiz v4 (12 perguntas, só feminino). Método Intimidade.
   Motor das telas: nenhum texto de cliente aqui; todos os textos vêm de window.QUIZ4 (quiz4-conteudo.js).
   Envia ao Wix (endpoint quiz4): etapas (só estatística), a conclusão com as respostas e o contato opcional.
   Respostas íntimas vão só para o Wix: nunca para a Meta nem para o WhatsApp. */
(function () {
  'use strict';
  var Q = window.QUIZ4, C = window.CONFIG || {};
  var API = C.api || 'https://www.metodointimidade.com.br/_functions/';
  var IMG = 'img/';
  var NUMERO = { apaga: 1, peso: 2, confianca: 3, valor: 4 }; // padrão da pergunta 2 → cenário do pós-compra (A1..B4)
  var app = document.getElementById('app');
  if (!Q || !app) return;

  // ---------- utilidades ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function t(s) { return String(s == null ? '' : s).replace(/\{([^|{}]*)\|([^|{}]*)\}/g, function (_, f) { return f; }); } // {feminino|masculino}: sempre feminino
  function fmt(s, v) { return t(s).replace(/\{\{(\w+)\}\}/g, function (_, k) { return v && v[k] != null ? v[k] : ''; }); }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* ignora */ } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignora */ } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignora */ } }
  function cookie(nome) { var m = document.cookie.match(new RegExp('(?:^|; )' + nome + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; }
  var q = new URLSearchParams(location.search);

  // ---------- oferta: ?oferta=material|encontro (links antigos e valores estranhos = material) ----------
  var oferta = (q.get('oferta') || '').toLowerCase();
  if (oferta) { oferta = oferta === 'encontro' ? 'encontro' : 'material'; ssSet('q4_oferta', oferta); }
  else oferta = ssGet('q4_oferta') === 'encontro' ? 'encontro' : 'material';

  // ---------- sessão: 24 letras hexadecimais (o sck da Hubla só aceita hexadecimal) ----------
  function novoId() {
    var a = new Uint8Array(12);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  var sessao = ssGet('q4_sessao');
  if (!/^[a-f0-9]{24}$/.test(sessao || '') || ssGet('q4_fim') === sessao) { sessao = novoId(); ssSet('q4_sessao', sessao); }
  function trocarSessao() { sessao = novoId(); ssSet('q4_sessao', sessao); E.concluida = false; E.respConcluidas = ''; E.envio = null; }

  // UTMs e fbclid: mesma chave do quiz antigo (o linkHubla do comum.js lê daqui)
  var origem = {};
  try { origem = JSON.parse(ssGet('teste_origem') || '{}') || {}; } catch (e) { origem = {}; }
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].forEach(function (k) { if (q.get(k)) origem[k] = q.get(k).slice(0, 300); });
  ssSet('teste_origem', JSON.stringify(origem));
  function comOrigem(o) {
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].forEach(function (k) { o[k] = origem[k] || ''; });
    return o;
  }

  // ---------- envios ao servidor ----------
  function beacon(corpo) {
    var txt = JSON.stringify(corpo);
    try { if (navigator.sendBeacon && navigator.sendBeacon(API + 'quiz4', new Blob([txt], { type: 'text/plain' }))) return; } catch (e) { /* tenta pelo fetch */ }
    try { fetch(API + 'quiz4', { method: 'POST', body: txt, headers: { 'Content-Type': 'text/plain' }, keepalive: true, mode: 'cors' }).catch(function () {}); } catch (e) { /* estatística: ignora */ }
  }
  function etapa(passo) { beacon(comOrigem({ acao: 'etapa', sessao: sessao, passo: passo, oferta: oferta })); }
  function postar(corpo) {
    return fetch(API + 'quiz4', { method: 'POST', body: JSON.stringify(corpo), headers: { 'Content-Type': 'text/plain' }, mode: 'cors' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j._status = r.status; return j; }); });
  }
  // até 3 tentativas (erro de rede ou do servidor); erro de dado (400) não repete
  function postarComTentativas(corpo, n) {
    return postar(corpo).then(function (j) {
      if (j.ok || (j._status >= 400 && j._status < 500) || n <= 1) return j;
      return espera(900).then(function () { return postarComTentativas(corpo, n - 1); });
    }, function (e) {
      if (n <= 1) throw e;
      return espera(900).then(function () { return postarComTentativas(corpo, n - 1); });
    });
  }
  function espera(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function noMaximo(p, ms) { return Promise.race([p.then(function (x) { return x; }, function () { return null; }), espera(ms).then(function () { return null; })]); }

  // ---------- telas ----------
  var E = { passo: 0, alcancado: 0, trilha: '', resp: {}, fase: 'quiz', travado: false, timers: [], concluida: false, respConcluidas: '', envio: null };
  function telas() { return [Q.entrada].concat(Q.perguntas); }
  function dados(tela) { return tela.A ? Object.assign({}, tela, tela[E.trilha || 'A']) : tela; }
  function ehPergunta(x) { return !x.tipo; }
  function totalPerguntas() { return telas().filter(ehPergunta).length; }
  function numeroDa(i) { return telas().slice(0, i + 1).filter(ehPergunta).length; }
  function fotosDa(id) { var f = Q.imagens && Q.imagens[id]; if (f && typeof f === 'object' && !Array.isArray(f)) f = f[E.trilha || 'A']; return Array.isArray(f) ? f : null; }
  function src(nome) { return IMG + nome + '.webp'; }
  function precarregar(i) {
    var nx = telas()[i + 1]; if (!nx) return;
    var lista = (fotosDa(nx.id) || []).slice();
    if (nx.tipo === 'pausa' && Q.imagens.pausa) lista.push(Q.imagens.pausa);
    if (nx.tipo === 'autor') lista.push('r14-airon');
    lista.forEach(function (n) { var im = new Image(); im.src = src(n); });
  }
  function limparTimers() { E.timers.forEach(clearTimeout); E.timers = []; }

  var MARCA = '<div class="q4-marca"><svg width="30" height="19" viewBox="0 0 46 28" aria-hidden="true"><circle cx="16" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/><circle cx="30" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/></svg><span>MÉTODO INTIMIDADE</span></div>';
  var CHECK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-8.5" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var U = Q.ui || {};

  function topo(i) {
    var n = numeroDa(i), tot = totalPerguntas(), atual = telas()[i];
    var pct = Math.min(100, Math.round((n - (ehPergunta(atual) ? 1 : 0)) / tot * 100 + 4));
    return '<div class="q4-topo"><div class="q4-topo-linha"><button type="button" class="q4-voltar" data-voltar>' + SETA + esc(U.voltar) + '</button>' +
      '<span class="q4-conta">' + esc(fmt(U.contador, { n: n, total: tot })) + '</span></div>' +
      '<div class="q4-barra" aria-hidden="true"><i style="width:' + pct + '%"></i></div></div>';
  }
  function faixa(c) { return c ? '<p class="q4-comentario" role="status">' + esc(t(c)) + '</p>' : ''; }
  function rodapePrimeira() {
    return '<p class="q4-rodape">' + esc(Q.capa.rodape) + '<br>' + esc(U.autor) +
      '<br><a href="' + esc(U.politicaLink) + '" target="_blank" rel="noopener">' + esc(U.politica) + '</a></p>';
  }

  function desenhar(i, comentario) {
    var x = dados(telas()[i]), h;
    E.fase = 'quiz';
    if (x.tipo) {
      h = '<section class="q4 q4-reforco q4-entra" data-tela="' + esc(x.id) + '">' + topo(i) + faixa(comentario) + '<div class="q4-pilha">' +
        (x.tipo === 'autor'
          ? '<div class="q4-autor"><img src="' + src('r14-airon') + '" alt="Airon Pereira" width="76" height="76" onerror="this.remove()"><h1>' + esc(t(x.titulo)) + '</h1></div>'
          : '<img class="q4-hero" src="' + src(Q.imagens.pausa) + '" alt="" width="720" height="450" onerror="this.remove()"><h1>' + esc(t(x.titulo)) + '</h1>') +
        '<p>' + esc(t(x.texto)) + '</p><p class="q4-sub">' + esc(t(x.texto2)) + '</p></div><div class="q4-cresce"></div>' +
        '<button type="button" class="q4-botao" data-seguir>' + esc(t(x.botao)) + '</button></section>';
    } else {
      var fotos = fotosDa(x.id), atual = E.resp[x.id];
      h = '<section class="q4 q4-pergunta q4-entra' + (i === 0 ? ' q4-primeira' : '') + '" data-tela="' + esc(x.id) + '">';
      if (i === 0) h += MARCA + '<span class="q4-selo">' + esc(Q.capa.selo) + '</span><h1>' + esc(t(Q.capa.titulo)) + '</h1><p class="q4-sub">' + esc(t(Q.capa.sub)) + '</p><h2>' + esc(t(x.pergunta)) + '</h2>';
      else h += topo(i) + faixa(comentario) + '<div class="q4-pilha" style="gap:6px"><h1>' + esc(t(x.pergunta)) + '</h1>' + (x.sub ? '<p class="q4-sub">' + esc(t(x.sub)) + '</p>' : '') + '</div>';
      h += fotos ? '<div class="q4-grade">' : '<div class="q4-lista">';
      x.respostas.forEach(function (r, k) {
        var on = x.multi ? (atual || []).indexOf(r.id) >= 0 : atual === r.id;
        if (fotos) h += '<button type="button" class="q4-opcao' + (x.multi ? ' multi' : '') + (on ? ' marcada' : '') + '" data-resp="' + esc(r.id) + '" aria-pressed="' + on + '">' +
          '<img class="q4-foto" src="' + src(fotos[k]) + '" alt="" width="360" height="240" decoding="async" onerror="this.remove()">' +
          '<span class="q4-txt">' + esc(t(r.texto)) + '</span><span class="q4-check">' + CHECK + '</span></button>';
        else h += '<button type="button" class="q4-item' + (on ? ' marcada' : '') + '" data-resp="' + esc(r.id) + '" aria-pressed="' + on + '"><span>' + esc(t(r.texto)) + '</span><span class="q4-bola"></span></button>';
      });
      h += '</div>';
      if (x.multi) h += '<button type="button" class="q4-botao" data-seguir' + ((atual || []).length ? '' : ' disabled') + '>' + esc(U.continuar) + '</button>';
      h += '<div class="q4-cresce"></div>' + (i === 0 ? rodapePrimeira() : '<p class="q4-rodape">' + esc(Q.capa.rodape) + '</p>') + '</section>';
    }
    app.innerHTML = h;
    window.scrollTo(0, 0);
    encaixar();
    precarregar(i);
    E.travado = false;
  }

  // Faz a tela caber no celular sem rolar: primeiro diminui as fotos, depois compacta letras e espaços.
  function secao() { return app.querySelector('.q4-pergunta'); }
  function sobra() { var s = secao(); return s ? s.scrollHeight - window.innerHeight : 0; }
  function encaixar() {
    var s = secao(); if (!s) return;
    var fotos = s.querySelectorAll('.q4-foto');
    function menores(min) {
      if (!fotos.length || sobra() <= 0) return;
      var alt = fotos[0].getBoundingClientRect().height;
      var nova = Math.max(min, Math.floor(alt - Math.ceil(sobra() / 2)) - 2);
      Array.prototype.forEach.call(fotos, function (f) { f.style.height = nova + 'px'; });
    }
    // nível 0: só fotos menores; 1: letras e espaços menores; 2: mais compacto. Em cada nível as fotos começam do tamanho cheio.
    var niveis = [[], ['apertado'], ['apertado', 'apertado2']], minimo = [96, 80, 60];
    for (var n = 0; n < niveis.length; n++) {
      s.classList.remove('apertado', 'apertado2');
      niveis[n].forEach(function (c) { s.classList.add(c); });
      Array.prototype.forEach.call(fotos, function (f) { f.style.height = ''; });
      if (sobra() <= 0) return;
      menores(minimo[n]);
      if (sobra() <= 0) return;
    }
  }
  var tReflow = 0;
  window.addEventListener('resize', function () { clearTimeout(tReflow); tReflow = setTimeout(encaixar, 80); });
  // as letras da Google chegam depois do primeiro desenho: refaz a conta quando chegam
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { encaixar(); });
  window.addEventListener('load', function () { encaixar(); });

  function irPara(n, empurrar, comentario) {
    limparTimers();
    E.passo = n; if (n > E.alcancado) E.alcancado = n;
    if (empurrar) { try { history.pushState({ q4: n }, ''); } catch (e) { /* ignora */ } }
    desenhar(n, comentario);
  }
  function avancar(comentario) {
    if (E.passo + 1 >= telas().length) return analise(comentario);
    irPara(E.passo + 1, true, comentario);
  }
  function voltar() {
    if (E.passo <= 0 && E.fase === 'quiz') return;
    if (history.state && history.state.q4 != null) { history.back(); return; }
    irPara(Math.max(0, E.fase === 'quiz' ? E.passo - 1 : E.passo), false, '');
  }
  window.addEventListener('popstate', function (ev) {
    var st = ev.state, alvo = st && st.q4 != null ? st.q4 : 0;
    if (alvo === 'analise' || alvo === 'contato') {
      if (E.concluida) { contato(); return; }
      alvo = E.passo;
    }
    if (typeof alvo !== 'number' || alvo > E.alcancado) { try { history.replaceState({ q4: E.passo }, ''); } catch (e) { /* ignora */ } return; }
    irPara(alvo, false, '');
  });

  // ---------- conta da dor (0 a 12): p4 + até 3 itens da p5 + p6 + p7 ----------
  function calcularTotal() {
    var s = 0;
    Q.perguntas.forEach(function (p) {
      if (!p.ponto) return;
      var v = E.resp[p.id], x = dados(p);
      if (x.multi) s += Math.min(3, (v || []).length);
      else x.respostas.forEach(function (r) { if (r.id === v) s += Number(r.pontos) || 0; });
    });
    return s;
  }
  function respostasEnvio() {
    var o = {};
    telas().forEach(function (tela) {
      if (tela.tipo) return;
      var x = dados(tela), v = E.resp[x.id];
      // p5 vai na ordem das respostas na tela (não na ordem dos toques)
      o[x.id] = x.multi ? x.respostas.map(function (r) { return r.id; }).filter(function (id) { return (v || []).indexOf(id) >= 0; }) : v;
    });
    return o;
  }

  // ---------- análise ----------
  function analise(comentario) {
    limparTimers();
    E.fase = 'analise';
    try { history.pushState({ q4: 'analise' }, ''); } catch (e) { /* ignora */ }
    concluir();
    var a = Q.analise;
    app.innerHTML = '<section class="q4 q4-analise q4-entra">' + MARCA + faixa(comentario) + '<div class="q4-giro" aria-hidden="true"></div><h1>' + esc(t(a.titulo)) + '</h1>' +
      '<div class="q4-passos">' + a.passos.map(function (p) { return '<div class="q4-passo"><i></i>' + esc(t(p)) + '</div>'; }).join('') + '</div></section>';
    window.scrollTo(0, 0);
    var itens = app.querySelectorAll('.q4-passo');
    Array.prototype.forEach.call(itens, function (el, k) { E.timers.push(setTimeout(function () { el.classList.add('feito'); }, 900 * (k + 1))); });
    E.timers.push(setTimeout(contato, 900 * (itens.length + 1)));
  }

  function concluir() {
    var resp = respostasEnvio(), chave = JSON.stringify(resp);
    if (E.concluida && E.respConcluidas === chave && E.envio) return E.envio; // mesma sessão, mesmas respostas
    if (E.concluida) trocarSessao(); // voltou e trocou respostas depois de concluir: sessão nova
    var total = calcularTotal(), padrao = resp.p2, cenario = E.trilha + (NUMERO[padrao] || '');
    var corpo = comOrigem({ acao: 'concluir', sessao: sessao, oferta: oferta, respostas: resp, total: total, fbp: cookie('_fbp'), fbc: cookie('_fbc') });
    lsSet('q4-' + sessao, JSON.stringify({ s: sessao, respostas: resp, total: total, trilha: E.trilha, padrao: padrao, cenario: cenario, oferta: oferta, nome: '', em: Date.now() }));
    lsSet('q4-pendente-' + sessao, JSON.stringify(corpo));
    ssSet('q4_fim', sessao);
    E.concluida = true; E.respConcluidas = chave;
    var s = sessao;
    E.envio = postarComTentativas(corpo, 3).then(function (j) {
      if (j && j.ok) lsDel('q4-pendente-' + s);
      return j;
    }, function () { return null; });
    return E.envio;
  }

  // ---------- contato (pode pular) ----------
  function contato() {
    limparTimers();
    E.fase = 'contato';
    try { history.replaceState({ q4: 'contato' }, ''); } catch (e) { /* ignora */ }
    var c = Q.captura;
    app.innerHTML = '<section class="q4 q4-contato q4-entra">' + MARCA + '<h1>' + esc(t(c.titulo)) + '</h1><p class="q4-sub">' + esc(t(c.sub)) + '</p>' +
      '<form class="q4-pilha" id="q4-form" novalidate>' +
      '<div class="q4-campo" id="q4-c-nome"><label for="q4-nome">' + esc(c.campoNome) + '</label><div class="q4-entrada"><input id="q4-nome" name="nome" autocomplete="given-name" maxlength="60" enterkeyhint="next"></div><span class="q4-erro">' + esc(c.erroNome) + '</span></div>' +
      '<div class="q4-campo" id="q4-c-zap"><label for="q4-zap">' + esc(c.campoZap) + '</label><div class="q4-entrada"><span class="q4-ddi">+55</span><input id="q4-zap" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="20" placeholder="' + esc(c.exemploZap) + '" enterkeyhint="done"></div><span class="q4-erro">' + esc(c.erroZap) + '</span></div>' +
      '<button type="submit" class="q4-botao" id="q4-ver">' + esc(t(c.botao)) + '</button>' +
      '<p class="q4-consentimento">' + esc(t(c.consentimento)) + ' <a href="' + esc(U.politicaLink) + '" target="_blank" rel="noopener">' + esc(U.politica) + '</a></p>' +
      '</form><button type="button" class="q4-link" id="q4-pular">' + esc(t(c.pular)) + '</button>' +
      '<p class="q4-rodape">' + esc(t(c.rodape)) + '</p></section>';
    window.scrollTo(0, 0);
    var form = document.getElementById('q4-form');
    form.onsubmit = function (ev) {
      ev.preventDefault();
      var nome = form.nome.value.replace(/[<>{}\[\]\\\/"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
      var zap = form.whatsapp.value.replace(/\D/g, '');
      if (zap.length >= 12 && zap.indexOf('55') === 0) zap = zap.slice(2);
      var okNome = nome.replace(/[^A-Za-zÀ-ÿ]/g, '').length >= 2, okZap = /^[1-9][0-9]9\d{8}$/.test(zap);
      document.getElementById('q4-c-nome').classList.toggle('erro', !okNome);
      document.getElementById('q4-c-zap').classList.toggle('erro', !okZap);
      if (!okNome) return form.nome.focus();
      if (!okZap) return form.whatsapp.focus();
      var primeiro = nome.split(' ')[0];
      guardarNome(primeiro);
      lsSet('r17-contato', JSON.stringify({ nome: nome, whatsapp: zap })); // o cartão do encontro já usa este formato
      sair({ acao: 'contato', sessao: sessao, nome: nome, whatsapp: zap, consentimento: true }); // o texto de aceite fica logo acima do botão
    };
    document.getElementById('q4-pular').onclick = function () { sair({ acao: 'contato', sessao: sessao, pulou: true }); };
  }
  function guardarNome(nome) {
    try { var d = JSON.parse(localStorage.getItem('q4-' + sessao) || 'null'); if (d) { d.nome = nome; localStorage.setItem('q4-' + sessao, JSON.stringify(d)); } } catch (e) { /* ignora */ }
  }
  var saindo = false;
  function sair(corpo) {
    if (saindo) return; saindo = true;
    var botoes = app.querySelectorAll('button,input');
    Array.prototype.forEach.call(botoes, function (b) { b.disabled = true; });
    var ver = document.getElementById('q4-ver'); if (ver) ver.textContent = Q.captura.abrindo;
    var s = sessao, deixou = !corpo.pulou;
    var url = 'meu-resultado/?s=' + encodeURIComponent(s) + '&oferta=' + oferta;
    // espera no máximo 2,5 s (a conclusão primeiro, depois o contato) e segue para o resultado de qualquer jeito
    var envio = (E.envio || Promise.resolve(null)).then(function () {
      return postar(corpo).then(function (j) {
        if (deixou && j && j.ok) contatoMeta(s);
        return j;
      });
    });
    noMaximo(envio, 2500).then(function () { location.href = url; });
  }
  // Evento personalizado da Meta: só a oferta. Não é Lead, não leva nome, telefone, padrão nem resposta.
  function contatoMeta(s) {
    try { if (localStorage.getItem('q4-cq-' + s)) return; localStorage.setItem('q4-cq-' + s, '1'); } catch (e) { /* ignora */ }
    if (window.fbq) window.fbq('trackCustom', 'ContatoQuiz', { oferta: oferta }, { eventID: 'cq-' + s });
  }

  // ---------- toques ----------
  app.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-resp],[data-seguir],[data-voltar]');
    if (!el || E.fase !== 'quiz') return;
    if (el.hasAttribute('data-voltar')) return voltar();
    var x = dados(telas()[E.passo]);
    if (el.hasAttribute('data-seguir')) {
      if (el.disabled || E.travado) return;
      E.travado = true;
      etapa(x.id);
      return avancar(x.multi ? x.comentario : '');
    }
    var id = el.getAttribute('data-resp');
    if (x.multi) {
      var v = (E.resp[x.id] || []).slice(), k = v.indexOf(id);
      if (k >= 0) v.splice(k, 1); else v.push(id);
      E.resp[x.id] = v;
      el.classList.toggle('marcada', k < 0); el.setAttribute('aria-pressed', String(k < 0));
      app.querySelector('[data-seguir]').disabled = !v.length;
      return;
    }
    if (E.travado) return; // toque duplo rápido não pula pergunta
    E.travado = true;
    var r = x.respostas.filter(function (a) { return a.id === id; })[0];
    if (!r) { E.travado = false; return; }
    if (r.rota && E.trilha && r.rota !== E.trilha) { E.resp = {}; E.alcancado = E.passo; } // trilha mudou: as respostas seguintes não valem mais
    E.resp[x.id] = id;
    if (r.rota) E.trilha = r.rota;
    Array.prototype.forEach.call(app.querySelectorAll('[data-resp]'), function (b) { var on = b === el; b.classList.toggle('marcada', on); b.setAttribute('aria-pressed', String(on)); });
    etapa(x.id);
    E.timers.push(setTimeout(function () { avancar(r.comentario); }, 220));
  });

  // ---------- início ----------
  try { history.replaceState({ q4: 0 }, ''); } catch (e) { /* ignora */ }
  desenhar(0, '');
  if (!ssGet('q4_abriu_' + sessao)) { ssSet('q4_abriu_' + sessao, '1'); etapa('abriu'); }
  window.__q4 = { sessao: function () { return sessao; }, oferta: oferta }; // usado pelo teste automático
})();
