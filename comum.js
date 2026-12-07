/* Funções usadas por todas as páginas do funil */
(function () {
  'use strict';
  var C = window.CONFIG;

  window.$ = function (s) { return document.querySelector(s); };
  window.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  window.parametro = function (k) { return new URLSearchParams(location.search).get(k) || ''; };

  window.MARCA = '<div class="marca"><svg width="30" height="19" viewBox="0 0 46 28" aria-hidden="true"><circle cx="16" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/><circle cx="30" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/></svg><span>MÉTODO INTIMIDADE</span></div>';
  window.ITEM_OK = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#C9A84C"/><path d="M5.5 10.5l3 3 6-6.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // Chamadas ao servidor do Wix (JSON como texto puro: sem "pré-consulta" do navegador)
  window.api = function (metodo, caminho, dados) {
    var url = C.api + caminho;
    var op = { method: metodo, mode: 'cors' };
    if (metodo === 'GET' && dados) url += '?' + new URLSearchParams(dados).toString();
    if (metodo === 'POST') { op.body = JSON.stringify(dados || {}); op.headers = { 'Content-Type': 'text/plain' }; }
    return fetch(url, op).then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); });
  };

  window.etapa = function (sessao, n) {
    if (!sessao) return;
    var corpo = JSON.stringify({ sessao: sessao, etapa: n });
    try { if (navigator.sendBeacon && navigator.sendBeacon(C.api + 'funilb', new Blob([corpo], { type: 'text/plain' }))) return; } catch (e) { /* segue */ }
    try { fetch(C.api + 'funilb', { method: 'POST', body: corpo, headers: { 'Content-Type': 'text/plain' }, keepalive: true }); } catch (e) { /* ignora */ }
  };

  window.cookie = function (nome) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + nome + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : '';
  };

  window.carregarPixel = function () {
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', C.pixel);
    window.fbq('track', 'PageView');
  };
  if ('requestIdleCallback' in window) requestIdleCallback(window.carregarPixel, { timeout: 1500 }); else setTimeout(window.carregarPixel, 600);

  var stripePromessa = null;
  window.carregarStripe = function () {
    if (!stripePromessa) {
      stripePromessa = new Promise(function (ok, erro) {
        var s = document.createElement('script');
        s.src = 'https://js.stripe.com/v3/';
        s.onload = function () { ok(window.Stripe(C.stripePk, { locale: 'pt-BR' })); };
        s.onerror = erro;
        document.head.appendChild(s);
      });
    }
    return stripePromessa;
  };
  window.aparenciaStripe = {
    theme: 'stripe',
    variables: { colorPrimary: '#8A6514', colorText: '#1A1714', colorDanger: '#B3261E', fontFamily: 'Lato, system-ui, sans-serif', borderRadius: '12px', fontSizeBase: '16px' }
  };

  // Espera o pedido ficar "pago" (o Stripe avisa o servidor em segundos)
  window.esperarPago = function (pedido, aoMudar) {
    var n = 0;
    return new Promise(function (ok) {
      (function olhar() {
        n++;
        api('GET', 'pedido', { p: pedido }).then(function (r) {
          if (aoMudar) aoMudar(r);
          if (r.status === 'pago') return ok(r);
          setTimeout(olhar, n < 20 ? 1500 : 4000);
        }).catch(function () { setTimeout(olhar, 3000); });
      })();
    });
  };

  // ---------- Hubla ----------
  window.ehHubla = function () { return C.pagamento === 'hubla'; };
  window.guardarSessao = function (s) { try { if (s) localStorage.setItem('funilb-s', s); } catch (e) { /* ignora */ } };
  window.lerSessao = function () { try { return localStorage.getItem('funilb-s') || ''; } catch (e) { return ''; } };
  // Link do checkout da Hubla levando a sessão do teste grátis (volta no aviso de pagamento) e as UTMs
  window.linkHubla = function (base, s) {
    var u = new URL(base), q = new URLSearchParams(location.search);var orig={};try{orig=JSON.parse(sessionStorage.getItem('teste_origem')||'{}');}catch(e){}
    if (s) u.searchParams.set('sck', s);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].forEach(function (k) { if (q.get(k)||orig[k]) u.searchParams.set(k, q.get(k)||orig[k]); });
    return u.toString();
  };
  // Acha o pedido: pelo ?p= da URL ou, voltando da Hubla, pela sessão guardada no navegador
  window.acharPedido = function (aoEsperar) {
    var p = parametro('p');
    if (p) return Promise.resolve(p);
    var s = parametro('s') || lerSessao();
    if (!s) return Promise.resolve('');
    var n = 0;
    return new Promise(function (ok) {
      (function olhar() {
        n++;
        api('GET', 'pedidoSessao', { s: s }).then(function (r) {
          if (r.ok) return ok(r.p);
          if (aoEsperar) aoEsperar(n);
          if (n > 60) return ok('');
          setTimeout(olhar, n < 20 ? 1500 : 4000);
        }).catch(function () { if (n > 60) return ok(''); setTimeout(olhar, 3000); });
      })();
    });
  };

  // Player de vídeo simples (.mp4). Devolve o elemento <video> ou null.
  window.montarVideo = function (alvo, url, legenda) {
    if (!url) {
      alvo.innerHTML = '<div class="vazio"><svg width="56" height="56" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#FFFFFF"/><path d="M10 8v8l6-4z" fill="#1A1714"/></svg><span>Vídeo em breve</span></div>';
      return null;
    }
    // #t=0.1 faz o iPhone mostrar o primeiro quadro em vez de uma tela preta
    if (!legenda) {
      alvo.innerHTML = '<video controls playsinline preload="metadata" src="' + esc(url) + '#t=0.1"></video>';
      return alvo.querySelector('video');
    }
    // com capa: o primeiro quadro escurecido, o play e a frase por cima; ao tocar, o vídeo começa
    alvo.innerHTML = '<video playsinline preload="metadata" src="' + esc(url) + '#t=0.1"></video>' +
      '<button type="button" class="capa-video"><svg width="72" height="72" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#FFFFFF"/><path d="M10 8v8l6-4z" fill="#1A1714"/></svg><span>' + esc(legenda) + '</span></button>';
    var v = alvo.querySelector('video'), capa = alvo.querySelector('.capa-video');
    capa.addEventListener('click', function () {
      capa.remove(); v.controls = true;
      var tocar = v.play(); if (tocar && tocar.catch) tocar.catch(function () { /* o usuário toca no play do próprio vídeo */ });
    });
    return v;
  };
})();

