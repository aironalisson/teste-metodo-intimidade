/* Cartão de agenda do encontro ao vivo "Quando o amor dói: o que fazer agora" (resultado v4).
   Copiado da parte de agenda do resultado17.js, que fica intocado. Textos vêm de quem chama (o.textos).
   A AGENDA, as PAUSAS e o INICIO precisam ser iguais aos do resultado17.js e do aula.js do Wix (o teste automático confere).
   Encontro.montar(box, { s, textos, grupo, agora, contato, salvar, aoEvento }) */
(function () {
  'use strict';
  // Horário de Brasília. 0 = domingo.
  var AGENDA = { 1: 12, 2: 13, 3: 14, 4: 21, 5: 10 };
  var PAUSAS = ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01'];
  var INICIO = '2027-01-06'; // primeiro encontro: antes disso não oferece horário
  var FECHA_MIN = 30, MOSTRAR = 5, DURACAO_MIN = 60, BRT = -3;
  var DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  var DIAS_CURTO = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(s, v) { return String(s == null ? '' : s).replace(/\{\{(\w+)\}\}/g, function (_, k) { return v && v[k] != null ? v[k] : ''; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function brt(d) { return new Date(d.getTime() + BRT * 3600e3); }
  function chaveDia(b) { return b.getUTCFullYear() + '-' + pad(b.getUTCMonth() + 1) + '-' + pad(b.getUTCDate()); }
  function dataCurta(b) { return pad(b.getUTCDate()) + '/' + pad(b.getUTCMonth() + 1); }

  function proximos(agora) {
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
  function quando(a, T) { return a.offset === 0 ? T.hoje : a.offset === 1 ? T.amanha : DIAS_CURTO[a.dia.getUTCDay()]; }
  function rotulo(a, T) { return quando(a, T) + ', ' + dataCurta(a.dia) + ', às ' + a.h + 'h'; }
  function rotuloCurto(a, T) { return quando(a, T) + ', ' + a.h + 'h'; }
  function escolhidaTexto(a, T) {
    var q = a.offset === 0 ? T.hoje.toLowerCase() : a.offset === 1 ? T.amanha.toLowerCase() : DIAS[a.dia.getUTCDay()];
    return fmt(T.seu, { quando: q + ', ' + dataCurta(a.dia) + ', às ' + a.h + 'h' });
  }
  function ics(a, T) {
    function f(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
    var fim = new Date(a.inicio.getTime() + DURACAO_MIN * 60e3);
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Metodo Intimidade//Encontro//PT', 'BEGIN:VEVENT',
      'UID:aula-' + f(a.inicio) + '@metodointimidade.com.br', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(a.inicio), 'DTEND:' + f(fim),
      'SUMMARY:' + T.calTitulo, 'DESCRIPTION:' + T.calTexto,
      'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:' + T.calAlarme, 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(txt);
  }
  // Celular do Brasil: DDD + 9 + 8 números (mesma regra do aula.js). Devolve sem o 55, ou ''.
  function limparZap(w) {
    var z = String(w || '').replace(/\D/g, '');
    if (z.length >= 12 && z.indexOf('55') === 0) z = z.slice(2);
    return /^[1-9][0-9]9\d{8}$/.test(z) ? z : '';
  }

  function montar(box, o) {
    o = o || {};
    var T = o.textos || {};
    var agoraFn = o.agora || function () { return new Date(); };
    var ev = o.aoEvento || function () {};
    var salvar = o.salvar || function () { return Promise.resolve(); };
    var chave = 'q4-aula-' + (o.s || 'sem');
    var escolha = null, aberto = false, foiAoGrupo = false, aviso = '', pendente = null;
    var contato = o.contato && o.contato.nome && limparZap(o.contato.whatsapp) ? { nome: o.contato.nome, whatsapp: limparZap(o.contato.whatsapp) } : null;
    try { escolha = JSON.parse(localStorage.getItem(chave) || 'null'); } catch (e) { /* ignora */ }
    var aoMudar = o.aoMudar || function () {};

    function achar(id) { var l = proximos(agoraFn()); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
    function falta(px) {
      var m = Math.round((px.inicio - agoraFn()) / 60e3);
      return m >= 60 ? Math.floor(m / 60) + 'h' + (m % 60 ? pad(m % 60) : '') : m + ' min';
    }

    function desenhar() {
      var lista = proximos(agoraFn()), atual = escolha && achar(escolha.id);
      if (escolha && !atual) { escolha = null; aviso = T.passou; try { localStorage.removeItem(chave); } catch (e) { /* ignora */ } }
      var h = aviso ? '<p class="enc-aviso" role="alert">' + esc(aviso) + '</p>' : '';
      if (pendente) {
        h += '<p class="enc-escolhido">' + esc(escolhidaTexto(pendente, T)) + '</p>' +
          '<form class="enc-form" id="enc-form" novalidate>' +
          '<label for="enc-nome">' + esc(T.nome) + '</label><input id="enc-nome" name="nome" autocomplete="given-name" maxlength="60" required>' +
          '<label for="enc-zap">' + esc(T.zap) + '</label><input id="enc-zap" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="' + esc(T.exemploZap) + '" maxlength="20" required>' +
          '<button type="submit" class="enc-btn" id="enc-confirmar">' + esc(T.confirmar) + '</button>' +
          '<p class="enc-sob">' + esc(T.aviso) + '</p>' +
          '</form><button type="button" class="enc-link enc-fechar" id="enc-outro">' + esc(T.outroForm) + '</button>';
      } else if (atual && !aberto) {
        h += '<p class="enc-escolhido">' + esc(escolhidaTexto(atual, T)) + '</p>' +
          '<p class="enc-proximo">' + esc(foiAoGrupo ? T.entrouGrupo : T.agoraGrupo) + '</p>' +
          '<a class="enc-btn enc-zap" id="enc-grupo" href="' + esc(o.grupo || '#') + '" target="_blank" rel="noopener">' + esc(T.grupo) + '</a>' +
          '<p class="enc-menores"><button type="button" class="enc-link" id="enc-trocar">' + esc(T.trocar) + '</button>' +
          '<a class="enc-link" id="enc-ics" href="' + ics(atual, T) + '" download="encontro-metodo-intimidade.ics">' + esc(T.calendario) + '</a></p>';
      } else if (aberto) {
        if (!lista.length) h += '<p class="enc-vazio">' + esc(T.vazio) + '</p>';
        else h += '<p class="enc-pergunta">' + esc(T.escolher) + '</p><p class="enc-fuso">' + esc(T.fuso) + '</p><ul class="enc-opcoes">' +
          lista.map(function (a) { return '<li><button type="button" class="enc-opcao' + (atual && atual.id === a.id ? ' on' : '') + '" data-id="' + a.id + '">' + esc(rotulo(a, T)) + '</button></li>'; }).join('') + '</ul>';
        h += '<button type="button" class="enc-link enc-fechar" id="enc-fechar">' + esc(T.fechar) + '</button>';
      } else {
        if (!lista.length) h += '<p class="enc-vazio">' + esc(T.vazio) + '</p>';
        else {
          var px = lista[0];
          h += '<p class="enc-hoje"><span>' + esc(T.proximo) + '</span>' + esc(rotulo(px, T)) + ' (' + esc(String(T.fuso || '').charAt(0).toLowerCase() + String(T.fuso || '').slice(1)) + ')' +
            (px.offset === 0 && (px.inicio - agoraFn()) < 600 * 60e3 ? '<em>' + esc(fmt(T.comecaEm, { tempo: falta(px) })) + '</em>' : '') + '</p>' +
            '<button type="button" class="enc-btn" id="enc-este">' + esc(T.botao) + '</button>' +
            '<p class="enc-outro-h"><button type="button" class="enc-link" id="enc-abrir">' + esc(T.outro) + '</button></p>' +
            '<p class="enc-sob">' + esc(T.sob) + '</p>';
        }
      }
      box.innerHTML = h;
      ligar();
      aoMudar(!!(atual && !aberto && !pendente));
    }
    function mostrarAviso(campo) {
      var p = box.querySelector('.enc-aviso');
      if (!p) { p = document.createElement('p'); p.className = 'enc-aviso'; p.setAttribute('role', 'alert'); box.insertBefore(p, box.firstChild); }
      p.textContent = aviso; if (campo) campo.focus();
    }
    function confirmar(id, botao) {
      Array.prototype.forEach.call(box.querySelectorAll('button,input'), function (x) { x.disabled = true; });
      if (botao) botao.textContent = T.salvando;
      salvar({ aula: id, nome: contato.nome, whatsapp: contato.whatsapp }).then(function () {
        escolha = { id: id }; pendente = null; aberto = false; aviso = '';
        try { localStorage.setItem(chave, JSON.stringify(escolha)); localStorage.setItem('r17-contato', JSON.stringify(contato)); } catch (e) { /* ignora */ }
        ev('aula_horario_escolhido', { aula: id });
        desenhar();
      }, function (erro) {
        var cod = erro && erro.erro;
        aviso = cod === 'encerrado' ? T.passou : cod === 'whatsapp' ? T.erroZap : cod === 'nome' ? T.erroNome : T.erroSalvar;
        if (cod === 'encerrado') { pendente = null; aberto = true; }
        if (cod === 'whatsapp' || cod === 'nome') { pendente = pendente || achar(id); }
        desenhar();
      });
    }
    function abrir() { aberto = true; aviso = ''; ev('aula_agenda_aberta', {}); desenhar(); }
    function escolher(a, botao) {
      if (!a) { aviso = T.passou; aberto = true; return desenhar(); }
      aviso = '';
      if (contato) return confirmar(a.id, botao); // já deixou nome e WhatsApp no quiz: um toque só
      pendente = a; aberto = false; desenhar();
    }
    function ligar() {
      var b;
      if ((b = box.querySelector('#enc-abrir'))) b.onclick = abrir;
      if ((b = box.querySelector('#enc-trocar'))) b.onclick = abrir;
      if ((b = box.querySelector('#enc-este'))) b.onclick = function () { ev('aula_agenda_aberta', { origem: 'proximo' }); escolher(proximos(agoraFn())[0], b); };
      if ((b = box.querySelector('#enc-fechar'))) b.onclick = function () { aberto = false; aviso = ''; desenhar(); };
      if ((b = box.querySelector('#enc-ics'))) b.onclick = function () { ev('aula_calendario_click', { aula: escolha && escolha.id }); };
      if ((b = box.querySelector('#enc-grupo'))) b.onclick = function () { foiAoGrupo = true; ev('grupo_whatsapp_click', { origem: 'resultado4', aula: escolha && escolha.id }); setTimeout(desenhar, 300); };
      if ((b = box.querySelector('#enc-outro'))) b.onclick = function () { pendente = null; aberto = true; aviso = ''; desenhar(); };
      var form = box.querySelector('#enc-form');
      if (form) {
        if (contato) { form.nome.value = contato.nome || ''; form.whatsapp.value = contato.whatsapp || ''; }
        form.onsubmit = function (e) {
          e.preventDefault();
          var nome = form.nome.value.trim(), zap = limparZap(form.whatsapp.value);
          if (nome.length < 2) { aviso = T.erroNome; return mostrarAviso(form.nome); }
          if (!zap) { aviso = T.erroZap; return mostrarAviso(form.whatsapp); }
          contato = { nome: nome, whatsapp: zap };
          confirmar(pendente.id, box.querySelector('#enc-confirmar'));
        };
        form.nome.focus({ preventScroll: true });
      }
      Array.prototype.forEach.call(box.querySelectorAll('.enc-opcao'), function (btn) {
        btn.onclick = function () { escolher(achar(btn.dataset.id), btn); };
      });
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden && foiAoGrupo) desenhar(); });
    desenhar();
    return {
      proximoCurto: function () { var l = proximos(agoraFn()); return l.length ? rotuloCurto(l[0], T) : ''; },
      temHorario: function () { return !!(escolha && achar(escolha.id)); }
    };
  }

  // Grava a inscrição no Wix (endpoint que já existe). Rejeita com {erro} quando o servidor recusa.
  function salvarServidor(api, s, k) {
    return function (d) {
      var corpo = JSON.stringify({ sessao: s, aula: d.aula, nome: d.nome, whatsapp: d.whatsapp, publico: 'f', cenario: k });
      return fetch(api + 'aulaInscricao', { method: 'POST', body: corpo, headers: { 'Content-Type': 'text/plain' }, mode: 'cors' })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (!j || !j.ok) throw (j || {}); return j; });
    };
  }

  window.Encontro = { montar: montar, proximos: proximos, rotulo: rotulo, rotuloCurto: rotuloCurto, salvarServidor: salvarServidor, AGENDA: AGENDA, PAUSAS: PAUSAS, INICIO: INICIO };
})();
