/* Páginas depois da compra (textos finais de 29/12: 05_UPSELL_E_ENTREGA.md, com os preços novos)
   /sessao/   material aprovado: upsell one click da sessão Minha Virada no Amor ou seguir para o plano (20 frases)
   /obrigado/ sessão aprovada (upsell): VSL 3 + agenda + plano
   Preços: só no config.js (precoSessao, precoUpgrade, parcelaUpgrade). O desconto existe só nesta página do upsell. */
(function () {
  'use strict';
  var R = window.Resultado2, C = window.CONFIG || {};
  var MATERIAL = ['Seu plano, feito pro seu caso', 'Dez exercícios simples, um de cada vez', 'Livro <i>Como faço você me amar?</i>'];
  var AVISO = '<p class="small center r2-aviso">Material educacional de reflexão. Não é diagnóstico psicológico, nem garante mudanças na outra pessoa.</p>';
  var BOTAO_UPGRADE = 'SIM, QUERO MINHA HORA COM O AIRON';

  function status(t) { return '<p class="r2-status"><span aria-hidden="true">✓</span> ' + t + '</p>'; }
  function precoUpgrade() {
    return '<div class="r2-preco"><strong>' + R.esc(C.precoUpgrade) + '</strong><small>' +
      (C.parcelaUpgrade ? 'à vista ou ' + R.esc(C.parcelaUpgrade) : 'à vista ou parcelado no cartão') + '</small></div>';
  }

  function upgrade(cartao) {
    return status('<strong>Compra confirmada.</strong> O seu plano O Amor que Eu Mereço está garantido.') +
      '<section class="hero"><span class="eyebrow">ESPERE SÓ UM MINUTO</span><h1>Antes de começar o seu plano, quero te fazer um convite.</h1><div class="rule"></div>' +
      '<p class="hero-insight">Você pode fazer esse caminho sozinha. Ou pode ter uma hora comigo pra olhar a sua história de perto.</p></section>' +
      (C.vsl2 ? '<section class="r2-ponte">' + R.video(2, '/img/capa-vsl2-v4.webp', '1 minuto') + '</section>' : '') +
      '<section class="r2-ofertas r2-pos"><article class="r2-sessao">' +
      '<h2>Minha Virada no Amor</h2><span class="eyebrow r2-tipo">SESSÃO INDIVIDUAL</span>' +
      '<p class="r2-sub">Uma hora de conversa, só eu e você. Você me conta a sua história e sai sabendo qual é o seu próximo passo.</p>' +
      '<p class="r2-chips"><span>60 minutos</span><span>Google Meet</span><span>Individual</span></p>' +
      R.lista(['60 minutos de conversa comigo, pelo Google Meet', 'Um plano de ação escrito pra você, depois da conversa', 'Livro <i>Os 7 Inimigos do Amor e a Revolução dos Pequenos Gestos Diários</i>']) +
      '<p class="r2-sub">O plano te dá os exercícios. Na sessão, a gente olha o seu caso de perto: o que te prende e o que fazer na próxima semana, mesmo que ele não mude.</p>' +
      '<div class="r2-incluso"><span class="eyebrow">VOCÊ CONTINUA COM</span><strong>O Amor que Eu Mereço</strong>' + R.lista(MATERIAL) + '</div>' +
      '<div class="r2-credito"><p>No encontro ao vivo, a sessão custa ' + R.esc(C.precoSessao) + '.</p><p>Só aqui, pra quem acabou de começar, você paga:</p></div>' +
      precoUpgrade() +
      R.botao(BOTAO_UPGRADE, 'upgrade') +
      '<p class="small center">Sessão Minha Virada no Amor · 60 minutos</p>' +
      (cartao ? '<p class="small center">Cobrado no mesmo cartão que você acabou de usar. Sem digitar nada. Depois você escolhe o dia e o horário.</p><p class="small center r2-vista">Prefere pagar à vista? <button type="button" class="r2-link" data-action="upgradeVista">Clique aqui</button></p>'
        : '<p class="small center">Você vai para a página de pagamento, já com o desconto. Depois você escolhe o dia e o horário.</p>') +
      '</article></section>' +
      '<section class="r2-seguir"><a class="btn outline" data-action="seguir">NÃO, OBRIGADA. QUERO SEGUIR PRO MEU PLANO</a>' +
      '<p class="small center">O seu plano não depende da sessão.</p>' +
      '<p class="small center oculto" data-sem-link>O link do seu plano chega no seu e-mail em alguns minutos.</p></section>' + AVISO;
  }

  function agenda(nome) {
    return status('<strong>Compra confirmada.</strong> A sua sessão está garantida.') +
      '<section class="hero"><span class="eyebrow">SUA SESSÃO</span><h1>' + R.esc(nome ? nome + ', agora vamos marcar a nossa conversa.' : 'Agora vamos marcar a nossa conversa.') + '</h1><div class="rule"></div>' +
      '<p class="hero-insight">São 2 passos rápidos.</p></section>' +
      '<section class="r2-ponte">' + R.video(3, '/img/capa-vsl3-v4.webp', '') + '</section>' +
      '<section class="r2-ofertas r2-pos"><article class="r2-sessao">' +
      '<span class="eyebrow">MINHA VIRADA NO AMOR</span><h2>1. Escolha o dia e o horário</h2>' +
      '<p class="r2-chips"><span>60 minutos</span><span>Google Meet</span><span>Individual</span></p>' +
      '<p class="center">Escolha uma hora em que você possa falar com calma, num lugar só seu.</p>' +
      '<a class="btn gold" data-action="agenda">ESCOLHER MEU HORÁRIO</a>' +
      '<p class="small center">A agenda abre em outra página. Depois de marcar, você recebe a confirmação por e-mail.</p>' +
      '<p class="small center r2-ajuda">Não encontrou um horário bom? <a data-action="zap" target="_blank" rel="noopener noreferrer">Fale comigo pelo WhatsApp</a>.</p>' +
      '</article><article class="r2-material">' +
      '<span class="eyebrow">ANTES DA NOSSA CONVERSA</span><h3>2. Faça o seu plano (se puder, antes da conversa)</h3>' +
      '<p class="r2-sub">São 20 frases curtas. Elas me ajudam a conhecer você e a aproveitar melhor a nossa hora.</p>' +
      R.lista(MATERIAL) +
      '<a class="btn outline" data-action="teste">FAZER MEU PLANO AGORA</a>' +
      '</article></section>' + AVISO;
  }

  window.Pos2 = { upgrade: upgrade, agenda: agenda, BOTAO_UPGRADE: BOTAO_UPGRADE };
})();
