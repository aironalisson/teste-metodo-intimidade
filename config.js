// Configuração pública do funil (nada secreto aqui: chaves e preços ficam no Wix)
window.CONFIG = {
  api: 'https://www.metodointimidade.com.br/_functions/',
  pixel: '901077246011978',
  stripePk: 'pk_test_51UEX3ULInxjsICOiAjri4QopaAQyhHcuIFYPz01VuGYyiUZgGZjDg8ZMYRgiMYniPiBQRF7nHOut6gWae5bwWXSG00OI2dZQuT',
  preco: 'R$49',
  precoSessao: 'R$197',
  // Preço mostrado nas ofertas (só parcelado, como está na Hubla)
  parcelaTeste: ['10x de', 'R$5,70'],
  parcelaSessao: ['12x de', 'R$19,90'],
  aVistaTeste: 'R$48,14',
  aVistaSessao: 'R$195,00',
  grupoAula: 'https://chat.whatsapp.com/B5rOiFK7xFdAHNfCg0r7gh',
  whatsappAiron: '5511999235360', // número com DDI e DDD, só números
  agendar: 'https://www.metodointimidade.com.br/agendar',
  // Vídeos (endereço .mp4 ou do player). Vazio = vídeo ainda não gravado.
  // VSL 1 tem 4 versões: uma por rótulo.
  // Vídeos (720p: o mesmo vídeo do Wix, bem mais leve para o celular)
  // Vazio = sem vídeo (a oferta aparece direto)
  vsl1: {
    migalhas: 'https://video.wixstatic.com/video/535e9c_9a7de08214af478c955c445967f289f0/720p/mp4/file.mp4',
    'carrega-tudo': 'https://video.wixstatic.com/video/535e9c_76cb8f72f01a45dba50d5e71d57502af/720p/mp4/file.mp4',
    invisivel: 'https://video.wixstatic.com/video/535e9c_25c3b66950fc4d69ab20b2c3bd93478d/720p/mp4/file.mp4',
    'coracao-fechado': 'https://video.wixstatic.com/video/535e9c_d352c75f90774d248d968871320f6847/720p/mp4/file.mp4'
  },
  vsl2: 'https://video.wixstatic.com/video/535e9c_3698799c6a4c45c3a54015bb874464de/720p/mp4/file.mp4',
  vsl3: 'https://video.wixstatic.com/video/535e9c_83cf8f5bc8704905ae48e768dbe290b1/720p/mp4/file.mp4',
  precoEm: 268, // 4:28: o preço aparece no cartão quando o Airon fala dele
  faixa2Em: 0, // segundo em que abre a faixa "O que o seu resultado significa" (0 = no fim do vídeo)
  ofertaEm: 195, // segundo do vídeo em que o cartão da oferta aparece (3:15, quando o Airon começa a falar do teste e do livro)
  // Onde ela paga: 'stripe' (pagamento dentro do site) ou 'hubla' (checkout da Hubla)
  pagamento: 'hubla',
  hublaTeste: 'https://hub.la/g/S69ptmLjFHCNhdU6Gf5o', // checkout do R$49
  hublaSessao: 'https://hub.la/r/sessaodediagnostico' // 1 clique da sessão
};
window.ROTULOS = {
  migalhas: 'A Que Recebeu Migalhas',
  'carrega-tudo': 'A Que Carrega Tudo Sozinha',
  invisivel: 'A Invisível',
  'coracao-fechado': 'A Que Fechou o Coração'
};
