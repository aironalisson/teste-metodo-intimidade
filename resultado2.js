/* Página de resultado v2 (15/12): devolutiva do cenário (P3), VSL 1, dois cartões
   (Minha Virada no Amor e O Amor que Eu Mereço), amostras, etapas, depoimentos,
   ofertas repetidas e avaliação opcional (depois dela: VSL 4A e convite da aula).
   Textos dos cartões e da avaliação: 01_VIGENTE/JORNADA.md (15/12). */
(function () {
  'use strict';
  var C = window.CONFIG;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var PHOTO = '/img/r14-airon.webp';

  function lista(xs) { return '<ul class="checklist">' + xs.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function botao(texto, acao, estilo) { return '<button type="button" class="btn ' + (estilo || 'gold') + '" data-action="' + acao + '">' + texto + '</button>'; }
  function video(n, capa, legenda) {
    var url = C['vsl' + n];
    if (!url) return '';
    return '<div class="video"><video id="vsl' + n + '" playsinline preload="none" poster="' + capa + '" src="' + esc(url) + '"></video>' +
      (legenda ? '<span class="small">' + legenda + '</span>' : '') + '</div>';
  }
  function amostras(v, k) {
    var a = [
      { img: '/img/r15-' + v + '-capa.webp', rotulo: 'Capa', pag: 1 },
      { img: '/img/r15-' + v + '-' + k + '-carta.webp', rotulo: 'Carta personalizada', pag: 2 },
      { img: '/img/r15-' + v + '-exercicio.webp', rotulo: 'Exercícios de mudança', pag: 18 }
    ];
    return { lista: a, html: '<section class="r2-bloco"><h2>Veja como é o seu plano</h2><div class="samples">' + a.map(function (x, i) {
      var foto = i === 0
        ? '<span class="sample-book"><span class="sample-book-volume"><img src="' + x.img + '" alt="Capa do plano digital em representação 3D" loading="lazy"></span></span>'
        : '<img src="' + x.img + '" alt="' + x.rotulo + ' de um plano de exemplo" loading="lazy">';
      return '<button type="button" class="sample" data-sample="' + i + '" aria-label="Ampliar ' + x.rotulo + '">' + foto + '<span>' + x.rotulo + '</span>' + (i === 0 ? '<span class="digital-caption">DIGITAL · PDF</span>' : '') + '</button>';
    }).join('') + '</div><p class="small">Páginas de um plano de exemplo. O seu é preparado a partir das suas respostas. Entrega digital em PDF.</p></section>' };
  }
  var MATERIAL = ['Resultado personalizado do segundo teste', 'Dez exercícios personalizados', 'Livro <i>Como faço você me amar?</i>'];

  function cartaoSessao(repetir) {
    return '<article class="r2-sessao">' +
      '<h2>Minha Virada no Amor</h2><span class="eyebrow r2-tipo">SESSÃO INDIVIDUAL</span>' +
      (repetir ? '' : '<p class="r2-sub">Uma hora de conversa, só eu e você, Você me conta a sua história e sai sabendo qual é o seu próximo passo.</p>' +
      '<p class="r2-chips"><span>60 minutos</span><span>Google Meet</span><span>Individual</span></p>' +
      lista(['Conversa frente a frente com Airon Pereira', 'Plano de ação personalizado em PDF', 'Livro <i>Os 7 Inimigos do Amor e a Revolução dos Pequenos Gestos Diários</i>']) +
      '<div class="r2-incluso"><span class="eyebrow">TAMBÉM INCLUSO</span><strong>O Amor que Eu Mereço</strong>' + lista(MATERIAL) + '</div>') +
      '<div class="r2-preco"><strong>' + esc(C.parcelaSessao || C.precoSessao) + '</strong><small>' + esc(C.parcelaSessao ? C.precoSessao + ' à vista' : 'à vista ou parcelado no cartão') + '</small></div>' + // preço: config.js
      botao('QUERO MINHA VIRADA NO AMOR', 'buySession') +
      '<p class="small center">Pagamento seguro · Agendamento flexível</p></article>';
  }
  function cartaoMaterial(repetir) {
    return '<article class="r2-material">' +
      '<span class="eyebrow">PARA COMEÇAR POR CONTA PRÓPRIA</span><h3>O Amor que Eu Mereço</h3>' +
      (repetir ? '' : '<p class="r2-sub">Encontre respostas e comece a mudar sua história no amor.</p>' + lista(MATERIAL)) +
      '<div class="r2-preco"><strong>Em até 10x de R$ 5,70</strong><small>R$ 48,14 à vista · R$ 57,00 parcelado</small></div>' +
      botao('QUERO VIVER O AMOR QUE MEREÇO', 'buyMaterial', 'outline') +
      '<p class="small center">Pagamento seguro · 7 dias de garantia</p>' +
      '<p class="small center">Se decidir contratar a sessão depois, descontaremos integralmente o valor que você pagou pelo material.</p></article>';
  }
  function depoimento(texto, contexto) {
    if (!C.depoimentosAutorizados) return '';
    return '<div class="stage-proof"><p>“' + esc(texto) + '”</p><small>' + esc(contexto) + '</small></div>';
  }
  function avaliacao() {
    var estrelas = '';
    for (var i = 1; i <= 5; i++) estrelas += '<button type="button" class="r2-estrela" data-nota="' + i + '" aria-label="Nota ' + i + ' de 5" aria-pressed="false">★</button>';
    return '<section class="r2-avaliacao" id="avaliacao"><h2>Posso te pedir uma ajuda?</h2>' +
      '<p>O quanto esse teste te ajudou a entender o que está acontecendo na sua vida amorosa?</p>' +
      '<div class="r2-estrelas" role="group" aria-label="Sua nota">' + estrelas + '</div>' +
      '<div class="r2-escala"><span>Ajudou pouco</span><span>Ajudou muito</span></div>' +
      '<label class="r2-rotulo" for="r2-comentario">Quero ouvir você.</label>' +
      '<textarea id="r2-comentario" rows="3" maxlength="600" placeholder="O que você achou do seu resultado? Ficou alguma pergunta sem resposta?"></textarea>' +
      '<button type="button" class="btn gold" data-action="rate" disabled>Enviar minha avaliação</button>' +
      '<p class="small center" id="r2-aviso" hidden></p></section>';
  }
  function obrigado() {
    return '<section class="r2-obrigado" id="obrigado"><h2>Obrigado por compartilhar sua experiência comigo.</h2><p class="r2-presente">Agora quero retribuir com um presente especial pra você.</p>' +
      video('4a', '/img/capa-vsl4a-v4.webp', '') +
      '<a class="btn gold" data-action="grupo" href="' + esc(C.grupoAula) + '" target="_blank" rel="noopener noreferrer">QUERO PARTICIPAR DA AULA GRATUITA</a>' +
      '<p class="small center">O link da aula é enviado no grupo do WhatsApp.</p></section>';
  }

  function pagina(v, k) {
    var D = window.DEVOLUTIVAS2[v][k];
    var am = amostras(v, k);
    var html =
      '<section class="hero"><span class="eyebrow">O QUE SUAS RESPOSTAS REVELAM</span><h1>' + esc(D.titulo) + '</h1><div class="rule"></div>' +
      '<p class="hero-insight">' + esc(D.impacto) + '</p></section>' +
      '<div class="r2-corpo">' +
      '<details class="reader r2-entenda"><summary>Entenda melhor o seu resultado</summary><div class="text"><p>' + esc(D.texto) + '</p></div></details>' +
      '<section class="r2-ponte"><h2>E agora, o que fazer pra voltar a ser feliz no amor?</h2>' + video(1, '/img/capa-vsl1-v4.webp', '') + '</section>' +
      '<section class="r2-ofertas" id="offer">' + cartaoSessao(false) + cartaoMaterial(false) + '</section>' +
      am.html +
      '<section class="r2-bloco r2-caminho"><h2>O caminho para voltar a ser feliz no amor</h2><div class="process">' +
      '<div><b>01 ✓</b><strong>Dê um nome à sua dor</strong><span>Você já começou a compreender o que te machuca.</span></div>' +
      '<div><b>02</b><strong>Encontre as respostas</strong><span>Descubra por que você vive essas histórias e encontre as respostas que tanto procura.</span></div>' +
      '<div><b>03</b><strong>Mude sua história</strong><span>Saiba o que fazer para deixar esse sofrimento para trás e construir a vida amorosa que deseja.</span></div></div>' +
      '<p class="r2-caminho-nota">E você não precisa descobrir tudo isso por conta própria. Podemos conversar sobre a sua história e encontrar juntos um caminho para a sua felicidade no amor.</p></section>' +
      '<section class="r2-bloco r2-autor"><div class="author"><img src="' + PHOTO + '" alt="Airon Pereira"><div><strong>Airon Pereira</strong><p>Autor de Como faço você me amar? E criador do Método Intimidade.</p></div></div>' +
      depoimento('uma abordagem diferente de tudo q já tinha visto', 'Relato de uma pessoa que conheceu o trabalho do Airon pelo Instagram.') +
      depoimento('todas as nossas conversas eram sempre tão produtivas', 'Relato sobre o acompanhamento com o Airon.') + '</section>' +
      '<section class="r2-ofertas r2-repetir">' + cartaoSessao(true) + cartaoMaterial(true) + '</section>' +
      avaliacao() +
      '<p class="footer">Material educacional de reflexão. Não é diagnóstico psicológico, nem garante mudanças na outra pessoa.</p>' +
      '</div>';
    return { html: html, amostras: am.lista };
  }

  function ligarAmostras(root, lista) {
    root.querySelectorAll('[data-sample]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = lista[Number(b.dataset.sample)];
        if (!a) return;
        var dlg = document.createElement('dialog');
        dlg.innerHTML = '<header><strong>' + esc(a.rotulo) + '</strong><button type="button">Fechar</button></header><img alt="' + esc(a.rotulo) + '" src="' + esc(a.img) + '"><p class="small center">Exemplo · página ' + a.pag + '</p>';
        document.body.append(dlg);
        dlg.querySelector('button').onclick = function () { dlg.close(); };
        dlg.addEventListener('close', function () { dlg.remove(); });
        dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
        if (dlg.showModal) dlg.showModal(); else { dlg.remove(); window.open(a.img, '_blank', 'noopener'); }
      });
    });
  }

  window.Resultado2 = { pagina: pagina, ligarAmostras: ligarAmostras, obrigado: obrigado, video: video, lista: lista, botao: botao, esc: esc };
})();
