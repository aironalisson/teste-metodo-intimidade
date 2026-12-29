/* Teste grátis "Por que dói amar?" (v2, versões feminina e masculina). Método Intimidade.
   O resultado é calculado no servidor do Wix; aqui só ficam as telas. */
(function () {
  'use strict';

  var API = 'https://www.metodointimidade.com.br/_functions/';
  var PIXEL = '901077246011978';
  // Versão do teste: ?publico=f|m vem do anúncio; sem isso, ela escolhe na capa (não adivinhamos).
  var variante = (new URLSearchParams(location.search).get('publico') || '').toLowerCase();
  if (variante !== 'f' && variante !== 'm') { try { variante = sessionStorage.getItem('teste_variante') || ''; } catch (e) { variante = ''; } }
  if (variante !== 'f' && variante !== 'm') variante = '';
  var T = variante ? window.QUIZ2[variante] : null;
  // Anúncio feminino ou masculino (?publico=f|m no link): sem capa, abre direto na 1ª pergunta. O neutro continua com a capa.
  var semCapa = /^[fm]$/.test((new URLSearchParams(location.search).get('publico') || '').toLowerCase()) && !!T;
  function escolherVariante(v) {
    variante = v; T = window.QUIZ2[v];
    try { sessionStorage.setItem('teste_variante', v); } catch (e) { /* ignora */ }
  }
  var app = document.getElementById('app');

  // ---------- sessão, UTMs e cookies da Meta ----------
  function novoId() {
    var a = new Uint8Array(12);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function lerSessao(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function gravarSessao(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* ignora */ } }

  var sessao = lerSessao('teste_sessao') || novoId();
  gravarSessao('teste_sessao', sessao);

  var origem = {};
  try { origem = JSON.parse(lerSessao('teste_origem') || '{}'); } catch (e) { origem = {}; }
  var q = new URLSearchParams(location.search);
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].forEach(function (k) {
    if (q.get(k)) origem[k] = q.get(k).slice(0, 300);
  });
  gravarSessao('teste_origem', JSON.stringify(origem));

  function cookie(nome) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + nome + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : '';
  }

  // ---------- Pixel da Meta (carrega depois da 1ª tela) ----------
  function carregarPixel() {
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', PIXEL);
    window.fbq('track', 'PageView');
  }

  // ---------- funil (painel): onde ela para ----------
  function marcar(etapa) {
    var corpo = JSON.stringify({
      sessao: sessao, etapa: etapa, trilha: estado.trilha || '', variante: variante,
      utm_source: origem.utm_source || '', utm_campaign: origem.utm_campaign || '',
      utm_content: origem.utm_content || '', fbclid: origem.fbclid || ''
    });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(API + 'funilb', new Blob([corpo], { type: 'text/plain' }))) return;
    } catch (e) { /* tenta pelo fetch */ }
    try { fetch(API + 'funilb', { method: 'POST', body: corpo, headers: { 'Content-Type': 'text/plain' }, keepalive: true, mode: 'cors' }); } catch (e) { /* estatística: ignora */ }
  }

  // ---------- estado ----------
  var estado = { tela: 'capa', trilha: '', entrada: '', respostas: [], ordem: {} };

  // ---------- medição (painel): tempo ativo por tela, sem respostas ----------
  var tempoPasso = {}, vistos = {};
  function visto(passo) {
    if (vistos[passo] || !window.eventoMedicao) return;
    vistos[passo] = true;
    window.eventoMedicao(sessao, 'pergunta_vista', { passo: passo });
  }
  if (window.medirPagina) window.medirPagina(sessao, 'teste', function () {
    var partes = [];
    Object.keys(tempoPasso).forEach(function (k) { partes.push(k + ':' + tempoPasso[k]); });
    return { passos: partes.join(',').slice(0, 80) };
  }, function () {
    var k = estado.tela === 'transicao' ? 9 : (estado.passo || 0);
    tempoPasso[k] = (tempoPasso[k] || 0) + 1;
  });
  var transicao=0, travado=false;

  function embaralhar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function perguntasDaTrilha() { return T.trilhas[estado.trilha] || []; }

  // ---------- desenho ----------
  var CHECK = '<svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-8.5" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var MARCA = '<div class="marca"><svg width="34" height="22" viewBox="0 0 46 28" aria-hidden="true"><circle cx="16" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/><circle cx="30" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/></svg><span>MÉTODO INTIMIDADE</span></div>';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function topo(numero, voltar) {
    var pct = Math.round((numero / 8) * 100);
    return '<div class="topo"><div class="topo-linha">' +
      (voltar ? '<button type="button" class="voltar" data-voltar>‹ Voltar</button>' : '<span></span>') +
      '<span class="contador">' + numero + ' de 8</span></div>' +
      '<div class="barra" aria-hidden="true"><i style="width:' + pct + '%"></i></div></div>';
  }

  function imagem(r) {
    return '<img class="foto" src="img/' + esc(r.img) + '" alt="" width="180" height="150" loading="eager" decoding="async">';
  }

  var CAPA_IMG = {
    f: '<img class="capa-img" src="img/capa-720.webp" srcset="img/capa.webp 360w, img/capa-720.webp 720w" sizes="(max-width:430px) 100vw, 400px" alt="Mulher sentada no chão do quarto, encostada na cama, pensativa" width="720" height="720" fetchpriority="high">',
    m: '<img class="capa-img" src="img/v2-m-p1-1.webp" alt="Homem pensativo" width="360" height="360" fetchpriority="high">'
  };
  function capa() {
    var rodape = '<p class="rodape">Por Airon Pereira, autor de Como faço você me amar? E criador do Método Intimidade.<br><a href="https://www.metodointimidade.com.br/pol%C3%ADtica-de-privacidade" target="_blank" rel="noopener">Política de privacidade</a></p>';
    var textos = '<div style="display:flex;flex-direction:column;gap:10px"><span class="selo">TESTE GRATUITO</span>' +
      '<h1>Por que dói amar?</h1>' +
      '<p class="sub">Quando as coisas não vão bem na vida amorosa, algumas perguntas não saem da cabeça.</p>' +
      '<p class="sub">Responda 8 perguntas e comece a compreender melhor o que te machuca.</p></div>';
    if (variante) {
      app.innerHTML = '<section class="tela capa">' + MARCA + CAPA_IMG[variante] + textos +
        '<button type="button" class="botao" data-comecar>QUERO ENCONTRAR RESPOSTAS</button><p class="rodape">Cerca de 4 minutos</p>' + rodape + '</section>';
      preCarregar(T.entrada.respostas);
      return;
    }
    // anúncios neutros: a escolha é a própria foto da capa (ela se reconhece e já começa)
    app.innerHTML = '<section class="tela capa escolha">' + MARCA + textos +
      '<p class="chamada-escolha">Quero falar com você do jeito certo. Me conta:</p>' +
      '<div class="grade escolha-grade">' +
      '<button type="button" class="opcao" data-comecar="f"><img class="foto" src="img/capa.webp" alt="" width="180" height="180"><span class="txt">Sou mulher</span></button>' +
      '<button type="button" class="opcao" data-comecar="m"><img class="foto" src="img/v2-m-p1-1.webp" alt="" width="180" height="180"><span class="txt">Sou homem</span></button>' +
      '</div><p class="rodape">Cerca de 4 minutos</p>' + rodape + '</section>';
  }

  // passo 1 = entrada; passos 2..8 = perguntas 1..7 da trilha
  // Faz a pergunta caber na tela do celular sem rolar: primeiro compacta textos e
  // espaços, depois diminui as fotos (ou as frases) só o quanto for preciso.
  function sobra() { var t = app.querySelector('.tela.pergunta'); return t ? t.scrollHeight - window.innerHeight : 0; }
  function encaixar() {
    var tela = app.querySelector('.tela.pergunta');
    if (!tela) return;
    tela.classList.remove('apertado', 'apertado2');
    Array.prototype.forEach.call(tela.querySelectorAll('.opcao .foto,.opcao .cena'), function (f) { f.style.height = ''; });
    // Primeiro diminui as fotos; só depois, se ainda não couber, diminui um pouco as letras.
    function fotosMenores(min) {
      var fotos = tela.querySelectorAll('.opcao .foto,.opcao .cena');
      if (!fotos.length || sobra() <= 0) return;
      var atual = fotos[0].getBoundingClientRect().height;
      var nova = Math.max(min, Math.floor(atual - Math.ceil(sobra() / 2)) - 2);
      Array.prototype.forEach.call(fotos, function (f) { f.style.height = nova + 'px'; });
    }
    if (sobra() <= 0) return;
    fotosMenores(96);
    if (sobra() <= 0) return;
    tela.classList.add('apertado');
    fotosMenores(64);
    if (sobra() > 0) tela.classList.add('apertado2');
  }
  window.addEventListener('resize', function () { if (estado.tela === 'pergunta') encaixar(); });

  function pergunta(passo, comentario) {
    var p, respostas, ehEntrada = passo === 1;
    if (ehEntrada) { p = T.entrada; respostas = p.respostas; }
    else {
      p = perguntasDaTrilha()[passo - 2];
      if (!estado.ordem[p.id]) estado.ordem[p.id] = p.fixa ? p.respostas.slice() : embaralhar(p.respostas);
      respostas = estado.ordem[p.id];
    }
    if (!ehEntrada && p.intro) comentario = null; // a frase de cima já faz a ponte
    var escolhida = ehEntrada ? estado.entrada : estado.respostas[passo - 2];
    var ehFrase = respostas[0] && respostas[0].frase;
    var h = '<section class="tela pergunta">' + topo(passo, !(semCapa && passo === 1)) + (comentario ? '<div class="comentario-quiz" role="status">' + realce(comentario) + '</div>' : '') + '<div id="nova-pergunta" style="display:flex;flex-direction:column;gap:16px"' + (comentario ? ' hidden' : '') + '>' +
      '<div style="display:flex;flex-direction:column;gap:8px;margin-top:4px">' + (introDe(p) ? '<p class="intro-q">' + esc(introDe(p)) + '</p>' : '') + '<h1>' + esc(p.pergunta) + '</h1>' +
      (p.subtitulo ? '<p class="sub" style="font-size:16px">' + esc(p.subtitulo) + '</p>' : '') + '</div>';
    if (ehFrase) {
      h += '<div class="frases">' + respostas.map(function (r) {
        return '<button type="button" class="frase' + (escolhida === r.id ? ' marcada' : '') + (r.simples ? ' simples' : '') + '" data-resp="' + esc(r.id) + '">' + (r.simples ? esc(r.texto) : '“' + esc(r.texto) + '”') + '<span class="check">' + CHECK + '</span></button>';
      }).join('') + '</div>';
    } else {
      h += '<div class="grade">' + respostas.map(function (r) {
        return '<button type="button" class="opcao' + (escolhida === r.id ? ' marcada' : '') + '" data-resp="' + esc(r.id) + '">' + imagem(r) +
          '<span class="txt">' + esc(r.texto) + '</span><span class="check">' + CHECK + '</span></button>';
      }).join('') + '</div>';
    }
    h += '</div><div class="cresce"></div><p class="rodape" style="font-size:15px">Suas respostas ficam só entre nós.' + (semCapa && passo === 1 ? '<br><a href="https://www.metodointimidade.com.br/pol%C3%ADtica-de-privacidade" target="_blank" rel="noopener" style="font-size:13px;color:inherit">Política de privacidade</a>' : '') + '</p></section>';
    app.innerHTML = h;
    var bloco=document.getElementById('nova-pergunta');
    if(comentario){bloco.hidden=false;bloco.style.visibility='hidden';bloco.style.display='flex';encaixar();bloco.style.display='none';bloco.style.visibility='';var t=++transicao;setTimeout(function(){if(t!==transicao)return;bloco.hidden=false;bloco.style.display='flex';bloco.classList.add('aparece-quiz');encaixar();travado=false;},2000);}else{travado=false;encaixar();}
    ligarFotos();
    // já baixa as imagens da próxima pergunta
    var prox = ehEntrada ? null : perguntasDaTrilha()[passo - 1];
    if (prox) preCarregar(prox.respostas);
    window.scrollTo(0, 0);
  }

  // texto curto acima da pergunta, que depende de uma resposta anterior (ex.: p7 olha a p6)
  function introDe(p) {
    if (!p.intro) return '';
    for (var i = 0; i < estado.respostas.length; i++) if (p.intro[estado.respostas[i]]) return p.intro[estado.respostas[i]];
    return p.intro.padrao || '';
  }
  // respostas que voltam para a pessoa no resultado (só neste aparelho; nada disso vai para anúncios)
  function guardarEspelho(s) {
    var e = {}, perg = perguntasDaTrilha();
    estado.respostas.forEach(function (id, k) {
      var q = perg[k]; if (!q) return;
      var r = q.respostas.filter(function (x) { return x.id === id; })[0]; if (!r) return;
      var n = q.id.split('-').pop();
      if (n === 'p2') e.tempo = r.espelho; else if (n === 'p5') e.custou = r.espelho; else if (n === 'p7') e.futuro = r.espelho; else if (n === 'p8') e.sim = /-1$/.test(id);
    });
    try { localStorage.setItem('r17-esp-' + s, JSON.stringify(e)); } catch (x) { /* ignora */ }
  }

  function ligarFotos() {
    Array.prototype.forEach.call(app.querySelectorAll('img.foto'), function (img) {
      img.addEventListener('error', function () {
        var d = document.createElement('span');
        d.className = 'cena';
        img.replaceWith(d);
      }, { once: true });
    });
  }
  function preCarregar(lista) {
    (lista || []).forEach(function (r) { if (r.img) { var i = new Image(); i.decoding = 'async'; i.src = 'img/' + r.img; } });
  }

  function realce(s){var parts=String(s).match(/[^.!?]+[.!?]+\s*|[^.!?]+$/g)||[s];var last=parts.pop();return esc(parts.join(''))+'<strong>'+esc(last)+'</strong>';}
  var LINHAS = [];
  function analisando() {
    estado.tela='transicao';travado=true;visto(9);
    app.innerHTML='<section class="tela analise">'+MARCA+'<div class="cresce"></div><h1>Agora entendo melhor o que você está vivendo.</h1><p class="sub">Pelas suas respostas, consegui entender o que mais te machuca no amor e o que você gostaria de mudar.</p><p class="sub">Quero te mostrar por onde começar para que sua história não precise continuar sendo a mesma.</p><button type="button" class="botao" id="ver-resultado" style="visibility:hidden">QUERO VER MEU RESULTADO</button><p class="aviso" id="aviso"></p><div class="cresce"></div></section>';
    var t=++transicao;setTimeout(function(){if(t!==transicao)return;var b=document.getElementById('ver-resultado');if(!b)return;b.style.visibility='visible';b.classList.add('aparece-quiz');b.onclick=enviar;travado=false;},2000);window.scrollTo(0,0);
  }
  function icone(feito) {
    return feito
      ? '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#C9A84C"/><path d="M5.5 10.5l3 3 6-6.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="none" stroke="#E8E1D6" stroke-width="3"/></svg>';
  }

  // Sem formulário: o teste vai direto para o resultado (nome e WhatsApp só na compra, pela Hubla)
  function enviar() {
    var botao = document.getElementById('ver-resultado');
    if (!botao || botao.disabled) return;
    var aviso = document.getElementById('aviso');
    botao.disabled = true; botao.textContent = 'Abrindo o seu resultado...'; aviso.classList.remove('on');

    var dados = {
      evento: 'teste_gratuito_concluido', versao: 'v2', variante: variante, sessao: sessao, data_hora: new Date().toISOString(),
      trilha: estado.trilha, resposta_entrada: estado.entrada, respostas: estado.respostas.slice(),
      utm_source: origem.utm_source || '', utm_medium: origem.utm_medium || '', utm_campaign: origem.utm_campaign || '',
      utm_content: origem.utm_content || '', utm_term: origem.utm_term || '', fbclid: origem.fbclid || '',
      fbp: cookie('_fbp'), fbc: cookie('_fbc')
    };
    try { localStorage.setItem('teste_pendente', JSON.stringify(dados)); } catch (e) { /* ignora */ }
    guardarEspelho(sessao);
    

    var tentativa = 0;
    (function tentar() {
      tentativa++;
      fetch(API + 'teste', { method: 'POST', body: JSON.stringify(dados), headers: { 'Content-Type': 'text/plain' }, mode: 'cors' })
        .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); })
        .then(function (res) {
          if (res.j && res.j.ok && res.j.url) {
            try { localStorage.removeItem('teste_pendente'); } catch (e) { /* ignora */ }
            // abre o resultado aqui mesmo (mais rápido), com os dados que o servidor confirmou
            var u = new URL(res.j.url);
            u.searchParams.set('trilha',estado.trilha);
            u.searchParams.set('v','3');
            u.searchParams.set('publico',variante);
            Object.keys(origem).forEach(function(k){if(origem[k])u.searchParams.set(k,origem[k]);});
            try{sessionStorage.setItem('oam-trilha-'+(u.searchParams.get('s')||sessao),estado.trilha);}catch(e){}
            location.href = '/resultado/' + u.search;
          } else if (res.status === 400) {
            botao.disabled = false; botao.textContent = 'QUERO VER MEU RESULTADO';
            aviso.textContent = 'Não conseguimos abrir o seu resultado. Toque de novo.'; aviso.classList.add('on');
          } else { throw new Error('servidor'); }
        })
        .catch(function () {
          if (tentativa < 3) return setTimeout(tentar, 800 * tentativa);
          botao.disabled = false; botao.textContent = 'Tentar de novo';
          aviso.textContent = 'Não conseguimos abrir o seu resultado agora. Confira a sua internet e toque de novo.';
          aviso.classList.add('on');
        });
    })();
  }

  // ---------- navegação ----------
  function ir(passo, comentario) {
    ++transicao;travado=false;estado.passo = passo;
    if (passo === 0) { estado.tela = 'capa'; capa(); }
    else if (passo <= 8) { estado.tela = 'pergunta'; pergunta(passo, comentario); visto(passo); }
    else analisando();
    try { history.replaceState({ passo: passo }, ''); } catch (e) { /* ignora */ }
  }

  app.addEventListener('click', function (ev) {
    var alvo = ev.target.closest('[data-comecar],[data-voltar],[data-resp]');
    if (!alvo) return;
    if(travado && !alvo.hasAttribute('data-voltar'))return;
    if (alvo.hasAttribute('data-comecar')) { var esc0 = alvo.getAttribute('data-comecar'); if (esc0 === 'f' || esc0 === 'm') escolherVariante(esc0); if (!T) return; if (!vistos.inicio && window.eventoMedicao) { vistos.inicio = true; window.eventoMedicao(sessao, 'quiz_inicio', {}); } ir(1); return; }
    if (alvo.hasAttribute('data-voltar')) {
      var p = estado.passo;
      if (p === 1) { estado.entrada = ''; ir(0); }
      else { estado.respostas.length = Math.max(0, p - 3); ir(p - 1); }
      return;
    }
    travado=true;
    var id = alvo.getAttribute('data-resp');
    var passo = estado.passo;
    var lista=passo===1?T.entrada.respostas:perguntasDaTrilha()[passo-2].respostas;var selecionada=lista.find(function(x){return x.id===id;});if(!selecionada){travado=false;return;}
    Array.prototype.forEach.call(app.querySelectorAll('[data-resp]'), function (b) { b.classList.toggle('marcada', b === alvo); });
    if (passo === 1) {
      var r = T.entrada.respostas.filter(function (x) { return x.id === id; })[0];
      if (estado.trilha && estado.trilha !== r.rota) { estado.respostas = []; estado.ordem = {}; }
      estado.entrada = id; estado.trilha = r.rota;
    } else {
      estado.respostas[passo - 2] = id;
      estado.respostas.length = passo - 1;
    }
    marcar(passo);
    var t=++transicao;setTimeout(function () { if(t===transicao)ir(passo + 1, selecionada.comentario); }, 220);
  });

  // ---------- início ----------
  marcar(0);
  if (semCapa) {
    if (window.eventoMedicao) { vistos.inicio = true; window.eventoMedicao(sessao, 'quiz_inicio', {}); }
    ir(1);
  } else {
    ir(0);
  }
  if ('requestIdleCallback' in window) requestIdleCallback(carregarPixel, { timeout: 1500 }); else setTimeout(carregarPixel, 600);
})();

