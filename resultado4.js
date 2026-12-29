/* Página de resultado v4 (/meu-resultado/). Método Intimidade.
   Monta o resultado a partir das respostas do quiz v4 e dos textos (quiz4-conteudo.js + resultado4-conteudo.js).
   Nenhum texto de cliente aqui. Dois finais pela oferta: material (checkout Hubla) ou encontro (cartão de agenda do encontro.js).
   Resultado4.montar(root, dados, opcoes) desenha; Resultado4.iniciar() busca os dados (aparelho e servidor) na página real. */
(function () {
  'use strict';
  var NUMERO = { apaga: 1, peso: 2, confianca: 3, valor: 4 };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function t(s) { return String(s == null ? '' : s).replace(/\{([^|{}]*)\|([^|{}]*)\}/g, function (_, f) { return f; }); }
  function fmt(s, v) { return t(s).replace(/\{\{(\w+)\}\}/g, function (_, k) { return v && v[k] != null ? v[k] : ''; }); }
  function juntar(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; }
  function semPonto(s) { return String(s || '').replace(/[.\s]+$/, ''); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignora */ } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignora */ } }
  var MARCA = '<span class="r4-marca"><svg width="30" height="19" viewBox="0 0 46 28" aria-hidden="true"><circle cx="16" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/><circle cx="30" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/></svg>Método Intimidade</span>';
  var CADEADO = '<svg class="r4-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="currentColor"/></svg>';
  var OK = '<svg class="r4-ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#C9A84C"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#1A1714" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // pergunta do quiz já com o texto da trilha
  function pergunta(id, trilha) {
    var Q = window.QUIZ4, p = id === 'p1' ? Q.entrada : Q.perguntas.filter(function (x) { return x.id === id; })[0];
    if (!p) return null;
    return p.A ? Object.assign({}, p, p[trilha]) : p;
  }
  function resposta(id, trilha, rid) {
    var p = pergunta(id, trilha);
    return p ? p.respostas.filter(function (r) { return r.id === rid; })[0] || null : null;
  }

  // Conta do tamanho da dor (igual ao quiz e ao servidor): p4 + até 3 itens da p5 + p6 + p7, de 0 a 12
  function calcular(resp, trilha) {
    var s = 0;
    ['p4', 'p6', 'p7'].forEach(function (id) { var r = resposta(id, trilha, resp[id]); if (r) s += Number(r.pontos) || 0; });
    s += Math.min(3, Array.isArray(resp.p5) ? resp.p5.length : 0);
    return s;
  }

  function normalizar(d) {
    d = d || {};
    var resp = d.respostas || {};
    var trilha = d.trilha === 'B' || d.trilha === 'A' ? d.trilha : (resposta('p1', 'A', resp.p1) || {}).rota;
    var padrao = d.padrao || resp.p2;
    var R = window.RESULTADO4;
    if (!trilha || !R.padroes[padrao]) return null;
    var total = typeof d.total === 'number' && d.total >= 0 && d.total <= 12 ? Math.round(d.total) : calcular(resp, trilha);
    return {
      s: d.s || '', respostas: resp, trilha: trilha, padrao: padrao, total: total,
      cenario: trilha + NUMERO[padrao], nome: String(d.nome || '').trim().split(' ')[0].slice(0, 30),
      oferta: d.oferta === 'encontro' ? 'encontro' : 'material'
    };
  }

  // ---------- partes da página ----------
  function topo(R) {
    return '<header class="r4-topo">' + MARCA + '<span class="r4-privado">' + CADEADO + esc(R.ui.privado) + '</span></header>';
  }
  function abertura(d, R, base) {
    var Q = window.QUIZ4, pad = R.padroes[d.padrao], tx = pad[d.trilha];
    var p2 = pergunta('p2', d.trilha), k = Math.max(0, p2.respostas.map(function (r) { return r.id; }).indexOf(d.padrao));
    var fotos = Q.imagens.p2[d.trilha] || [], foto = fotos[k];
    var sobre = d.nome ? fmt(R.resultado.sobreNome, { nome: d.nome }) : t(R.resultado.sobreNomeSemNome);
    return '<section class="r4-abertura">' +
      '<p class="r4-selo-escuro">' + esc(R.resultado.selo) + '</p>' +
      (foto ? '<figure class="r4-cena"><img src="' + esc(base + 'img/' + foto + '.webp') + '" alt="" width="360" height="225" decoding="async" onerror="this.parentNode.remove()"></figure>' : '') +
      '<p class="r4-sobre">' + esc(sobre) + '</p>' +
      '<h1 id="r4-titulo">' + esc(t(pad.nome)) + '</h1>' +
      '<p class="r4-frase">' + esc(t(tx.frase)) + '</p>' +
      '<p class="r4-texto">' + esc(t(tx.texto)) + '</p></section>';
  }
  function medidor(d, R) {
    var RR = R.resultado, faixa = R.intensidade.filter(function (f) { return d.total <= f.ate; })[0] || R.intensidade[R.intensidade.length - 1];
    var n = R.intensidade.indexOf(faixa);
    return '<section class="r4-cartao r4-medidor" aria-labelledby="r4-med-t">' +
      '<p class="r4-selo" id="r4-med-t">' + esc(RR.seloMedidor) + '</p>' +
      '<div class="r4-trilho" role="img" aria-label="' + esc(faixa.rotulo + ', ' + fmt(RR.totalModelo, { total: d.total })) + '"><i class="r4-enche"></i><b class="r4-agulha"></b></div>' +
      '<div class="r4-escala">' + RR.escala.map(function (e, i) { return '<span' + (i === n ? ' class="on"' : '') + '>' + esc(e) + '</span>'; }).join('') + '</div>' +
      '<p class="r4-nivel"><strong>' + esc(faixa.rotulo) + '</strong><span class="r4-total" data-total="' + d.total + '">' + esc(fmt(RR.totalModelo, { total: d.total })) + '</span></p>' +
      '<p class="r4-faixa">' + esc(t(faixa.frase)) + '</p>' +
      '<p class="r4-nota">' + esc(t(RR.notaIntensidade)) + '</p></section>';
  }
  function contou(d, R) {
    var RR = R.resultado, lista = [], resp = d.respostas;
    function uma(id) { var r = resposta(id, d.trilha, resp[id]); if (r && r.resumo) lista.push(fmt(RR.contouModeloUma, { resumo: r.resumo })); }
    uma('p4');
    var p5 = pergunta('p5', d.trilha), marcadas = Array.isArray(resp.p5) ? resp.p5 : [];
    var res = p5 ? p5.respostas.filter(function (r) { return marcadas.indexOf(r.id) >= 0; }).map(function (r) { return r.resumo; }) : [];
    if (res.length) lista.push(fmt(RR.contouModeloCusto, { resumos: juntar(res) }));
    uma('p6'); uma('p7'); uma('p9');
    if (!lista.length) return '';
    return '<section class="r4-bloco r4-contou"><h2>' + esc(RR.tituloContou) + '</h2><ul class="r4-lista">' +
      lista.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></section>';
  }
  function seNada(d, R) {
    var RR = R.resultado, tx = R.padroes[d.padrao][d.trilha], r10 = resposta('p10', d.trilha, d.respostas.p10), fut = '';
    if (r10) fut = (RR.futuroNemPensarIds || []).indexOf(r10.id) >= 0 || !r10.resumo ? t(RR.futuroNemPensar) : fmt(RR.futuroModelo, { futuro: semPonto(t(r10.texto)) });
    return '<section class="r4-cartao r4-senada"><h2>' + esc(RR.tituloSeNada) + '</h2><p>' + esc(t(tx.seNada)) + '</p>' +
      '<p class="r4-pergunta-ano">' + esc(t(RR.seNadaPergunta)) + '</p>' + (fut ? '<p class="r4-futuro">' + esc(fut) + '</p>' : '') + '</section>';
  }
  function tentou(d, R) {
    var txt = R.porQueNaoResolveu[d.respostas.p9];
    return txt ? '<section class="r4-bloco"><h2>' + esc(R.resultado.tituloTentou) + '</h2><p>' + esc(t(txt)) + '</p></section>' : '';
  }
  function ponte(d, R) {
    var RR = R.resultado, pad = R.padroes[d.padrao], r11 = resposta('p11', d.trilha, d.respostas.p11);
    var comp = (d.oferta === 'encontro' ? RR.compromissoEncontro : RR.compromisso)[d.respostas.p12];
    var final = d.oferta === 'encontro' ? RR.ponteFinalEncontro : RR.ponteFinalMaterial;
    var P = RR.ponte || [];
    return '<section class="r4-ponte"><h2>' + esc(RR.ponteTitulo) + '</h2>' +
      P.map(function (x, i) { return '<p' + (i === 1 ? ' class="r4-saida"' : '') + '>' + esc(t(x)) + '</p>'; }).join('') +
      '<p class="r4-pergunta-airon">' + esc(t(RR.pontePergunta)) + '</p>' +
      (r11 ? '<p>' + esc(fmt(RR.desejoModelo, { desejo: t(r11.texto) })) + '</p>' : '') +
      (comp ? '<p>' + esc(t(comp)) + '</p>' : '') +
      '<p class="r4-ponte-final">' + esc(fmt(final, { doPadrao: t(pad.doNome) })) + ' <span aria-hidden="true">↓</span></p></section>';
  }
  function relatos(lista, d, titulo, nota) {
    var C = window.CONFIG || {};
    if (C.depoimentosAutorizados === false) return '';
    lista = (lista || []).filter(function (x) { return !x.somenteTrilha || x.somenteTrilha === d.trilha; });
    if (!lista.length) return '';
    var U = window.RESULTADO4.ui;
    return '<section class="r4-relatos"><h2>' + esc(titulo) + '</h2>' + lista.map(function (x) {
      return '<figure><blockquote>' + esc(fmt(U.relatoAspas, { texto: x.texto })) + '</blockquote><figcaption>' + esc(x.contexto) + '</figcaption></figure>';
    }).join('') + (nota ? '<p class="r4-nota">' + esc(nota) + '</p>' : '') + '</section>';
  }
  function autor(R, base) {
    return '<p class="r4-autor"><img src="' + esc(base) + 'img/r14-airon.webp" alt="Airon Pereira" width="64" height="64" onerror="this.remove()"><span>' + esc(R.oferta.autor) + '</span></p>';
  }

  // ---------- final A: oferta do material ----------
  function finalMaterial(d, R, base) {
    var O = R.oferta, P = R.produto, U = R.ui, pad = R.padroes[d.padrao];
    var vars = { parcela: P.parcela, aVista: P.aVista, totalParcelado: P.totalParcelado, doPadrao: t(pad.doNome) };
    function preco() {
      return '<div class="r4-preco"><strong>' + esc(P.parcela) + '</strong><span>' + esc(fmt(U.ouAVista, vars)) + ' <small>' + esc(fmt(U.totalParcelado, vars)) + '</small></span></div>';
    }
    function botao(txt) { return '<button type="button" class="r4-comprar" data-comprar data-texto="' + esc(txt) + '">' + esc(txt) + '</button><p class="r4-seguro">' + esc(O.seguro) + '</p>'; }
    return '<section class="r4-oferta" id="r4-oferta" aria-labelledby="r4-oferta-t">' +
      '<p class="r4-selo">' + esc(O.selo) + '</p><h2 id="r4-oferta-t">' + esc(O.titulo) + '</h2>' +
      '<p>' + esc(fmt(O.sub, vars)) + '</p>' +
      '<div class="r4-amostras"><img src="' + esc(base) + 'img/r16-f-capa-amor.webp" alt="Capa de um plano de exemplo: O Amor que Eu Mereço" width="360" height="511" loading="lazy" onerror="this.remove()"><img src="' + esc(base) + 'img/r15-f-exercicio.webp" alt="Página de exercícios de um plano de exemplo" width="360" height="511" loading="lazy" onerror="this.remove()"></div>' +
      '<p class="r4-legenda">' + esc(O.amostraLegenda) + '</p>' +
      '<h3>' + esc(O.tituloItens) + '</h3><ul class="r4-itens">' + O.itensDetalhe.map(function (x) { return '<li>' + OK + '<span><strong>' + esc(x.titulo) + (/[.?!]$/.test(x.titulo) ? '' : '.') + '</strong> ' + esc(x.texto) + '</span></li>'; }).join('') + '</ul>' +
      '<h3>' + esc(O.tituloComo) + '</h3><ol class="r4-passos">' + O.como.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
      autor(R, base) + // quem fala com ela, logo acima do preço (o livro é a prova que existe)
      '<p class="r4-ancora">' + esc(fmt(O.ancora, vars)) + '</p>' +
      preco() + botao(O.botao) + '</section>' +
      '<section class="r4-bloco r4-garantia"><h2>' + esc(O.garantiaTitulo) + '</h2><p>' + esc(O.garantia) + '</p></section>' +
      relatos(O.depoimentos, d, O.tituloRelatos, O.relatosNota) +
      '<section class="r4-bloco r4-duvidas"><h2>' + esc(O.duvidasTitulo) + '</h2>' + O.duvidas.map(function (x) {
        return '<details><summary>' + esc(x.p) + '</summary><p>' + esc(x.r) + '</p></details>';
      }).join('') + '</section>' +
      '<section class="r4-fecho"><h2>' + esc(O.fechoTitulo) + '</h2><p>' + esc(O.fecho) + '</p>' + preco() + botao(O.botao2) + '</section>' +
      '<footer class="r4-rodape"><p>' + esc(O.aviso) + '</p></footer>';
  }
  function barraMaterial(R) {
    var B = R.oferta.barra, P = R.produto, vars = { parcela: P.parcela, aVista: P.aVista };
    return '<div class="r4-fixo-dentro"><span class="r4-fixo-p"><b>' + esc(fmt(B.linha1, vars)) + '</b>' + esc(fmt(B.linha2, vars)) + '</span>' +
      '<button type="button" class="r4-comprar" data-comprar data-texto="' + esc(B.botao) + '">' + esc(B.botao) + '</button></div>';
  }

  // ---------- final B: encontro ao vivo ----------
  function finalEncontro(d, R, base) {
    var N = R.encontro, pad = R.padroes[d.padrao], tx = pad[d.trilha], vars = { doPadrao: t(pad.doNome) };
    return '<section class="r4-encontro" id="r4-encontro" aria-labelledby="r4-enc-t">' +
      '<p class="r4-enc-selo"><span class="r4-pulso"></span>' + esc(N.selo) + '</p>' +
      '<h2 id="r4-enc-t">' + esc(N.titulo) + '</h2>' +
      (d.trilha === 'B' ? '<p class="r4-rotab">' + esc(N.rotaB) + '</p>' : '') +
      '<p class="r4-convite">' + esc(t(tx.aula)) + '</p>' +
      '<p class="r4-airon"><img src="' + esc(base) + 'img/r14-airon.webp" alt="" width="56" height="56" onerror="this.remove()"><span><strong>' + esc(N.airon.nome) + '</strong>' + esc(N.airon.linha) + '</span></p>' +
      '<ul class="r4-garantias">' + N.garantias.map(function (g) { return '<li>' + OK + esc(g) + '</li>'; }).join('') + '</ul>' +
      '<p class="r4-leva-t">' + esc(N.levaTitulo) + '</p><ul class="r4-leva">' + N.leva.map(function (x) { return '<li>' + esc(fmt(x, vars)) + '</li>'; }).join('') + '</ul>' +
      '<div class="r4-agenda" id="r4-agenda" aria-live="polite"></div></section>' +
      relatos(N.depoimentos, d, N.tituloRelatos, '') +
      '<section class="r4-bloco r4-como"><h2>' + esc(N.passosTitulo) + '</h2><ol class="r4-passos r4-passos-enc">' + N.passos.map(function (x) {
        var i = x.indexOf('. '); return '<li>' + (i > 0 ? '<strong>' + esc(x.slice(0, i + 1)) + '</strong> ' + esc(x.slice(i + 2)) : esc(x)) + '</li>';
      }).join('') + '</ol><button type="button" class="r4-btn-enc" data-ir-encontro>' + esc(N.botaoFinal) + '</button></section>' +
      '<section class="r4-fecho"><h2>' + esc(N.fechoTitulo) + '</h2><p>' + esc(N.fecho) + '</p></section>' +
      '<footer class="r4-rodape"><p>' + esc(N.rodape) + '</p><p>' + esc(N.aviso) + '</p></footer>';
  }
  function barraEncontro(R, proximo) {
    var B = R.encontro.barra;
    return '<div class="r4-fixo-dentro"><span class="r4-fixo-p"><b>' + esc(B.linha1) + '</b>' + (proximo ? esc(fmt(B.linha2, { proximoEncontro: proximo })) : '') + '</span>' +
      '<button type="button" class="r4-btn-enc" data-ir-encontro>' + esc(B.botao) + '</button></div>';
  }

  // ---------- montar ----------
  // o = { base, previa, agora, aoEvento(nome, dados), comprar(), salvarInscricao(d), grupo, contato }
  function montar(root, dados, o) {
    o = o || {};
    var R = window.RESULTADO4, d = normalizar(dados);
    if (!R || !window.QUIZ4 || !d) return null;
    var base = o.base || '../', ev = o.aoEvento || function () {};
    root.innerHTML = topo(R) + abertura(d, R, base) + medidor(d, R) + contou(d, R) + seNada(d, R) + tentou(d, R) + ponte(d, R) +
      (d.oferta === 'encontro' ? finalEncontro(d, R, base) : finalMaterial(d, R, base));

    // medidor animado: agulha e número sobem até o total
    var pos = Math.max(3, Math.min(97, d.total / 12 * 100));
    setTimeout(function () {
      var ag = root.querySelector('.r4-agulha'), en = root.querySelector('.r4-enche');
      if (ag) ag.style.left = pos + '%';
      if (en) en.style.width = pos + '%';
    }, 250);

    // barra fixa no pé: aparece quando a oferta (ou o cartão do encontro) entra na tela e não some mais
    var fixo = document.getElementById('r4-fixo');
    if (!fixo) { fixo = document.createElement('div'); fixo.id = 'r4-fixo'; fixo.className = 'r4-fixo'; document.body.appendChild(fixo); }
    fixo.classList.remove('on');
    var alvo = root.querySelector(d.oferta === 'encontro' ? '#r4-encontro' : '#r4-oferta');
    var agenda = null;
    if (d.oferta === 'encontro') {
      var N = R.encontro, T = Object.assign({}, N.agenda, N.agendaTextos);
      agenda = window.Encontro.montar(root.querySelector('#r4-agenda'), {
        s: d.s, textos: T, grupo: o.grupo, agora: o.agora, contato: o.contato,
        salvar: o.salvarInscricao || function () { return Promise.resolve(); },
        aoEvento: function (nome, x) { if (nome === 'aula_agenda_aberta') ev('acao', { origem: 'agenda' }); ev(nome, x); },
        aoMudar: function (inscrita) { fixo.classList.toggle('feito', inscrita); }
      });
      fixo.innerHTML = barraEncontro(R, agenda.proximoCurto());
    } else {
      fixo.innerHTML = barraMaterial(R);
    }
    var visto = false;
    function viu() { if (visto) return; visto = true; fixo.classList.add('on'); document.body.classList.add('r4-com-fixo'); ev('oferta', {}); }
    if ('IntersectionObserver' in window && alvo) {
      var obs = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting || e.boundingClientRect.top < 0; })) { viu(); obs.disconnect(); }
      }, { threshold: 0.05 });
      obs.observe(alvo);
    } else viu();

    function cliques(ev2) {
      var el = ev2.target.closest('[data-comprar],[data-ir-encontro]');
      if (!el) return;
      if (el.hasAttribute('data-ir-encontro')) { var c = root.querySelector('#r4-encontro'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (o.comprar) o.comprar(el);
    }
    root.onclick = cliques; fixo.onclick = cliques;
    ev('resultado', {});
    return d;
  }

  // ---------- página real ----------
  function iniciar() {
    var C = window.CONFIG || {}, API = C.api || 'https://www.metodointimidade.com.br/_functions/';
    var R = window.RESULTADO4, root = document.getElementById('conteudo');
    var q = new URLSearchParams(location.search), s = (q.get('s') || '').toLowerCase();
    var ofertaUrl = q.get('oferta') ? (q.get('oferta').toLowerCase() === 'encontro' ? 'encontro' : 'material') : '';
    var espera = document.getElementById('espera'), erroBox = document.getElementById('erro-pagina');
    function erro() { espera.classList.add('oculto'); root.classList.add('oculto'); erroBox.classList.remove('oculto'); }
    if (!/^[a-f0-9]{8,40}$/.test(s)) return erro();

    function beacon(corpo) {
      var txt = JSON.stringify(corpo);
      try { if (navigator.sendBeacon && navigator.sendBeacon(API + 'quiz4', new Blob([txt], { type: 'text/plain' }))) return; } catch (e) { /* tenta pelo fetch */ }
      try { fetch(API + 'quiz4', { method: 'POST', body: txt, headers: { 'Content-Type': 'text/plain' }, keepalive: true, mode: 'cors' }).catch(function () {}); } catch (e) { /* ignora */ }
    }
    var marcados = {};
    function etapa(passo) { if (marcados[passo]) return; marcados[passo] = true; beacon({ acao: 'etapa', sessao: s, passo: passo, oferta: atual ? atual.oferta : (ofertaUrl || 'material') }); }

    // conclusão que não chegou ao servidor: reenvia antes de liberar o pagamento
    var pendente = null, txtPend = lsGet('q4-pendente-' + s);
    if (txtPend) {
      pendente = fetch(API + 'quiz4', { method: 'POST', body: txtPend, headers: { 'Content-Type': 'text/plain' }, mode: 'cors' })
        .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) lsDel('q4-pendente-' + s); return j; })
        .catch(function () { return null; });
    }

    var atual = null, chaveAtual = '', icFeito = false, comprando = false;
    function chave(d) { return [d.cenario, d.total, JSON.stringify(d.respostas), d.oferta, d.nome].join('|'); }
    function contatoGuardado() { try { return JSON.parse(lsGet('r17-contato') || 'null'); } catch (e) { return null; } }

    function comprar() {
      if (comprando) return;
      comprando = true;
      etapa('acao');
      // InitiateCheckout: uma vez por sessão, com eventID. Nada de padrão, dor ou resposta.
      try { icFeito = !!lsGet('q4-ic-' + s); } catch (e) { /* ignora */ }
      if (!icFeito) { lsSet('q4-ic-' + s, '1'); icFeito = true; if (window.fbq) window.fbq('track', 'InitiateCheckout', { content_name: 'o_amor_que_eu_mereco', value: 48.14, currency: 'BRL' }, { eventID: 'ic-' + s }); }
      if (window.guardarSessao) window.guardarSessao(s); // a /sessao/ acha o pedido por aqui quando a Hubla devolve a cliente
      var botoes = document.querySelectorAll('[data-comprar]');
      Array.prototype.forEach.call(botoes, function (b) { b.disabled = true; b.textContent = R.ui.abrindo; });
      var url = window.linkHubla ? window.linkHubla(C.hublaTeste, s) : C.hublaTeste;
      var u = new URL(url); u.searchParams.set('oferta', 'material'); if (!u.searchParams.get('sck')) u.searchParams.set('sck', s);
      var antes = pendente ? Promise.race([pendente, new Promise(function (ok) { setTimeout(ok, 2500); })]) : Promise.resolve();
      antes.then(function () { location.href = u.toString(); });
    }
    window.addEventListener('pageshow', function () {
      comprando = false;
      Array.prototype.forEach.call(document.querySelectorAll('[data-comprar]'), function (b) { b.disabled = false; b.textContent = b.getAttribute('data-texto'); });
    });
    function leadMeta() {
      try { if (lsGet('q4-lead-' + s)) return; lsSet('q4-lead-' + s, '1'); } catch (e) { /* ignora */ }
      if (window.fbq) window.fbq('track', 'Lead', { content_name: 'encontro_ao_vivo' }, { eventID: 'lead-' + s });
    }

    function desenhar(dados) {
      var dd = Object.assign({}, dados, { s: s });
      if (ofertaUrl) dd.oferta = ofertaUrl;
      var n = normalizar(dd);
      if (!n) return false;
      var k = chave(n);
      if (atual && k === chaveAtual) return true;
      atual = montar(root, dd, {
        base: '../', grupo: C.grupoAula, contato: contatoGuardado(),
        comprar: comprar,
        salvarInscricao: window.Encontro.salvarServidor(API, s, n.cenario),
        aoEvento: function (nome) {
          if (nome === 'resultado' || nome === 'oferta' || nome === 'acao') etapa(nome);
          if (nome === 'aula_horario_escolhido') leadMeta(); // Lead só depois que a inscrição foi salva
        }
      });
      chaveAtual = k;
      espera.classList.add('oculto'); erroBox.classList.add('oculto'); root.classList.remove('oculto');
      return !!atual;
    }

    var local = null;
    try { local = JSON.parse(lsGet('q4-' + s) || 'null'); } catch (e) { local = null; }
    var feito = local ? desenhar(local) : false;
    var timer = setTimeout(function () { if (!atual) erro(); }, 9000);
    fetch(API + 'resultado4?s=' + encodeURIComponent(s), { mode: 'cors' }).then(function (r) { return r.json(); }).then(function (j) {
      clearTimeout(timer);
      if (j && j.ok) {
        var srv = { respostas: j.respostas, trilha: j.trilha, padrao: j.padrao, total: j.total, oferta: j.oferta, nome: j.nome || (local && local.nome) || '' };
        if (desenhar(srv)) return;
      }
      if (!feito && !atual) erro();
    }).catch(function () { clearTimeout(timer); if (!feito && !atual) erro(); });
  }

  window.Resultado4 = { montar: montar, iniciar: iniciar, calcular: calcular, normalizar: normalizar };
})();
