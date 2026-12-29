/* Teste completo (versão 2). Sem pixel da Meta: nada daqui vai para a Meta. */
(function () {
  'use strict';
  var C = window.CONFIG, T = window.COMPLETO, CALC = window.CALCULO;
  var app = document.getElementById('app');
  var a = (new URLSearchParams(location.search).get('a') || '').replace(/[^a-f0-9]/gi, '');
  var CHAVE = 'completo-v2-' + a;
  var estado = { variante: '', nome: '', respostas: new Array(20).fill(null), final: '', ordemFinal: null, links: null, resultado: null };

  var MARCA = '<div class="marca"><svg width="30" height="19" viewBox="0 0 46 28" aria-hidden="true"><circle cx="16" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/><circle cx="30" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/></svg><span>MÉTODO INTIMIDADE</span></div>';
  var ANEIS = '<svg width="24" height="15" viewBox="0 0 46 28" aria-hidden="true"><circle cx="16" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/><circle cx="30" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/></svg>';
  var ICONES = [
    '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>'
  ];
  function icone(d, tam) { return '<svg width="' + (tam || 22) + '" height="' + (tam || 22) + '" viewBox="0 0 24 24" fill="none" stroke="#8A6514" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pts(n) { var h = ''; for (var i = 0; i < 3; i++) h += '<i' + (i < n ? ' class="c"' : '') + '></i>'; return '<span class="pts" aria-hidden="true">' + h + '</span>'; }
  function comNome(txt, semNome) { return estado.nome ? txt.replace('{Nome}', estado.nome) : semNome; }
  function maiuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // ---------- servidor ----------
  function api(metodo, caminho, dados) {
    var url = C.api + caminho, op = { method: metodo, mode: 'cors' };
    if (metodo === 'GET') url += '?' + new URLSearchParams(dados).toString();
    else { op.body = JSON.stringify(dados); op.headers = { 'Content-Type': 'text/plain' }; }
    return fetch(url, op).then(function (r) { return r.json(); });
  }
  function tentar(fn, vezes) {
    return fn().catch(function (e) {
      if (vezes <= 1) throw e;
      return new Promise(function (ok) { setTimeout(ok, 1200); }).then(function () { return tentar(fn, vezes - 1); });
    });
  }

  function evento(nome, dados) { var sck = estado.links && estado.links.sck; if (!sck) return; try { fetch(C.api + 'funilv2', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ sessao: sck, event: nome, dados: dados || {}, versao: 2 }), keepalive: true }).catch(function () {}); } catch (e) { /* sem problema */ } }

  // ---------- progresso salvo no aparelho (se ela fechar no meio) ----------
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify({ r: estado.respostas, f: estado.final })); } catch (e) { /* sem problema */ } }
  function recuperar() {
    try {
      var s = JSON.parse(localStorage.getItem(CHAVE) || 'null');
      if (s && Array.isArray(s.r) && s.r.length === 20) { estado.respostas = s.r; estado.final = s.f || ''; }
    } catch (e) { /* começa do zero */ }
  }

  function mostrar(html, classe) { var visual=document.getElementById('visual14-css');if(visual)visual.media=classe==='visual14-intro'?'all':'not all'; app.innerHTML = '<section class="tela entra' + (classe ? ' ' + classe : '') + '">' + html + '</section>'; window.scrollTo(0, 0); var f = app.querySelector('h1,[data-foco]'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } }
  function topo(texto, pct, voltar) {
    return '<div class="topo"><div class="topo-linha">' + (voltar ? '<button type="button" class="voltar" data-voltar>‹ Voltar</button>' : '<span></span>') +
      '<span class="contador">' + esc(texto) + '</span></div><div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><i style="width:' + pct + '%"></i></div></div>';
  }
  function msg(texto) { app.innerHTML = '<div class="tela">' + MARCA + '<div class="carregando"><p>' + esc(texto) + '</p></div></div>'; }

  // ---------- telas ----------
  var voltarPara = null;

  function inicio() {
    voltarPara=null;
    mostrar('<div class="screen new stage-v9">'+window.Visual14.brand+window.Visual14.plan(estado.variante)+'</div>','visual14-intro');
    var v5=document.getElementById('vsl5');if(v5){v5.addEventListener('play',function(){evento('video_iniciar',{video:'vsl5'});},{once:true});}
  }

  function frase(i) {
    var f = T.frases[i], marcada = estado.respostas[i];
    voltarPara = i === 0 ? inicio : function () { frase(i - 1); };
    mostrar(MARCA + topo(T.tela_frase.contador.replace('{n}', i + 1), i / 20 * 100, true) +
      '<div class="cresce"></div>' +
      '<div class="frase-bloco"><span class="selo" style="font-size:13px">' + esc(T.tela_frase.pergunta.toUpperCase()) + '</span>' +
      '<p data-foco>' + esc(f.frase) + '</p><span class="traco" aria-hidden="true"></span></div>' +
      '<div class="cresce"></div>' +
      '<div class="opcoes" role="group" aria-label="' + esc(T.tela_frase.pergunta) + '">' + T.escala.map(function (e) {
        return '<button type="button" class="resp' + (marcada === e.pontos ? ' marcada' : '') + '" data-resp="' + e.pontos + '" aria-pressed="' + (marcada === e.pontos) + '"><span>' + esc(e.texto) + '</span>' + pts(e.pontinhos) + '</button>';
      }).join('') + '</div>' +
      '<p class="rodape" style="font-size:15px">' + esc(T.tela_frase.rodape) + '</p>', 'frase');
    app.querySelectorAll('[data-resp]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (app.dataset.travado) return;
        app.dataset.travado = '1';
        estado.respostas[i] = Number(b.dataset.resp);
        salvar();
        app.querySelectorAll('[data-resp]').forEach(function (x) { x.classList.toggle('marcada', x === b); x.setAttribute('aria-pressed', x === b); });
        setTimeout(function () {
          delete app.dataset.travado;
          var pausa = T.pausas.filter(function (p) { return p.depois_da_frase === i + 1; })[0];
          if (pausa) telaPausa(pausa);
          else if (i === 19) final();
          else frase(i + 1);
        }, 250);
      });
    });
  }

  function telaPausa(p) {
    var n = p.depois_da_frase, arco = (352 * n / 20).toFixed(0);
    voltarPara = function () { frase(n - 1); };
    mostrar(MARCA + topo(T.tela_frase.contador.replace('{n}', n), n / 20 * 100, true) +
      '<div class="cresce"></div>' +
      '<div class="centro"><svg width="132" height="132" viewBox="0 0 132 132" role="img" aria-label="' + n + ' de 20 frases respondidas"><circle cx="66" cy="66" r="56" fill="none" stroke="#EFE9DF" stroke-width="6"/><circle cx="66" cy="66" r="56" fill="none" stroke="#C9A84C" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + arco + ' 352" transform="rotate(-90 66 66)"/><text x="66" y="76" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-weight="600" font-size="34" fill="#1A1714">' + n + '/20</text></svg>' +
      '<h1>' + esc(p.titulo) + '</h1><span style="font-size:19px" class="suave">' + esc(p.texto) + '</span></div>' +
      '<div class="cresce"></div>' +
      '<button type="button" class="botao" data-ir="' + n + '">' + esc(p.botao) + '</button>');
  }

  function final() {
    var P = T.pergunta_final;
    if (!estado.ordemFinal) {
      estado.ordemFinal = P.opcoes.slice();
      for (var k = estado.ordemFinal.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)); var t = estado.ordemFinal[k]; estado.ordemFinal[k] = estado.ordemFinal[j]; estado.ordemFinal[j] = t; }
    }
    voltarPara = function () { frase(19); };
    mostrar(MARCA + topo(P.selo, 96, true) +
      '<div style="display:flex;flex-direction:column;gap:10px;margin-top:4px"><h1 style="font-size:32px;line-height:1.1">' + esc(P.pergunta) + '</h1>' +
      '<span style="font-size:17px;line-height:1.45" class="suave sub">' + esc(P.subtitulo) + '</span></div>' +
      '<div class="opcoes" role="radiogroup" aria-label="' + esc(P.pergunta) + '">' + estado.ordemFinal.map(function (o) {
        return '<button type="button" class="escolha" role="radio" aria-checked="' + (estado.final === o.padrao) + '" data-final="' + o.padrao + '"><span class="bola" aria-hidden="true"></span><span>“' + esc(o.frase) + '”</span></button>';
      }).join('') + '</div>' +
      '<div class="cresce"></div>' +
      '<button type="button" class="botao" id="ver"' + (estado.final ? '' : ' disabled') + '>' + esc(P.botao) + '</button>', 'final');
    app.querySelectorAll('[data-final]').forEach(function (b) {
      b.addEventListener('click', function () {
        estado.final = b.dataset.final; salvar();
        app.querySelectorAll('[data-final]').forEach(function (x) { x.setAttribute('aria-checked', x === b); });
        document.getElementById('ver').disabled = false;
      });
    });
    document.getElementById('ver').addEventListener('click', analisar);
  }

  function enviar() {
    return tentar(function () {
      return api('POST', 'completo', { a: a, respostas: estado.respostas, final: estado.final }).then(function (r) {
        if (!r || !r.ok) { var e = new Error((r && r.erro) || 'erro'); e.definitivo = !!(r && r.erro && /inválid/i.test(r.erro)); throw e; }
        return r;
      });
    }, 3);
  }

  function analisar() {
    if (estado.respostas.some(function (x) { return x === null; })) { var falta = estado.respostas.indexOf(null); return frase(falta); }
    var A = T.analisando;
    voltarPara = null;
    var local = CALC.calcular(estado.respostas, estado.final);
    var envio = enviar().then(function (r) { estado.links = Object.assign({}, estado.links || {}, r); estado.resultado = r.resultado;try{localStorage.removeItem(CHAVE);}catch(e){} }, function () { estado.resultado = { padrao: local.padrao, nivel: local.nivel }; });
    mostrar(MARCA +
      '<div class="cresce"></div>' +
      '<div class="anel" role="img" aria-label="' + esc(A.titulo) + '"><svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="66" fill="none" stroke="#EFE9DF" stroke-width="8"/><circle id="arco" cx="75" cy="75" r="66" fill="none" stroke="#C9A84C" stroke-width="8" stroke-linecap="round" stroke-dasharray="0 415" transform="rotate(-90 75 75)"/></svg><span id="pct" aria-hidden="true">0%</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;text-align:center"><h1 style="font-size:32px;line-height:1.1">' + esc(A.titulo) + '</h1><p class="suave" style="font-size:17px">' + esc(A.texto) + '</p></div>' +
      '<div class="passos">' + A.linhas.map(function (l, i) { return '<div data-l="' + i + '">' + check(false) + '<span>' + esc(l) + '</span></div>'; }).join('') + '</div>' +
      '<div class="cresce"></div>');
    var t0 = performance.now(), DUR = 2600;
    (function quadro() {
      var x = Math.min(1, (performance.now() - t0) / DUR);
      var pct = document.getElementById('pct'), arco = document.getElementById('arco');
      if (!pct) return;
      pct.textContent = Math.round(x * 100) + '%';
      arco.setAttribute('stroke-dasharray', (415 * x).toFixed(0) + ' 415');
      A.linhas.forEach(function (l, i) {
        var el = app.querySelector('[data-l="' + i + '"]');
        if (el && x >= (i + 1) / 3 && !el.classList.contains('feito')) { el.classList.add('feito'); el.firstChild.outerHTML = check(true); }
      });
      if (x < 1) requestAnimationFrame(quadro);
      else envio.then(function () { setTimeout(resultado, 300); });
    })();
  }
  function check(feito) {
    return feito
      ? '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#C9A84C"/><path d="M5.5 10.5l3 3 6-6.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="none" stroke="#E8E1D6" stroke-width="3"/></svg>';
  }

  function videoV2(n, capa) {
    var url = C['vsl' + n];
    return url ? '<div class="video"><video id="vsl' + n + '" playsinline preload="none" poster="' + capa + '" src="' + esc(url) + '"></video></div>' : '';
  }

  function resultado() {
    var R=T.resultado,r=estado.resultado||{},L=estado.links||{},P=R.padroes.find(function(p){return p.codigo===r.padrao||(r.padrao==='organizador'&&p.codigo==='controlador');});
    if(!P)return msg('Não conseguimos preparar o seu plano agora. Abra seu link novamente.');
    voltarPara=null;
    var temSessao=L.temSessao===true;
    // Se o servidor ainda não disse se ela tem a sessão, pergunta uma vez e redesenha
    if(L.temSessao===undefined&&!estado.statusPedido){estado.statusPedido=true;api('POST','downloadPlano',{a:a,tipo:'status'}).then(function(d){if(d&&d.ok&&typeof d.temSessao==='boolean'){L.temSessao=d.temSessao;estado.links=L;resultado();}}).catch(function(){});}
    var agenda=C.agendar+(L.agenda?'?p='+encodeURIComponent(L.agenda):'');
    var upgrade=C.hublaUpgrade?C.hublaUpgrade+(L.sck?(C.hublaUpgrade.indexOf('?')>=0?'&':'?')+'sck='+encodeURIComponent(L.sck):''):'';
    var blocoSessao='<div class="bloco bege"><span class="selo">MINHA VIRADA NO AMOR</span><h2>Sua sessão está garantida</h2><a class="botao" href="'+esc(agenda)+'" target="_blank" rel="noopener" data-ev="agenda_click">AGENDAR MINHA SESSÃO</a><h2>Seu livro de presente</h2><p>Os 7 Inimigos do Amor e a Revolução dos Pequenos Gestos Diários</p><button class="botao contorno" data-download="bonus">LER O LIVRO</button></div>';
    var blocoAula='<div class="bloco bege">'+videoV2('4b','/img/capa-vsl4b-v4.webp')+'<h2>Encontro ao vivo e gratuito</h2><p>Todo dia útil, pelo celular. O link chega no grupo do WhatsApp.</p><a class="botao" href="'+esc(C.grupoAula)+'" target="_blank" rel="noopener" data-ev="aula_click">QUERO PARTICIPAR DO ENCONTRO</a></div>'+
      (upgrade?'<div class="bloco"><span class="selo">MINHA VIRADA NO AMOR</span><h2>Quer conversar comigo sobre a sua história?</h2><p>Uma sessão individual de 60 minutos pelo Google Meet. O valor que você pagou pelo material é descontado integralmente.</p><p class="suave">R$ 48,14 + R$ 146,86 = R$ 195,00</p><p class="preco-up"><strong>12x R$ 14,93</strong><br><small>R$ 146,86 à vista · R$ 179,16 parcelado</small></p><a class="botao contorno" href="'+esc(upgrade)+'" data-ev="upgrade_checkout_click">QUERO MINHA VIRADA NO AMOR</a></div>':'');
    mostrar(MARCA+'<div class="res-topo"><span class="selo">SEU PLANO ESTÁ PRONTO</span><h1>'+esc(P.nome)+'</h1><p class="suave">Seu Padrão de Conquista de Amor</p></div><div class="citacao"><p>'+esc(P.frase)+'</p></div><p class="texto">O seu plano reúne orientações personalizadas e dez exercícios para começar a fazer diferente.</p><div class="bloco"><span class="selo">SEU PLANO PERSONALIZADO</span><h2>Meu Plano no Amor</h2><button class="botao" data-download="plano">BAIXAR MEU PLANO</button></div><div class="bloco"><span class="selo">LIVRO COMPLETO</span><h2>Como faço você me amar?</h2><button class="botao contorno" data-download="livro">LER O LIVRO</button></div>'+(temSessao?blocoSessao:L.temSessao===false?blocoAula:'')+'<p class="aviso" id="aviso-download" role="status"></p><p class="rodape">Material autoral de reflexão. Não é diagnóstico psicológico.</p>');
    var v4=document.getElementById('vsl4b');if(v4)v4.addEventListener('play',function(){evento('video_iniciar',{video:'vsl4b'});},{once:true});
    app.querySelectorAll('[data-ev]').forEach(function(x){x.addEventListener('click',function(){evento(x.dataset.ev,{origem:'segundo_teste'});});});
    app.querySelectorAll('[data-download]').forEach(function(b){b.onclick=function(){var tipo=b.dataset.download;b.disabled=true;var aba=null;try{aba=window.open('','_blank');if(aba){aba.opener=null;aba.document.title='Abrindo o seu plano...';aba.document.body.innerHTML='<p style="font-family:sans-serif;padding:24px;color:#555">Abrindo o seu plano...</p>';}}catch(x){}var abrir=function(url){if(aba&&!aba.closed){aba.location.href=url;}else{location.href=url;}};var aviso=document.getElementById('aviso-download');aviso.textContent='Verificando o seu acesso...';api('POST','downloadPlano',{a:a,tipo:tipo}).then(function(d){if(!d||!d.ok||!d.url)throw Error((d&&d.erro)||'acesso');var u=new URL(d.url);if(u.protocol!=='https:')throw Error('url');aviso.textContent='';abrir(u.href);}).catch(function(e){if(tipo==='livro'&&L.livro&&/^https:\/\//.test(L.livro)&&String(e&&e.message)!=='acesso_bloqueado'){aviso.textContent='';abrir(L.livro);return;}if(aba&&!aba.closed)aba.close();aviso.textContent=String(e&&e.message)==='acesso_bloqueado'?'Este acesso não está mais ativo. Fale com a gente pelo WhatsApp.':'Não conseguimos liberar este arquivo agora. Confira seu acesso ou tente novamente.';}).finally(function(){b.disabled=false;});};});
  }

  // ---------- cliques gerais ----------
  app.addEventListener('click', function (ev) {
    var vid = ev.target.closest('.bloco .video video');
    if (vid && !vid.controls) { vid.controls = true; var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); return; }
    var v = ev.target.closest('[data-voltar]');
    if (v && voltarPara) return voltarPara();
    var ir = ev.target.closest('[data-ir]');
    if (ir) frase(Number(ir.dataset.ir));
  });

  // ---------- começo ----------
  if (!a) return msg('Não encontramos este acesso. Confira o link que chegou no seu e-mail.');
  tentar(function () { return api('GET', 'completo', { a: a }); }, 3).then(function (r) {
    if (!r || !r.ok) return msg('Não encontramos este acesso. Confira o link que chegou no seu e-mail.');
    estado.nome = r.nome || ''; estado.variante = r.variante || ''; estado.links = Object.assign({}, r);
    if (r.feito && r.resultado) { estado.links = r; estado.resultado = r.resultado; return resultado(); }
    recuperar();
    var falta = estado.respostas.indexOf(null);
    if (falta > 0) frase(falta); // continua de onde parou
    else if (falta === -1) final();
    else inicio();
  }).catch(function () {
    msg('Não conseguimos abrir o seu teste agora. Confira a sua internet e abra o link de novo.');
  });
})();
