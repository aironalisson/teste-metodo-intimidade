/* Medição do funil (painel): página vista e tempo ativo.
   Não envia respostas, nome, telefone nem nada pessoal.
   Tempo ativo = aba visível e alguém mexeu na página nos últimos 2 minutos
   (ou um vídeo está tocando). Envia o total acumulado a cada 60 s e ao sair. */
(function () {
  'use strict';
  var API = 'https://www.metodointimidade.com.br/_functions/';
  var ativo = null;

  // Identificador pseudônimo do aparelho (aleatório, sem dado pessoal)
  window.visitante = function () {
    try {
      var v = localStorage.getItem('funilb-v');
      if (!v) {
        var a = new Uint8Array(8);
        (window.crypto || window.msCrypto).getRandomValues(a);
        v = Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        localStorage.setItem('funilb-v', v);
      }
      return v;
    } catch (e) { return ''; }
  };

  window.eventoMedicao = function (s, nome, dados) {
    if (!s) return;
    var corpo = JSON.stringify({ sessao: s, event: nome, dados: dados || {}, versao: 2 });
    try { if (navigator.sendBeacon && navigator.sendBeacon(API + 'funilv2', new Blob([corpo], { type: 'text/plain' }))) return; } catch (e) { /* segue */ }
    try { fetch(API + 'funilv2', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: corpo, keepalive: true }).catch(function () {}); } catch (e) { /* ignora */ }
  };

  // Começa a medir a página. extra(): campos a mais no envio. aoContar(): chamado a cada segundo ativo.
  window.medirPagina = function (s, pagina, extra, aoContar) {
    if (!s || ativo) return ativo;
    var seg = 0, enviado = 0, mexeu = Date.now();
    window.eventoMedicao(s, 'pagina_vista', { pagina: pagina, v: window.visitante() });
    ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove'].forEach(function (t) {
      window.addEventListener(t, function () { mexeu = Date.now(); }, { passive: true });
    });
    function tocando() {
      return Array.prototype.some.call(document.querySelectorAll('video'), function (v) { return !v.paused && !v.ended; });
    }
    setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - mexeu > 120000 && !tocando()) return;
      seg++;
      if (aoContar) aoContar();
    }, 1000);
    function enviar() {
      if (seg < 1 || seg === enviado) return;
      enviado = seg;
      var d = { pagina: pagina, seg: seg, v: window.visitante() };
      if (extra) { var x = extra(); for (var k in x) d[k] = x[k]; }
      window.eventoMedicao(s, 'tempo_ativo', d);
    }
    setInterval(enviar, 60000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') enviar(); });
    window.addEventListener('pagehide', enviar);
    ativo = { enviar: enviar };
    return ativo;
  };
})();