// Eventos adicionais: contrato a implementar no Wix; não inclui respostas nem telefone.
window.eventoFunilV2=function(s,n,d){if(!s)return;var corpo=JSON.stringify({sessao:s,event:n,dados:d||{},versao:2});try{fetch(window.CONFIG.api+'funilv2',{method:'POST',headers:{'Content-Type':'text/plain'},body:corpo,keepalive:true}).catch(function(){});}catch(e){}};
window.trackVideoV2=function(v,s,n,ab){if(!v)return;var started=false,seen={};function ev(tipo,extra){window.eventoFunilV2(s,'video_'+tipo,Object.assign({video:n,variante:ab||''},extra||{}));}v.addEventListener('play',function(){ev(started?'retomar':'iniciar',{segundo:Math.floor(v.currentTime)});started=true;});v.addEventListener('pause',function(){if(!v.ended)ev('pausar',{segundo:Math.floor(v.currentTime)});});v.addEventListener('timeupdate',function(){if(!isFinite(v.duration)||v.duration<=0)return;var pct=Math.floor(v.currentTime/v.duration*100);[25,50,75,90].forEach(function(p){if(pct>=p&&!seen[p]){seen[p]=true;ev('marco_posicao',{percentual:p});}});});v.addEventListener('ended',function(){ev('fim');});};
// Trechos realmente assistidos (v.played do navegador, sem contar avanço): enviados ao pausar, terminar ou sair
window.trechosVideoV2=function(v,s,n,ab){if(!v||!s)return;var ultimo='';function enviar(){try{var p=v.played,partes=[];for(var i=0;i<p.length;i++){var a=Math.floor(p.start(i)),b=Math.floor(p.end(i));if(b>a)partes.push(a+'-'+b);}var t=partes.join(';');if(!t||t===ultimo)return;ultimo=t;var d={video:n,variante:ab||'',dur:isFinite(v.duration)?Math.round(v.duration):0};for(var j=0;j<4;j++){var pedaco=t.slice(j*78,(j+1)*78);if(pedaco)d['t'+j]=pedaco;}(window.eventoMedicao||window.eventoFunilV2)(s,'video_trechos',d);}catch(e){}}v.addEventListener('pause',enviar);v.addEventListener('ended',enviar);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')enviar();});window.addEventListener('pagehide',enviar);};
(function(){var orig=window.trackVideoV2;window.trackVideoV2=function(v,s,n,ab){orig(v,s,n,ab);window.trechosVideoV2(v,s,n,ab);};})();
