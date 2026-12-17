/* Resultado R17 (guia de 17/12/2026): resposta primeiro, convite para a aula ao vivo em grupo.
   Sem venda nesta página. Usa window.R17_TEXTOS (resultado17-textos.js).
   Resultado17.montar(root, {v, k, s, previa, agora, aoEvento, salvar, p}) */
(function () {
  'use strict';
  var T = window.R17_TEXTOS, C = window.CONFIG || {};
  var AULA = 'Como encontrar um amor verdadeiro?';
  // Agenda proposta por Airon (horário de Brasília). 0 = domingo.
  var AGENDA = { 1: 12, 2: 14, 3: 13, 4: 21, 5: 10 };
  var PAUSAS = ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01'];
  var FECHA_MIN = 30, MOSTRAR = 5, DURACAO_MIN = 60;
  var DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  var DIAS_CURTO = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  var BRT = -3; // Brasília, sem horário de verão

  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  // "Relógio de Brasília": um Date cujos campos UTC são a hora local de Brasília.
  function brt(d) { return new Date(d.getTime() + BRT * 3600e3); }
  function chaveDia(b) { return b.getUTCFullYear() + '-' + pad(b.getUTCMonth() + 1) + '-' + pad(b.getUTCDate()); }
  function hora(h) { return h + 'h'; }
  function dataCurta(b) { return pad(b.getUTCDate()) + '/' + pad(b.getUTCMonth() + 1); }

  function proximasAulas(agora) {
    var lista = [], hoje = brt(agora), base = Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth(), hoje.getUTCDate());
    for (var i = 0; i < 21 && lista.length < MOSTRAR; i++) {
      var dia = new Date(base + i * 864e5), h = AGENDA[dia.getUTCDay()];
      if (h == null || PAUSAS.indexOf(chaveDia(dia)) >= 0) continue;
      var inicio = new Date(base + i * 864e5 + (h - BRT) * 3600e3); // UTC real
      if (inicio.getTime() - FECHA_MIN * 60e3 <= agora.getTime()) continue;
      lista.push({ id: chaveDia(dia) + 'T' + pad(h) + ':00-03:00', inicio: inicio, offset: i, h: h, dia: dia });
    }
    return lista;
  }
  function rotulo(a) {
    var quando = a.offset === 0 ? 'Hoje' : a.offset === 1 ? 'Amanhã' : DIAS_CURTO[a.dia.getUTCDay()];
    return quando + ', ' + dataCurta(a.dia) + ', às ' + hora(a.h);
  }
  function escolhidaTexto(a) {
    var quando = a.offset === 0 ? 'hoje' : a.offset === 1 ? 'amanhã' : DIAS[a.dia.getUTCDay()];
    return 'Você escolheu ' + quando + ', ' + dataCurta(a.dia) + ', às ' + hora(a.h) + '. Horário de Brasília.';
  }
  function ics(a) {
    function f(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
    var fim = new Date(a.inicio.getTime() + DURACAO_MIN * 60e3);
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Metodo Intimidade//Aula//PT', 'BEGIN:VEVENT',
      'UID:aula-' + f(a.inicio) + '@metodointimidade.com.br', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(a.inicio), 'DTEND:' + f(fim),
      'SUMMARY:Aula ao vivo com Airon: ' + AULA, 'DESCRIPTION:O link da aula chega no grupo do WhatsApp. Abra o grupo no horário da aula.',
      'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:A aula começa em 15 minutos', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(txt);
  }

  function html(v, k, o) {
    var d = T[v][k], rotaB = k.charAt(0) === 'B';
    var depo = C.depoimentosAutorizados === false ? '' :
      '<section class="r17-relatos"><h2>O que dizem sobre o Airon</h2>' +
      '<figure><blockquote>“Foi libertador.”</blockquote><figcaption>Após uma live do Airon</figcaption></figure>' +
      (rotaB ? '<figure><blockquote>“Podemos recomeçar.”</blockquote><figcaption>Após uma conversa com o Airon</figcaption></figure>' : '') +
      '</section>';
    return '' +
      '<header class="r17-topo"><span class="r17-marca"><svg width="30" height="19" viewBox="0 0 46 28" aria-hidden="true"><circle cx="16" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/><circle cx="30" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/></svg>Método Intimidade</span><span class="r17-privado"><svg class="r17-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="currentColor"/></svg>Resultado privado</span></header>' +
      '<section class="r17-resposta" aria-labelledby="r17-titulo">' +
        '<div class="r17-texto">' +
          '<p class="r17-sobre">Seu resultado</p>' +
          '<h1 id="r17-titulo">' + esc(d.titulo) + '</h1>' +
          '<p class="r17-resumo">' + esc(d.resumo) + '</p>' +
          '<p class="r17-frase">' + esc(d.frase) + '</p>' +
          '<p class="r17-sigilo"><svg class="r17-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="currentColor"/></svg>Este resultado é só seu. Ele abre apenas pelo seu link.</p>' +
        '</div>' +
        '<figure class="r17-cena"><img src="' + esc(o.base + d.img) + '" alt="" width="360" height="360" decoding="async" onerror="this.parentNode.remove()"></figure>' +
      '</section>' +
      '<section class="r17-aula" id="r17-aula" aria-labelledby="r17-aula-titulo">' +
        '<p class="r17-selo"><span class="r17-pulso"></span>Aula gratuita ao vivo</p>' +
        '<h2 id="r17-aula-titulo">' + AULA + '</h2>' +
        (rotaB ? '<p class="r17-rotab">Essa aula também é pra quem já está com alguém.</p>' : '') +
        '<p class="r17-convite">' + esc(d.aula) + '</p>' +
        '<p class="r17-airon"><img src="' + esc(o.base) + 'img/r14-airon.webp" alt="" width="56" height="56"><span><strong>Com Airon Pereira</strong>Criador do Método Intimidade</span></p>' +
        '<ul class="r17-garantias"><li><svg class="r17-ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#C9A84C"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#1A1714" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Grátis, ao vivo e online</li><li><svg class="r17-ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#C9A84C"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#1A1714" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Ninguém precisa contar a própria história</li><li><svg class="r17-ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#C9A84C"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#1A1714" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Você escolhe o dia que for melhor</li></ul>' +
        '<div class="r17-agenda" id="r17-agenda" aria-live="polite"></div>' +
      '</section>' +
      '<details class="r17-mais" id="r17-mais"><summary>Entender mais do meu resultado</summary>' +
        '<div class="r17-mais-corpo"><p>' + esc(d.texto) + '</p><p class="r17-pergunta">' + esc(d.pergunta) + '</p></div>' +
      '</details>' +
      depo +
      '<section class="r17-passos"><h2>Como participar</h2><ol>' +
        '<li><strong>Escolha seu horário.</strong> Veja qual dia é melhor pra você.</li>' +
        '<li><strong>Entre no grupo do WhatsApp.</strong> Vou mandar o link da aula por lá.</li>' +
        '<li><strong>Participe ao vivo.</strong> No dia escolhido, abra o grupo e toque no link.</li>' +
      '</ol><button type="button" class="r17-btn" id="r17-final">Escolher meu horário</button></section>' +
      '<footer class="r17-rodape"><p>A aula é grátis. No fim, vou falar da minha mentoria. Você só entra se quiser.</p>' +
        '<p>O teste ajuda você a pensar sobre sua relação. Ele não dá um diagnóstico.</p>' +
        (o.p ? '<p><a href="/obrigado/?p=' + encodeURIComponent(o.p) + '">Já comprei. Ver meu acesso</a></p>' : '') +
      '</footer>';
  }

  function montar(root, o) {
    o = o || {};
    var v = o.v === 'm' ? 'm' : 'f', k = o.k;
    if (!T || !T[v] || !T[v][k]) return false;
    o.base = o.base || '../';
    var agoraFn = o.agora || function () { return new Date(); };
    var ev = o.aoEvento || function () {};
    var salvar = o.salvar || function () { return Promise.resolve(); };
    root.innerHTML = html(v, k, o);
    var box = root.querySelector('#r17-agenda'), finalBtn = root.querySelector('#r17-final');
    var chave = 'r17-aula-' + (o.s || 'sem');
    var escolha = null, aberto = false, foiAoGrupo = false, aviso = '';
    try { escolha = JSON.parse(localStorage.getItem(chave) || 'null'); } catch (e) {}

    function achar(id) { var l = proximasAulas(agoraFn()); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }

    function desenhar() {
      var lista = proximasAulas(agoraFn()), atual = escolha && achar(escolha.id);
      if (escolha && !atual) { escolha = null; aviso = 'Esse horário já passou. Escolha outro.'; try { localStorage.removeItem(chave); } catch (e) {} }
      var h = aviso ? '<p class="r17-aviso" role="alert">' + esc(aviso) + '</p>' : '';
      if (atual && !aberto) {
        h += '<p class="r17-escolhido">' + esc(escolhidaTexto(atual)) + '</p>' +
          (foiAoGrupo ? '<p class="r17-proximo">Confira se você entrou no grupo. É lá que vou mandar o link da aula.</p>'
            : '<p class="r17-proximo">Agora entre no grupo do WhatsApp. Vou mandar o link da aula por lá.</p>') +
          '<a class="r17-btn r17-zap" id="r17-grupo" href="' + esc(C.grupoAula || '#') + '" target="_blank" rel="noopener">Entrar no grupo do WhatsApp</a>' +
          '<p class="r17-menores"><button type="button" class="r17-link" id="r17-trocar">Trocar horário</button>' +
          '<a class="r17-link" id="r17-ics" href="' + ics(atual) + '" download="aula-metodo-intimidade.ics">Salvar na agenda</a></p>';
        finalBtn.textContent = 'Ver meu horário';
      } else if (aberto) {
        if (!lista.length) h += '<p class="r17-vazio">Ainda não há horários disponíveis. Volte mais tarde.</p>';
        else h += '<p class="r17-pergunta-agenda">Escolha o dia e o horário</p><p class="r17-fuso">Horário de Brasília</p><ul class="r17-opcoes">' +
          lista.map(function (a) { return '<li><button type="button" class="r17-opcao' + (atual && atual.id === a.id ? ' on' : '') + '" data-id="' + a.id + '">' + esc(rotulo(a)) + '</button></li>'; }).join('') + '</ul>';
        h += '<button type="button" class="r17-link r17-fechar" id="r17-fechar">Fechar horários</button>';
      } else {
        if (lista.length && lista[0].offset === 0) { var falta = Math.round((lista[0].inicio - agoraFn()) / 60e3); h += '<p class="r17-hoje"><span>Próxima aula</span>Hoje, às ' + hora(lista[0].h) + ' · Horário de Brasília' + (falta < 600 ? '<em>Começa em ' + (falta >= 60 ? Math.floor(falta / 60) + 'h ' : '') + pad(falta % 60) + 'min</em>' : '') + '</p>'; }
        h += '<button type="button" class="r17-btn" id="r17-abrir">Escolher meu horário</button>' +
          '<p class="r17-sob">Online e em grupo. Você pode só ouvir.</p>';
        finalBtn.textContent = 'Escolher meu horário';
      }
      box.innerHTML = h;
      ligar();
    }
    function abrir() { aberto = true; aviso = ''; ev('aula_agenda_aberta', {}); desenhar(); }
    function ligar() {
      var b;
      if ((b = box.querySelector('#r17-abrir'))) b.onclick = abrir;
      if ((b = box.querySelector('#r17-trocar'))) b.onclick = abrir;
      if ((b = box.querySelector('#r17-fechar'))) b.onclick = function () { aberto = false; aviso = ''; desenhar(); };
      if ((b = box.querySelector('#r17-ics'))) b.onclick = function () { ev('aula_calendario_click', { aula: escolha && escolha.id }); };
      if ((b = box.querySelector('#r17-grupo'))) b.onclick = function () { foiAoGrupo = true; ev('grupo_whatsapp_click', { origem: 'resultado', aula: escolha && escolha.id }); setTimeout(desenhar, 300); };
      box.querySelectorAll('.r17-opcao').forEach(function (btn) {
        btn.onclick = function () {
          var id = btn.dataset.id, a = achar(id);
          if (!a) { aviso = 'Esse horário já passou. Escolha outro.'; return desenhar(); }
          box.querySelectorAll('.r17-opcao').forEach(function (x) { x.disabled = true; });
          btn.textContent = 'Salvando...';
          salvar({ aula: id }).then(function () {
            escolha = { id: id }; aberto = false; aviso = '';
            try { localStorage.setItem(chave, JSON.stringify(escolha)); } catch (e) {}
            ev('aula_horario_escolhido', { aula: id });
            desenhar();
          }, function () { aviso = 'Não consegui salvar seu horário. Tente de novo.'; desenhar(); });
        };
      });
    }
    finalBtn.onclick = function () {
      var card = root.querySelector('#r17-aula');
      if (!escolha) aberto = true, ev('aula_agenda_aberta', { origem: 'final' }), desenhar();
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    var mais = root.querySelector('#r17-mais');
    mais.addEventListener('toggle', function () { if (mais.open) ev('resultado_expandido', {}); });
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { ev('aula_convite_visto', {}); obs.disconnect(); } }, { threshold: 0.4 });
      obs.observe(root.querySelector('#r17-aula'));
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden && foiAoGrupo) desenhar(); });
    desenhar();
    ev('resultado_visto', {});
    return true;
  }

  window.Resultado17 = { montar: montar, proximasAulas: proximasAulas, rotulo: rotulo };
})();
