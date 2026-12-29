/* Resultado R17 (guia de 17/12/2026): resposta primeiro, convite para a aula ao vivo em grupo.
   Sem venda nesta página. Usa window.R17_TEXTOS (resultado17-textos.js).
   Resultado17.montar(root, {v, k, s, previa, agora, aoEvento, salvar, p}) */
(function () {
  'use strict';
  var T = window.R17_TEXTOS, C = window.CONFIG || {};
  var AULA = 'Quando o amor dói: o que fazer agora';
  // Agenda proposta por Airon (horário de Brasília). 0 = domingo.
  var AGENDA = { 1: 12, 2: 13, 3: 14, 4: 21, 5: 10 };
  var PAUSAS = ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01'];
  var INICIO = '2027-01-06'; // primeiro encontro: antes disso não oferece horário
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
      if (h == null || PAUSAS.indexOf(chaveDia(dia)) >= 0 || chaveDia(dia) < INICIO) continue;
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
    return 'Seu encontro: ' + quando + ', ' + dataCurta(a.dia) + ', às ' + hora(a.h) + ' (horário de Brasília).';
  }
  function ics(a) {
    function f(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
    var fim = new Date(a.inicio.getTime() + DURACAO_MIN * 60e3);
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Metodo Intimidade//Aula//PT', 'BEGIN:VEVENT',
      'UID:aula-' + f(a.inicio) + '@metodointimidade.com.br', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(a.inicio), 'DTEND:' + f(fim),
      'SUMMARY:' + AULA + ' (encontro ao vivo com Airon)', 'DESCRIPTION:O link do encontro chega no grupo do WhatsApp. Abra o grupo no horário do encontro.',
      'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:O encontro começa em 15 minutos', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(txt);
  }

  // "Eu imagino que esteja difícil": as respostas do quiz voltam para a pessoa e levam ao encontro.
  // e = { tempo, custou, futuro, sim } guardado pelo quiz neste aparelho (pode não existir).
  function dor(v, e) {
    e = e || {};
    var mesma = v === 'm' ? 'mesmo' : 'mesma', b = function (x) { return '<strong>' + esc(x) + '</strong>'; };
    var l1 = e.tempo && e.custou
      ? 'Você está sofrendo por isso ' + b(e.tempo) + '.<br>Essa história já te custou ' + b(e.custou) + '.<br>E talvez você não esteja vendo uma saída.'
      : 'Essa história já te custou muito.<br>E talvez você não esteja vendo uma saída.';
    var fut = e.futuro ? '<br>Você ' + mesma + ' respondeu: ' + b(e.futuro) + '.'
      : (e.futuro === '' ? '<br>Dói tanto que você prefere nem pensar. Eu entendo.' : '');
    var ponte = e.sim === false ? 'Quando você quiser, o encontro é grátis. E você pode só ouvir.'
      : e.sim ? 'Você disse que quer conhecer um caminho. Ele começa aqui.'
      : 'É por isso que eu te convido pro meu encontro ao vivo.';
    return '<section class="r17-dor" aria-labelledby="r17-dor-titulo">' +
      '<h2 id="r17-dor-titulo">Eu imagino que esteja difícil.</h2>' +
      '<p>' + l1 + '</p>' +
      '<p class="r17-dor-saida">A saída existe. E eu posso te mostrar.</p>' +
      '<p>Mas pensa comigo: se você não buscar ajuda agora, como vai estar daqui a um ano?' + fut + '</p>' +
      '<p class="r17-dor-pergunta">Como viver uma história diferente se nada mudar dentro de você?</p>' +
      '<p class="r17-dor-ponte">' + ponte + ' <span aria-hidden="true">↓</span></p>' +
      '</section>';
  }

  function html(v, k, o) {
    var d = T[v][k], rotaB = k.charAt(0) === 'B';
    var depo = C.depoimentosAutorizados === false ? '' :
      '<section class="r17-relatos"><h2>O que falam do Airon</h2>' +
      '<figure><blockquote>“Foi libertador.”</blockquote><figcaption>Depois de uma live do Airon</figcaption></figure>' +
      (rotaB ? '<figure><blockquote>“Podemos recomeçar.”</blockquote><figcaption>Depois de conversar com o Airon</figcaption></figure>' : '') +
      '</section>';
    return '' +
      '<header class="r17-topo"><span class="r17-marca"><svg width="30" height="19" viewBox="0 0 46 28" aria-hidden="true"><circle cx="16" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/><circle cx="30" cy="14" r="11.5" fill="none" stroke="#C9A84C" stroke-width="2.5"/></svg>Método Intimidade</span><span class="r17-privado"><svg class="r17-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="currentColor"/></svg>Resultado privado</span></header>' +
      '<section class="r17-resposta" aria-labelledby="r17-titulo">' +
        '<div class="r17-texto">' +
          '<p class="r17-sobre">Seu resultado</p>' +
          '<h1 id="r17-titulo">' + esc(d.titulo) + '</h1>' +
          '<p class="r17-resumo">' + esc(d.resumo) + '</p>' +
          '<p class="r17-frase">' + esc(d.frase) + '</p>' +
          '<p class="r17-sigilo"><svg class="r17-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="currentColor"/></svg>Este resultado é só seu. Só abre pelo seu link.</p>' +
        '</div>' +
        '<figure class="r17-cena"><img src="' + esc(o.base + d.img) + '" alt="" width="360" height="360" decoding="async" onerror="this.parentNode.remove()"></figure>' +
      '</section>' + dor(v, o.espelho) +
      '<section class="r17-aula" id="r17-aula" aria-labelledby="r17-aula-titulo">' +
        '<p class="r17-selo"><span class="r17-pulso"></span>Encontro gratuito ao vivo</p>' +
        '<h2 id="r17-aula-titulo">' + AULA + '</h2>' +
        (rotaB ? '<p class="r17-rotab">Serve também pra quem está namorando ou casado.</p>' : '') +
        '<p class="r17-convite">' + esc(d.aula) + '</p>' +
        '<p class="r17-airon"><img src="' + esc(o.base) + 'img/r14-airon.webp" alt="" width="56" height="56"><span><strong>Com Airon Pereira</strong>Criador do Método Intimidade</span></p>' +
        '<ul class="r17-garantias"><li><svg class="r17-ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#C9A84C"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#1A1714" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Grátis e ao vivo, pelo celular</li><li><svg class="r17-ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#C9A84C"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#1A1714" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Você não precisa contar sua história</li><li><svg class="r17-ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#C9A84C"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#1A1714" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Você escolhe o melhor dia</li></ul>' +
        '<div class="r17-agenda" id="r17-agenda" aria-live="polite"></div>' +
      '</section>' +
      '<details class="r17-mais" id="r17-mais"><summary>Ler mais sobre o meu resultado</summary>' +
        '<div class="r17-mais-corpo"><p>' + esc(d.texto) + '</p><p class="r17-pergunta">' + esc(d.pergunta) + '</p></div>' +
      '</details>' +
      depo +
      '<section class="r17-passos"><h2>Como participar</h2><ol>' +
        '<li><strong>Escolha o horário.</strong> Veja o melhor dia pra você.</li>' +
        '<li><strong>Entre no grupo do WhatsApp.</strong> O link do encontro chega lá.</li>' +
        '<li><strong>Entre no encontro.</strong> No dia, abra o grupo e toque no link.</li>' +
      '</ol><button type="button" class="r17-btn" id="r17-final">Quero participar</button></section>' +
      '<footer class="r17-rodape"><p>O encontro é grátis. No final, vou falar da minha mentoria. Só entra quem quiser.</p>' +
        '<p>O teste ajuda você a pensar na sua relação. Ele não é um diagnóstico.</p>' +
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
    var escolha = null, aberto = false, foiAoGrupo = false, aviso = '', pendente = null, contato = null;
    try { contato = JSON.parse(localStorage.getItem('r17-contato') || 'null'); } catch (e) {}
    try { escolha = JSON.parse(localStorage.getItem(chave) || 'null'); } catch (e) {}

    function achar(id) { var l = proximasAulas(agoraFn()); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }

    function desenhar() {
      var lista = proximasAulas(agoraFn()), atual = escolha && achar(escolha.id);
      if (escolha && !atual) { escolha = null; aviso = 'Esse horário já passou. Escolha outro.'; try { localStorage.removeItem(chave); } catch (e) {} }
      var h = aviso ? '<p class="r17-aviso" role="alert">' + esc(aviso) + '</p>' : '';
      if (pendente) {
        h += '<p class="r17-escolhido">' + esc(escolhidaTexto(pendente)) + '</p>' +
          '<form class="r17-form" id="r17-form" novalidate>' +
          '<label for="r17-nome">Seu nome</label><input id="r17-nome" name="nome" autocomplete="given-name" maxlength="60" required>' +
          '<label for="r17-zap">Seu WhatsApp com DDD</label><input id="r17-zap" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="(11) 91234-5678" maxlength="20" required>' +
          '<button type="submit" class="r17-btn" id="r17-confirmar">Confirmar meu horário</button>' +
          '<p class="r17-sob">Vou te mandar o aviso do encontro no seu WhatsApp.</p>' +
          '</form><button type="button" class="r17-link r17-fechar" id="r17-outro">Escolher outro horário</button>';
      } else if (atual && !aberto) {
        h += '<p class="r17-escolhido">' + esc(escolhidaTexto(atual)) + '</p>' +
          (foiAoGrupo ? '<p class="r17-proximo">Você entrou no grupo? O link do encontro chega lá.</p>'
            : '<p class="r17-proximo">Agora entre no grupo do WhatsApp. O link do encontro chega lá.</p>') +
          '<a class="r17-btn r17-zap" id="r17-grupo" href="' + esc(C.grupoAula || '#') + '" target="_blank" rel="noopener">Entrar no grupo do WhatsApp</a>' +
          '<p class="r17-menores"><button type="button" class="r17-link" id="r17-trocar">Trocar horário</button>' +
          '<a class="r17-link" id="r17-ics" href="' + ics(atual) + '" download="encontro-metodo-intimidade.ics">Salvar na agenda</a></p>';
        finalBtn.textContent = 'Ver meu horário';
      } else if (aberto) {
        if (!lista.length) h += '<p class="r17-vazio">Ainda não tem horário. Volte mais tarde.</p>';
        else h += '<p class="r17-pergunta-agenda">Escolha o dia e a hora</p><p class="r17-fuso">Horário de Brasília</p><ul class="r17-opcoes">' +
          lista.map(function (a) { return '<li><button type="button" class="r17-opcao' + (atual && atual.id === a.id ? ' on' : '') + '" data-id="' + a.id + '">' + esc(rotulo(a)) + '</button></li>'; }).join('') + '</ul>';
        h += '<button type="button" class="r17-link r17-fechar" id="r17-fechar">Fechar</button>';
      } else {
        if (!lista.length) h += '<p class="r17-vazio">Ainda não tem horário. Volte mais tarde.</p>';
        else {
          var px = lista[0], falta = Math.round((px.inicio - agoraFn()) / 60e3);
          h += '<p class="r17-hoje"><span>Próximo encontro</span>' + esc(rotulo(px)) + ' (horário de Brasília)' + (px.offset === 0 && falta < 600 ? '<em>Começa em ' + (falta >= 60 ? Math.floor(falta / 60) + 'h' + (falta % 60 ? pad(falta % 60) : '') : falta + ' min') + '</em>' : '') + '</p>' +
            '<button type="button" class="r17-btn" id="r17-este">Quero esse horário</button>' +
            '<p class="r17-outro-h">Não consegue esse horário? <button type="button" class="r17-link" id="r17-abrir">Escolha outro aqui</button></p>' +
            '<p class="r17-sob">Em grupo, pela internet. Você pode só ouvir.</p>';
        }
        finalBtn.textContent = 'Quero participar';
      }
      box.innerHTML = h;
      ligar();
    }
    function mostrarAviso(campo) {
      var p = box.querySelector('.r17-aviso');
      if (!p) { p = document.createElement('p'); p.className = 'r17-aviso'; p.setAttribute('role', 'alert'); box.insertBefore(p, box.firstChild); }
      p.textContent = aviso; if (campo) campo.focus();
    }
    function confirmar(id, botao) {
      var todos = box.querySelectorAll('button,input');
      todos.forEach(function (x) { x.disabled = true; });
      if (botao) botao.textContent = 'Salvando...';
      salvar({ aula: id, nome: contato.nome, whatsapp: contato.whatsapp }).then(function () {
        escolha = { id: id }; pendente = null; aberto = false; aviso = '';
        try { localStorage.setItem(chave, JSON.stringify(escolha)); localStorage.setItem('r17-contato', JSON.stringify(contato)); } catch (e) {}
        ev('aula_horario_escolhido', { aula: id });
        desenhar();
      }, function (erro) {
        var cod = erro && erro.erro;
        aviso = cod === 'encerrado' ? 'Esse horário já passou. Escolha outro.' : cod === 'whatsapp' ? 'Confira seu WhatsApp com DDD.' : cod === 'nome' ? 'Escreva seu nome.' : 'Não consegui salvar seu horário. Tente de novo.';
        if (cod === 'encerrado') { pendente = null; aberto = true; }
        desenhar();
      });
    }
    function abrir() { aberto = true; aviso = ''; ev('aula_agenda_aberta', {}); desenhar(); }
    function ligar() {
      var b;
      if ((b = box.querySelector('#r17-abrir'))) b.onclick = abrir;
      if ((b = box.querySelector('#r17-trocar'))) b.onclick = abrir;
      if ((b = box.querySelector('#r17-este'))) b.onclick = function () {
        var px = proximasAulas(agoraFn())[0];
        if (!px) { aviso = 'Esse horário já passou. Escolha outro.'; aberto = true; return desenhar(); }
        aviso = ''; ev('aula_agenda_aberta', { origem: 'proximo' });
        if (contato && escolha) return confirmar(px.id, b);
        pendente = px; aberto = false; desenhar();
      };
      if ((b = box.querySelector('#r17-fechar'))) b.onclick = function () { aberto = false; aviso = ''; desenhar(); };
      if ((b = box.querySelector('#r17-ics'))) b.onclick = function () { ev('aula_calendario_click', { aula: escolha && escolha.id }); };
      if ((b = box.querySelector('#r17-grupo'))) b.onclick = function () { foiAoGrupo = true; ev('grupo_whatsapp_click', { origem: 'resultado', aula: escolha && escolha.id }); setTimeout(desenhar, 300); };
      if ((b = box.querySelector('#r17-outro'))) b.onclick = function () { pendente = null; aberto = true; aviso = ''; desenhar(); };
      var form = box.querySelector('#r17-form');
      if (form) {
        if (contato) { form.nome.value = contato.nome || ''; form.whatsapp.value = contato.whatsapp || ''; }
        form.onsubmit = function (e) {
          e.preventDefault();
          var nome = form.nome.value.trim(), zap = form.whatsapp.value.replace(/\D/g, '');
          if (zap.length >= 12 && zap.indexOf('55') === 0) zap = zap.slice(2);
          if (nome.length < 2) { aviso = 'Escreva seu nome.'; return mostrarAviso(form.nome); }
          if (!/^[1-9][0-9]9\d{8}$/.test(zap)) { aviso = 'Confira seu WhatsApp com DDD.'; return mostrarAviso(form.whatsapp); }
          contato = { nome: nome, whatsapp: zap };
          confirmar(pendente.id, box.querySelector('#r17-confirmar'));
        };
        (contato ? form.querySelector('#r17-confirmar') : form.nome).focus({ preventScroll: true });
      }
      box.querySelectorAll('.r17-opcao').forEach(function (btn) {
        btn.onclick = function () {
          var a = achar(btn.dataset.id);
          if (!a) { aviso = 'Esse horário já passou. Escolha outro.'; return desenhar(); }
          aviso = '';
          if (contato && escolha) return confirmar(a.id, btn); // trocar de horário: já tem nome e WhatsApp
          pendente = a; aberto = false; desenhar();
        };
      });
    }
    finalBtn.onclick = function () {
      var card = root.querySelector('#r17-aula');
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

  // Para a página real: grava a inscrição no Wix. Rejeita com {erro} quando o servidor recusa.
  function salvarServidor(s, v, k) {
    return function (d) {
      var corpo = JSON.stringify({ sessao: s, aula: d.aula, nome: d.nome, whatsapp: d.whatsapp, publico: v, cenario: k });
      return fetch((C.api || '') + 'aulaInscricao', { method: 'POST', body: corpo, headers: { 'Content-Type': 'text/plain' }, mode: 'cors' })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (!j || !j.ok) throw (j || {}); return j; });
    };
  }

  window.Resultado17 = { montar: montar, proximasAulas: proximasAulas, rotulo: rotulo, salvarServidor: salvarServidor };
})();
