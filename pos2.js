/* Páginas depois da compra (dezembro 2026)
   /sessao/   material aprovado: VSL 2 + upgrade em um clique (R$ 146,86) ou seguir para o segundo teste
   /obrigado/ sessão aprovada (direta ou upgrade): VSL 3 + agenda + segundo teste
   Textos: cartão da sessão e microtexto do crédito (JORNADA.md, 15/12) e roteiros da VSL 2 e VSL 3. */
(function () {
  'use strict';
  var R = window.Resultado2;
  var MATERIAL = ['Resultado personalizado do segundo teste', 'Dez exercícios personalizados', 'Livro <i>Como faço você me amar?</i>'];

  function status(t) { return '<p class="r2-status"><span aria-hidden="true">✓</span> ' + t + '</p>'; }

  function upgrade(cartao) {
    return status('<strong>Compra confirmada.</strong> O seu acesso ao O Amor que Eu Mereço está garantido.') +
      '<section class="hero"><span class="eyebrow">UM CONVITE ESPECIAL</span><h1>Parabéns por ter dado esse passo.</h1><div class="rule"></div>' +
      '<p class="hero-insight">Agora, quero te ajudar a construir uma nova história no amor.</p></section>' +
      '<section class="r2-ponte">' + R.video(2, '/img/capa-vsl2-v4.webp', '') + '</section>' +
      '<section class="r2-ofertas r2-pos"><article class="r2-sessao">' +
      '<span class="eyebrow">SESSÃO INDIVIDUAL</span><h2>Minha Virada no Amor</h2>' +
      '<p class="r2-sub">Uma hora de conversa, só eu e você, pra encontrar respostas e descobrir o que fazer pra voltar a ser feliz no amor.</p>' +
      '<p class="r2-chips"><span>60 minutos</span><span>Google Meet</span><span>Individual</span></p>' +
      R.lista(['Conversa frente a frente com Airon Pereira', 'Plano de ação personalizado em PDF', 'Livro <i>Os 7 Inimigos do Amor e a Revolução dos Pequenos Gestos Diários</i>']) +
      '<div class="r2-incluso"><span class="eyebrow">VOCÊ JÁ TEM</span><strong>O Amor que Eu Mereço</strong>' + R.lista(MATERIAL) + '</div>' +
      '<div class="r2-credito"><p>O valor que você pagou pelo material é descontado integralmente.</p><p class="r2-conta">R$ 48,14 + R$ 146,86 = <strong>R$ 195,00</strong></p></div>' +
      '<div class="r2-preco"><strong>R$ 146,86</strong><small>' + (cartao ? 'à vista ou em até 12x no mesmo cartão' : 'à vista') + '</small></div>' +
      R.botao('QUERO MINHA VIRADA NO AMOR', 'upgrade') +
      (cartao ? '<p class="small center">Em até 12x, no mesmo cartão que você acabou de usar, sem digitar nada.</p><p class="small center r2-vista">Prefere pagar à vista? <button type="button" class="r2-link" data-action="upgradeVista">Clique aqui</button></p>'
        : '<p class="small center">Pagamento à vista, em uma única cobrança de R$ 146,86.</p>') +
      '</article></section>' +
      '<section class="r2-seguir"><a class="btn outline" data-action="seguir">AGORA NÃO, QUERO RESPONDER O SEGUNDO TESTE</a></section>';
  }

  function agenda(nome) {
    return status('<strong>Compra confirmada.</strong> A sua sessão está garantida.') +
      '<section class="hero"><span class="eyebrow">NOSSO ENCONTRO</span><h1>' + R.esc(nome ? nome + ', parabéns pela sua decisão.' : 'Parabéns pela sua decisão.') + '</h1><div class="rule"></div>' +
      '<p class="hero-insight">Agora vamos marcar a nossa conversa.</p></section>' +
      '<section class="r2-ponte">' + R.video(3, '/img/capa-vsl3-v4.webp', '') + '</section>' +
      '<section class="r2-ofertas r2-pos"><article class="r2-sessao">' +
      '<span class="eyebrow">MINHA VIRADA NO AMOR</span><h2>Escolha o dia e o horário</h2>' +
      '<p class="r2-chips"><span>60 minutos</span><span>Google Meet</span><span>Individual</span></p>' +
      '<p class="center">Escolha um horário em que possa conversar comigo com tranquilidade e privacidade.</p>' +
      '<a class="btn gold" data-action="agenda">AGENDAR MINHA SESSÃO</a>' +
      '<p class="small center r2-ajuda">Não encontrou um horário bom? <a data-action="zap" target="_blank" rel="noopener noreferrer">Fale comigo pelo WhatsApp</a>.</p>' +
      '</article><article class="r2-material">' +
      '<span class="eyebrow">ANTES DA NOSSA CONVERSA</span><h3>Responda o segundo teste</h3>' +
      '<p class="r2-sub">Ele vai me ajudar a conhecer um pouco mais sobre você e a aproveitar melhor o tempo da nossa conversa.</p>' +
      R.lista(MATERIAL) +
      '<a class="btn outline" data-action="teste">RESPONDER O SEGUNDO TESTE</a>' +
      '</article></section>';
  }

  window.Pos2 = { upgrade: upgrade, agenda: agenda };
})();
