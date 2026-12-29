// Configuração pública do funil (nada secreto aqui: chaves e preços ficam no Wix)
window.CONFIG = {
  api: 'https://www.metodointimidade.com.br/_functions/',
  pixel: '901077246011978',
  stripePk: 'pk_test_51UEX3ULInxjsICOiAjri4QopaAQyhHcuIFYPz01VuGYyiUZgGZjDg8ZMYRgiMYniPiBQRF7nHOut6gWae5bwWXSG00OI2dZQuT',
  preco: 'R$48,14',
  // Preço mostrado nas ofertas (só parcelado, como está na Hubla)
  parcelaTeste: ['10x de', 'R$5,70'],
  aVistaTeste: 'R$48,14',
  // ===== PREÇOS DA SESSÃO (troque só aqui; quem cobra é a Hubla: confira lá antes de publicar) =====
  // Decisões de 29/12: sessão Minha Virada no Amor R$ 97; no upsell (logo depois do material) ela paga só ~R$ 47 (A CONFIRMAR).
  // O desconto existe só no upsell (/sessao/). No encontro ao vivo a sessão é vendida mais cara (preço a confirmar).
  precoSessao: 'R$ 97,00',   // preço cheio da sessão, mostrado no upsell
  precoUpgrade: 'R$ 47,00',  // o que ela paga no upsell one click
  parcelaUpgrade: '',        // ex.: '12x de R$ 4,78' quando a Hubla mostrar a parcela certa; vazio = "ou parcelado no cartão"
  parcelaSessao: '',         // idem para a sessão cheia (página antiga /resultado/)
  grupoAula: 'https://chat.whatsapp.com/B5rOiFK7xFdAHNfCg0r7gh',
  whatsappAiron: '5511999235360', // número com DDI e DDD, só números
  agendar: 'https://www.metodointimidade.com.br/agendar',
  // Vídeos (endereço .mp4 ou do player). Vazio = vídeo ainda não gravado.
  // VSL 1 tem 4 versões: uma por rótulo.
  // Vídeos (720p: o mesmo vídeo do Wix, bem mais leve para o celular)
  // Vazio = sem vídeo (a oferta aparece direto)
  // Vídeos de dezembro (Wix Mídia > pasta "VSLs dezembro 26"), versão 720p
  vsl1: 'https://video.wixstatic.com/video/535e9c_d6c7a19f911040f3882d2c9615f7adc3/720p/mp4/file.mp4', // resultado (versão com depoimentos, 16/12)
  // VSL 2 (upsell) desligada: o vídeo antigo fala "como eu te prometi" e o preço antigo (R$ 146,86). Volta quando o Airon regravar com o roteiro novo (05_UPSELL_E_ENTREGA.md).
  vsl2: '', // antes: https://video.wixstatic.com/video/535e9c_c4fe9b8f1f7241ac919979ad1fee1cad/720p/mp4/file.mp4
  vsl3: 'https://video.wixstatic.com/video/535e9c_64936d8fd3bc421b9755330f463f4b26/720p/mp4/file.mp4', // sessão comprada: agendamento (32s)
  vsl4a: 'https://video.wixstatic.com/video/535e9c_3042e25d4fe947b1bc00a9c9ce57bca5/720p/mp4/file.mp4', // depois da avaliação: convite da aula (44s)
  // VSL 4B desligada: fala "segunda-feira, ao meio-dia" (o encontro agora é todo dia útil). Volta quando for regravada.
  vsl4b: '', // antes: https://video.wixstatic.com/video/535e9c_5a328cfc73cd48faaf868157310db54e/720p/mp4/file.mp4
  vsl5: 'https://video.wixstatic.com/video/535e9c_18fde3807d574e5d9495f19e68a7dceb/720p/mp4/file.mp4', // antes das 20 frases do 2º teste (38s)
  preparacao: 'https://video.wixstatic.com/video/535e9c_cedf8418123c458e976dcd36a2f16a65/720p/mp4/file.mp4', // preparação para a sessão (32s)
  vsl4: 'https://video.wixstatic.com/video/535e9c_3042e25d4fe947b1bc00a9c9ce57bca5/720p/mp4/file.mp4', // nome antigo, usado pela /aula/ até a página nova
  precoEm: 0,
  ofertaEm: 0,
  faixa2Em: 0,
  // Onde ela paga: 'stripe' (pagamento dentro do site) ou 'hubla' (checkout da Hubla)
  pagamento: 'hubla',
  hublaTeste: 'https://pay.hubla.com.br/S69ptmLjFHCNhdU6Gf5o', // O Amor que Eu Mereço (Airon, 15/12)
  hublaVirada: 'https://pay.hubla.com.br/lhLoKnMkdyZf8rwT2TmG', // Minha Virada no Amor, compra direta (Airon, 15/12)
  // Links da Hubla: o Airon troca os preços lá. Os links abaixo ainda têm o valor antigo no nome do plano (14686, 19500): trocar pelos novos quando ele mandar.
  hublaUpgrade12: 'https://pay.hubla.com.br/E7OuOLJhqBSnTheYSycf/upsell?plan=E7OuOLJhqBSnTheYSycf_one_time_14686_BRL&installments=12', // upgrade 1 clique, 12x no cartão (Airon, 15/12)
  hublaUpgrade1: 'https://pay.hubla.com.br/E7OuOLJhqBSnTheYSycf/upsell?plan=E7OuOLJhqBSnTheYSycf_one_time_14686_BRL&installments=1', // à vista: mesmo padrão do link de 12x, CONFERIR no checkout
  hublaUpgrade: 'https://pay.hubla.com.br/E7OuOLJhqBSnTheYSycf', // upgrade comum (fim do 2º teste, sem 1 clique), confirmado pelo Airon em 15/12
  depoimentosAutorizados: true, // autorização por escrito recebida (Airon, 08/12)
  hublaSessao: 'https://pay.hub.la/lhLoKnMkdyZf8rwT2TmG/upsell?plan=lhLoKnMkdyZf8rwT2TmG_one_time_19500_BRL&installments=1', // 1 clique, à vista
  hublaSessao12: 'https://pay.hub.la/lhLoKnMkdyZf8rwT2TmG/upsell?plan=lhLoKnMkdyZf8rwT2TmG_one_time_19500_BRL&installments=12' // 1 clique, 12x (só cartão) da sessão
};
window.ROTULOS = {
  migalhas: 'A Que Recebeu Migalhas',
  'carrega-tudo': 'A Que Carrega Tudo Sozinha',
  invisivel: 'A Invisível',
  'coracao-fechado': 'A Que Fechou o Coração'
};
