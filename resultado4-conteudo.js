/* Textos da página de resultado v4 (/meu-resultado/), da oferta do material e do encontro ao vivo.
   Fonte: funil-jan/resultado-dados.json (29/12/2026). PODE mudar qualquer texto aqui.
   Marcadores: {{nome}}, {{doPadrao}}, {{futuro}} (resposta da pergunta 10 sem o ponto final),
   {{desejo}} (resposta da pergunta 11), {{resumo}}, {{resumos}}, {{total}}, {{parcela}}, {{aVista}},
   {{totalParcelado}}, {{proximoEncontro}}. O preço cobrado e o link do checkout ficam na Hubla e no config.js.
   O preço da sessão (upsell) NÃO aparece nesta página: sem âncora de sessão (decisão de 29/12).
   Os relatos só aparecem com CONFIG.depoimentosAutorizados ligado. Sem travessão em nenhum texto. */
window.RESULTADO4 = {
 "padroes": {
  "valor": {
   "nome": "O padrão de quem ama mais do que recebe",
   "doNome": "do padrão de quem ama mais do que recebe",
   "A": {
    "frase": "Você deu o seu melhor. E recebeu o resto.",
    "texto": "Era você que mandava mensagem, marcava e esperava. Você só queria que, uma vez, o “tô com saudade” viesse dele. Quando não deu certo, você começou a se perguntar o que faltou em você. Mas fazer mais por alguém não faz essa pessoa te amar mais.",
    "seNada": "Enquanto você achar que o problema é o seu valor, vai continuar aceitando pouco. E quem oferece pouco vai continuar aparecendo.",
    "aula": "Vou te mostrar a diferença entre quem gosta da sua atenção e quem quer mesmo estar com você."
   },
   "B": {
    "frase": "Você está na vida dele. Mas não se sente importante.",
    "texto": "Você chega com uma novidade boa. Ele diz “só um minuto” e continua no celular. Quando ele olha pra você, a vontade de contar já passou. Não são os grandes gestos que fazem falta. É a conversa, o abraço sem pedir, alguém que pergunta como foi o seu dia. É sentir falta de quem está do seu lado.",
    "seNada": "A distância não fica parada. Se nada mudar, ela cresce um pouco a cada mês. Até vocês virarem dois estranhos, um do lado do outro.",
    "aula": "Vou te ajudar a falar do que você sente falta e a ver se ele também quer ficar mais perto."
   }
  },
  "peso": {
   "nome": "O padrão de quem carrega tudo",
   "doNome": "do padrão de quem carrega tudo",
   "A": {
    "frase": "Você queria um parceiro. Ficou com mais uma pessoa pra cuidar.",
    "texto": "Era você que lembrava, resolvia e puxava a conversa. Até pra fazer as pazes. E no dia difícil, quando você precisou, não tinha ninguém do outro lado. Você não queria alguém pra resolver a sua vida. Queria alguém pra dividir.",
    "seNada": "Se nada mudar, fica fácil escolher de novo alguém que deixa você carregar tudo. E a próxima história começa igual.",
    "aula": "Vou te mostrar como saber, logo no começo, se alguém vai estar do seu lado nos dias difíceis."
   },
   "B": {
    "frase": "Até pra ter ajuda, você tem trabalho.",
    "texto": "“Era só pedir.” Mas se é você que lembra, pede e confere, o trabalho continua sendo seu. Você queria descansar sem ter que deixar tudo pronto antes. É um cansaço que uma noite de sono não resolve.",
    "seNada": "Você vai continuar dando conta. Até o dia em que o cansaço vira raiva. E a raiva vira distância.",
    "aula": "Vou te mostrar como dividir o peso, pra você não ter que pedir a mesma coisa todo dia."
   }
  },
  "apaga": {
   "nome": "O padrão de quem se apaga",
   "doNome": "do padrão de quem se apaga",
   "A": {
    "frase": "Você fez de tudo pra não perder ele. E quem você perdeu foi você.",
    "texto": "Primeiro você deixou um programa pra depois. Depois, uma opinião. Depois, um plano. Cada vez parecia pouco. No fim, você ficou sem ele e sem saber direito quem você é sem ele. Talvez você sinta falta dele. E também das amigas, dos seus planos e do que te fazia feliz.",
    "seNada": "Se nada mudar, na próxima relação você começa a ceder de novo, logo no começo. E a história se repete com outra pessoa.",
    "aula": "Vou te mostrar como voltar pra você, mesmo com saudade dele."
   },
   "B": {
    "frase": "Pra não brigar, você foi sumindo da sua própria relação.",
    "texto": "Você diz “tanto faz”, mas sabe o que quer. Só de pensar na briga, você desiste. Uma vez parecia pouco. Hoje você olha pra sua vida e quase não acha nada que seja só seu.",
    "seNada": "Daqui a um ano, você vai ter cedido em mais coisas. E ele vai continuar achando que está tudo bem, porque você não diz nada.",
    "aula": "Vou te ajudar a ter espaço pra você dentro da relação, sem viver em guerra."
   }
  },
  "confianca": {
   "nome": "O padrão da confiança quebrada",
   "doNome": "do padrão da confiança quebrada",
   "A": {
    "frase": "A mentira acabou. A dúvida ficou com você.",
    "texto": "Você volta nas conversas e nas promessas tentando saber o que era verdade. E se pergunta: “Como eu não vi isso antes?” Você confiou. Quem escolheu mentir foi ele. Mesmo assim, a culpa que era dele foi ficando com você.",
    "seNada": "Sem resolver isso, você entra na próxima história desconfiando de tudo. Ou não entra em nenhuma.",
    "aula": "Vou te ajudar a largar uma culpa que não é sua e a confiar de novo nas suas escolhas."
   },
   "B": {
    "frase": "Você quer confiar. Mas a dúvida volta.",
    "texto": "Ele disse “pode confiar em mim”. Mesmo assim, um atraso, uma mensagem ou uma mudança de planos traz tudo de volta. Querer confiar e conseguir confiar são coisas diferentes.",
    "seNada": "Viver vigiando cansa. Sem saber o que olhar pra decidir, você fica presa entre ficar e ir embora.",
    "aula": "Vou te mostrar o que olhar no dia a dia pra saber se vale tentar de novo."
   }
  }
 },
 "porQueNaoResolveu": {
  "amigos": "Quem gosta de você dá conselho pensando no que faria no seu lugar. Cada um falou uma coisa. Ninguém olhou pro que se repete na sua história.",
  "internet": "As dicas da internet são feitas pra todo mundo. A sua história é só sua.",
  "terapia": "A terapia é um caminho importante. Aqui o foco é outro: o que fazer no amor, no dia a dia, com exercícios práticos.",
  "nada": "Você ainda não tentou porque não sabia por onde começar. Agora você já sabe o que está te prendendo."
 },
 "intensidade": [
  {
   "ate": 4,
   "rotulo": "MODERADA",
   "frase": "Ainda está no começo. É a melhor hora pra sair disso, antes que cresça."
  },
  {
   "ate": 8,
   "rotulo": "ALTA",
   "frase": "Isso já ocupa uma parte grande da sua vida. E não costuma passar sozinho."
  },
  {
   "ate": 12,
   "rotulo": "MUITO ALTA",
   "frase": "Isso já tomou conta dos seus dias. Está na hora de buscar uma saída."
  }
 ],
 "resultado": {
  "selo": "SEU RESULTADO",
  "sobreNome": "{{nome}}, pelo que você me contou, o nome do que você está vivendo é:",
  "sobreNomeSemNome": "Pelo que você me contou, o nome do que você está vivendo é:",
  "seloMedidor": "O TAMANHO DA SUA DOR HOJE",
  "escala": [
   "Moderada",
   "Alta",
   "Muito alta"
  ],
  "totalModelo": "{{total}} de 12",
  "notaIntensidade": "Essa conta usa 4 respostas suas: quantas vezes você pensa nisso, há quanto tempo, se já viveu isso antes e o que isso já tirou de você. Vai de 0 a 12.",
  "tituloContou": "O que você me contou",
  "contouModeloUma": "Você {{resumo}}.",
  "contouModeloCusto": "Isso já tirou de você {{resumos}}.",
  "tituloSeNada": "O que acontece se nada mudar",
  "seNadaPergunta": "Agora pensa: se tudo continuar assim, como você vai estar daqui a um ano?",
  "tituloTentou": "Por que o que você tentou não resolveu",
  "ponteTitulo": "Eu imagino que esteja difícil.",
  "ponte": [
   "Tudo isso que você me contou pesa. E talvez você não esteja vendo uma saída.",
   "A saída existe. Dá pra viver um amor leve de verdade. E eu posso te mostrar como."
  ],
  "pontePergunta": "E tem uma coisa boa nisso tudo: você não precisa esperar ele mudar. A parte que depende de você dá pra começar hoje.",
  "desejoModelo": "Você me disse o que mais quer agora: “{{desejo}}”",
  "compromisso": {
   "p12-1": "Você disse que quer muito sair dessa dor. Então vamos começar hoje.",
   "p12-2": "Você disse que tem medo de se frustrar de novo. Por isso o primeiro passo é pequeno, e você tem 30 dias pra decidir se fica com ele.",
   "p12-3": "Você disse que não sabe por onde começar. Eu te mostro por onde.",
   "p12-4": "Você disse que quer ver primeiro. Tudo bem. Leia até o fim, com calma."
  },
  "compromissoEncontro": {
   "p12-1": "Você disse que quer muito sair dessa dor. Então vamos começar logo. Tem encontro todo dia útil.",
   "p12-2": "Você disse que tem medo de se frustrar de novo. Por isso o primeiro passo é de graça, e você pode só ouvir.",
   "p12-3": "Você disse que não sabe por onde começar. No encontro, eu te mostro por onde.",
   "p12-4": "Você disse que quer ver primeiro. Tudo bem. No encontro você pode só ouvir."
  },
  "ponteFinalMaterial": "Foi pra isso que eu criei O Amor que Eu Mereço: o seu primeiro passo pra sair {{doPadrao}} e viver um amor leve de verdade.",
  "ponteFinalEncontro": "Por isso eu quero te convidar pro meu encontro ao vivo. É de graça e dura uma hora. Lá eu vou te mostrar como sair da dor do amor e o primeiro passo pra sair {{doPadrao}} e viver um amor leve de verdade.",
  "aviso": "Material educacional de reflexão. Não é diagnóstico psicológico, nem garante mudanças na outra pessoa.",
  "futuroModelo": "Você mesma respondeu: “{{futuro}}.”",
  "futuroNemPensar": "Você preferiu nem pensar nisso. Eu entendo. Mas não pensar não faz o tempo parar.",
  "futuroNemPensarIds": [
   "p10-4"
  ]
 },
 "produto": {
  "nome": "O Amor que Eu Mereço",
  "parcela": "R$ 48,14",
  "aVista": "à vista",
  "totalParcelado": "ou 12x de R$ 4,90 no cartão",
  "garantia": "30 dias de garantia",
  "itens": [
   "Seu plano, feito pro seu caso",
   "Dez exercícios personalizados",
   "Livro Como faço você me amar?"
  ]
 },
 "oferta": {
  "selo": "O SEU PRIMEIRO PASSO",
  "titulo": "O Amor que Eu Mereço",
  "sub": "Um plano pra você saber o que fazer a partir de hoje pra sair {{doPadrao}}. Mesmo que ele não mude.",
  "amostraLegenda": "Páginas de um plano de exemplo. O seu sai feito pro seu caso.",
  "tituloItens": "O que você recebe",
  "itensDetalhe": [
   {
    "titulo": "Seu plano, feito pro seu caso",
    "texto": "Você responde 20 frases rápidas e o plano fica pronto na hora, no seu celular."
   },
   {
    "titulo": "Dez exercícios simples",
    "texto": "Um de cada vez, pra fazer no dia a dia. Você sabe o que fazer amanhã."
   },
   {
    "titulo": "O livro Como faço você me amar?",
    "texto": "O livro que eu escrevi pra quem quer viver um amor diferente."
   }
  ],
  "tituloComo": "Como funciona",
  "como": [
   "Você garante o seu acesso aqui.",
   "Assim que o pagamento é aprovado, você recebe o link no seu e-mail.",
   "Você responde as 20 frases no celular, quando quiser.",
   "O seu plano fica pronto na hora, com os dez exercícios e o livro."
  ],
  "ancora": "Tudo isso por {{parcela}}, uma vez só. E se não for pra você, você tem 30 dias pra pedir o dinheiro de volta.",
  "botao": "QUERO SAIR DESSE PADRÃO",
  "botao2": "QUERO O MEU PLANO",
  "seguro": "Pagamento seguro · 30 dias de garantia",
  "garantiaTitulo": "Você tem 30 dias pra decidir",
  "garantia": "Receba o plano, leia e comece os exercícios. Se achar que não é pra você, é só pedir o seu dinheiro de volta em até 30 dias. O risco fica comigo. Pra pedir, é só pedir pela Hubla ou me chamar no WhatsApp.",
  "tituloRelatos": "O que falam do Airon",
  "depoimentos": [
   {
    "texto": "uma abordagem diferente de tudo q já tinha visto",
    "contexto": "Relato de uma pessoa que conheceu o trabalho do Airon pelo Instagram.",
    "autorizacao": "autorizado pelo Airon (29/12)"
   },
   {
    "texto": "Foi libertador.",
    "contexto": "Rose, depois de uma live do Airon.",
    "autorizacao": "autorizado pelo Airon (29/12)"
   }
  ],
  "relatosNota": "Relatos de contatos anteriores com o Airon. Não são resultados do plano.",
  "autor": "Eu sou Airon Pereira. Escrevi o livro Como faço você me amar? e criei o Método Intimidade. Já conversei com mais de 200 mulheres sobre a dor no amor. Esse plano usa o mesmo caminho do livro, em passos pequenos.",
  "duvidasTitulo": "Dúvidas comuns",
  "duvidas": [
   {
    "p": "Preciso contar a minha história pra alguém?",
    "r": "Não. Você responde sozinha, no seu celular. Ninguém vê as suas respostas."
   },
   {
    "p": "Serve se eu ainda estou com ele?",
    "r": "Sim. O plano é feito pra quem terminou e pra quem está junto."
   },
   {
    "p": "Quando eu recebo?",
    "r": "Na hora. O link chega no seu e-mail assim que o pagamento é aprovado. Você responde 20 frases curtas e o plano fica pronto."
   },
   {
    "p": "É seguro pagar?",
    "r": "Sim. O pagamento é feito pela Hubla, uma plataforma de pagamento segura. Você recebe o acesso no seu e-mail."
   },
   {
    "p": "E se eu não gostar?",
    "r": "Você pede o dinheiro de volta em até 30 dias, pela Hubla ou falando comigo no WhatsApp."
   },
   {
    "p": "Isso é terapia?",
    "r": "Não. É um material educacional, com reflexões e exercícios práticos. Não substitui terapia."
   }
  ],
  "fechoTitulo": "Daqui a um ano, você pode estar no mesmo lugar. Ou pode estar um ano mais perto do amor que você merece.",
  "fecho": "Agora você já sabe o que está te prendendo. O plano te mostra o primeiro passo pra sair disso.",
  "barra": {
   "linha1": "{{parcela}}",
   "linha2": "30 dias de garantia",
   "botao": "QUERO O MEU PLANO"
  },
  "aviso": "Material educacional de reflexão. Não é diagnóstico psicológico, nem garante mudanças na outra pessoa."
 },
 "encontro": {
  "selo": "ENCONTRO GRATUITO AO VIVO",
  "titulo": "Quando o amor dói: o que fazer agora",
  "rotaB": "Serve também pra quem está namorando ou casada.",
  "conviteModelo": "padroes[id][trilha].aula",
  "airon": {
   "nome": "Com Airon Pereira",
   "linha": "Criador do Método Intimidade"
  },
  "garantias": [
   "Grátis e ao vivo, pelo celular",
   "Você não precisa contar a sua história",
   "Você pode só ouvir",
   "Você escolhe o melhor dia"
  ],
  "levaTitulo": "O que você leva do encontro",
  "leva": [
   "Como sair da dor do amor.",
   "Entender melhor o que você está vivendo.",
   "O primeiro passo pra sair {{doPadrao}}."
  ],
  "agenda": {
   "proximo": "Próximo encontro",
   "fuso": "Horário de Brasília",
   "botao": "QUERO ESSE HORÁRIO",
   "outro": "Não consegue esse horário? Escolha outro aqui",
   "sob": "Em grupo, pela internet. Você pode só ouvir."
  },
  "passosTitulo": "Como participar",
  "passos": [
   "Escolha o horário. Veja o melhor dia pra você.",
   "Entre no grupo do WhatsApp. O link do encontro chega lá.",
   "Entre no encontro. No dia, abra o grupo e toque no link."
  ],
  "botaoFinal": "QUERO PARTICIPAR",
  "tituloRelatos": "O que falam do Airon",
  "depoimentos": [
   {
    "texto": "Foi libertador.",
    "contexto": "Rose, depois de uma live do Airon.",
    "autorizacao": "autorizado pelo Airon (29/12)"
   },
   {
    "texto": "Podemos recomeçar.",
    "contexto": "Janice, depois de conversar com o Airon.",
    "somenteTrilha": "B",
    "autorizacao": "autorizado pelo Airon (29/12)"
   }
  ],
  "fechoTitulo": "Daqui a um ano, você pode estar no mesmo lugar. Ou pode ter dado o primeiro passo.",
  "fecho": "O encontro é de graça e dura uma hora. Você só precisa separar esse tempo e abrir o link no celular.",
  "barra": {
   "linha1": "Encontro grátis ao vivo",
   "linha2": "Próximo: {{proximoEncontro}}",
   "botao": "QUERO PARTICIPAR"
  },
  "rodape": "O encontro é grátis. No final, vou te mostrar como continuar comigo. Só entra quem quiser.",
  "aviso": "Material educacional de reflexão. Não é diagnóstico psicológico, nem garante mudanças na outra pessoa.",
  "agendaTextos": {
   "escolher": "Escolha o dia e a hora",
   "vazio": "Ainda não tem horário. Volte mais tarde.",
   "fechar": "Fechar",
   "nome": "Seu nome",
   "zap": "Seu WhatsApp com DDD",
   "exemploZap": "(11) 91234-5678",
   "confirmar": "CONFIRMAR MEU HORÁRIO",
   "salvando": "Salvando...",
   "aviso": "Vou te mandar o aviso do encontro no seu WhatsApp.",
   "outroForm": "Escolher outro horário",
   "seu": "Seu encontro: {{quando}} (horário de Brasília).",
   "agoraGrupo": "Agora entre no grupo do WhatsApp. O link do encontro chega lá.",
   "entrouGrupo": "Você entrou no grupo? O link do encontro chega lá.",
   "grupo": "ENTRAR NO GRUPO DO WHATSAPP",
   "trocar": "Trocar horário",
   "calendario": "Salvar na agenda",
   "verHorario": "VER MEU HORÁRIO",
   "comecaEm": "Começa em {{tempo}}",
   "passou": "Esse horário já passou. Escolha outro.",
   "erroNome": "Escreva seu nome.",
   "erroZap": "Confira seu WhatsApp com DDD.",
   "erroSalvar": "Não consegui salvar seu horário. Tente de novo.",
   "hoje": "Hoje",
   "amanha": "Amanhã",
   "calTitulo": "Quando o amor dói: o que fazer agora (encontro ao vivo com Airon)",
   "calTexto": "O link do encontro chega no grupo do WhatsApp. Abra o grupo no horário do encontro.",
   "calAlarme": "O encontro começa em 15 minutos"
  }
 },
 "ui": {
  "carregando": "Preparando o seu resultado...",
  "erro": "Não achei o seu resultado. Abra o link que você recebeu ou faça o teste de novo.",
  "refazer": "FAZER O TESTE",
  "privado": "Resultado privado",
  "abrindo": "Abrindo o pagamento...",
  "ouAVista": "{{aVista}}",
  "totalParcelado": "{{totalParcelado}}",
  "relatoAspas": "“{{texto}}”"
 }
};
