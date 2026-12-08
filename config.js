// Configuração pública do funil (nada secreto aqui: chaves e preços ficam no Wix)
window.CONFIG = {
  api: 'https://www.metodointimidade.com.br/_functions/',
  pixel: '901077246011978',
  stripePk: 'pk_test_51UEX3ULInxjsICOiAjri4QopaAQyhHcuIFYPz01VuGYyiUZgGZjDg8ZMYRgiMYniPiBQRF7nHOut6gWae5bwWXSG00OI2dZQuT',
  preco: 'R$48,14',
  precoSessao: 'R$195,00',
  // Preço mostrado nas ofertas (só parcelado, como está na Hubla)
  parcelaTeste: ['10x de', 'R$5,70'],
  parcelaSessao: ['12x de', 'R$19,82'],
  aVistaTeste: 'R$48,14',
  aVistaSessao: 'R$195,00',
  grupoAula: 'https://chat.whatsapp.com/B5rOiFK7xFdAHNfCg0r7gh',
  whatsappAiron: '5511999235360', // número com DDI e DDD, só números
  agendar: 'https://www.metodointimidade.com.br/agendar',
  // Vídeos (endereço .mp4 ou do player). Vazio = vídeo ainda não gravado.
  // VSL 1 tem 4 versões: uma por rótulo.
  // Vídeos (720p: o mesmo vídeo do Wix, bem mais leve para o celular)
  // Vazio = sem vídeo (a oferta aparece direto)
  vsl1: 'https://video.wixstatic.com/video/535e9c_f9f5c29be91147aead41f46c56d830d5/720p/mp4/file.mp4',
  vsl2: 'https://video.wixstatic.com/video/535e9c_8f979a413f984e6db90ea166fd9db3d8/720p/mp4/file.mp4',
  vsl3: 'https://video.wixstatic.com/video/535e9c_78a15cb701604ccba05bcd9dbf042a2b/720p/mp4/file.mp4',
  vsl4: 'https://video.wixstatic.com/video/535e9c_0f61d316cf1242d09ceef44542e4e3b1/720p/mp4/file.mp4',
  precoEm: 0,
  ofertaEm: 0,
  faixa2Em: 0,
  // Onde ela paga: 'stripe' (pagamento dentro do site) ou 'hubla' (checkout da Hubla)
  pagamento: 'hubla',
  hublaTeste: 'https://hub.la/r/oamorqueeumereco', // checkout direto do R$49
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
