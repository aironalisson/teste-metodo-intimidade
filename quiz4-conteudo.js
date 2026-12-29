/* Textos do quiz v4 (só feminino). Método Intimidade. Fonte: funil-jan/quiz-dados.json (29/12/2026).
   PODE mudar qualquer texto aqui. NÃO PODE mudar os "id" das respostas, o "rota" da pergunta 1,
   os "pontos" nem a ordem das telas sem avisar quem cuida do código: o servidor (quizv4-conteudo.js
   no Wix) e o teste automático conferem esses ids.
   Marcadores: {{n}} e {{total}} no contador. Sem travessão em nenhum texto.
   Sem capa (decisão do Airon, 29/12): a pessoa já vem do anúncio, então o quiz abre direto na pergunta 1. */
window.QUIZ4 = {
 "rodape": "Suas respostas ficam só entre nós.",
 "entrada": {
  "id": "p1",
  "pergunta": "Pra começar: qual dessas frases é a sua hoje?",
  "respostas": [
   {
    "id": "p1-1",
    "rota": "A",
    "texto": "Meu relacionamento terminou e eu ainda sofro.",
    "comentario": "Ele já saiu da sua vida. Da sua cabeça, ainda não."
   },
   {
    "id": "p1-2",
    "rota": "A",
    "texto": "Me envolvi com alguém que nunca assumiu nada comigo.",
    "comentario": "Você viveu a dor de um relacionamento sem nunca ter tido um."
   },
   {
    "id": "p1-3",
    "rota": "B",
    "texto": "Estou namorando, mas não estou feliz.",
    "comentario": "Você tem alguém. E mesmo assim falta alguma coisa."
   },
   {
    "id": "p1-4",
    "rota": "B",
    "texto": "Sou casada ou moro junto, mas não estou feliz.",
    "comentario": "Vocês dividem a casa. E você se sente sozinha dentro dela."
   }
  ]
 },
 "perguntas": [
  {
   "id": "p2",
   "papel": "Dor principal (define o padrão do resultado)",
   "A": {
    "pergunta": "O que mais dói quando você lembra dessa história?",
    "respostas": [
     {
      "id": "valor",
      "texto": "Dei tudo e não fui valorizada.",
      "comentario": "Você deu o seu melhor. E recebeu o resto."
     },
     {
      "id": "peso",
      "texto": "Carreguei tudo sozinha.",
      "comentario": "Você queria um parceiro. Ficou com mais uma pessoa pra cuidar."
     },
     {
      "id": "apaga",
      "texto": "Deixei de ser eu pra não perder ele.",
      "comentario": "Você fez de tudo pra não perder ele. E foi se perdendo."
     },
     {
      "id": "confianca",
      "texto": "Fui traída ou enganada.",
      "comentario": "A mentira acabou. A dúvida ficou com você."
     }
    ]
   },
   "B": {
    "pergunta": "O que mais dói hoje dentro dessa relação?",
    "respostas": [
     {
      "id": "valor",
      "texto": "Não me sinto valorizada.",
      "comentario": "Você está na vida dele. Mas não se sente importante pra ele."
     },
     {
      "id": "peso",
      "texto": "Carrego tudo sozinha.",
      "comentario": "Se você cuida de tudo, quem cuida de você?"
     },
     {
      "id": "apaga",
      "texto": "Estou deixando de ser eu pra evitar briga.",
      "comentario": "Cada “tanto faz” que você diz é um pedaço seu que fica pra trás."
     },
     {
      "id": "confianca",
      "texto": "Fui traída ou enganada e não consigo mais confiar.",
      "comentario": "Você dorme ao lado de alguém em quem não consegue mais acreditar."
     }
    ]
   }
  },
  {
   "id": "p3",
   "papel": "Cena de reconhecimento (ela se vê na tela)",
   "A": {
    "pergunta": "Qual dessas cenas já aconteceu com você?",
    "respostas": [
     {
      "id": "p3-1",
      "texto": "Olhei o perfil dele pra ver o que ele estava fazendo.",
      "comentario": "Você procura ele na tela porque ainda procura uma resposta."
     },
     {
      "id": "p3-2",
      "texto": "Escrevi uma mensagem pra ele e apaguei antes de mandar.",
      "comentario": "A mensagem foi apagada. A vontade de mandar, não."
     },
     {
      "id": "p3-3",
      "texto": "Reli as nossas conversas antigas tentando entender.",
      "comentario": "Você já leu essas conversas muitas vezes. A resposta não estava lá."
     },
     {
      "id": "p3-4",
      "texto": "Chorei escondida pra ninguém perceber.",
      "comentario": "Você segura o choro na frente dos outros. E carrega isso sozinha."
     }
    ]
   },
   "B": {
    "pergunta": "Qual dessas cenas já aconteceu com você?",
    "respostas": [
     {
      "id": "p3-1",
      "texto": "Ensaiei uma conversa com ele e não tive coragem de falar.",
      "comentario": "Essa conversa já aconteceu muitas vezes. Só na sua cabeça."
     },
     {
      "id": "p3-2",
      "texto": "Fingi que estava tudo bem pra não brigar.",
      "comentario": "Fingir que está tudo bem cansa mais do que a briga."
     },
     {
      "id": "p3-3",
      "texto": "Fui dormir com raiva, virada pro outro lado.",
      "comentario": "Os dois na mesma cama, cada um de um lado. E ninguém dorme bem."
     },
     {
      "id": "p3-4",
      "texto": "Chorei escondida pra ninguém perceber.",
      "comentario": "Você segura o choro na frente dos outros. E carrega isso sozinha."
     }
    ]
   }
  },
  {
   "id": "p4",
   "papel": "Frequência (entra na conta da intensidade)",
   "ponto": true,
   "pergunta": "Quantas vezes essa história passa pela sua cabeça?",
   "respostas": [
    {
     "id": "p4-0",
     "pontos": 0,
     "resumo": "pensa nisso de vez em quando",
     "texto": "De vez em quando.",
     "comentario": "Mesmo de vez em quando, isso ainda pesa. Senão você não estaria aqui."
    },
    {
     "id": "p4-1",
     "pontos": 1,
     "resumo": "pensa nisso todo dia",
     "texto": "Todo dia.",
     "comentario": "Todo dia. Isso já virou parte da sua rotina."
    },
    {
     "id": "p4-2",
     "pontos": 2,
     "resumo": "pensa nisso várias vezes por dia",
     "texto": "Várias vezes por dia.",
     "comentario": "Várias vezes por dia. Fica difícil prestar atenção em qualquer outra coisa."
    },
    {
     "id": "p4-3",
     "pontos": 3,
     "resumo": "acorda e dorme pensando nisso",
     "texto": "Quase o tempo todo. Acordo e durmo pensando nisso.",
     "comentario": "O seu dia começa e termina com isso. Sobra pouco espaço pra você."
    }
   ]
  },
  {
   "id": "p5",
   "papel": "Custo (marca mais de uma; entra na conta da intensidade)",
   "multi": true,
   "ponto": true,
   "pergunta": "O que essa história já tirou de você?",
   "sub": "Pode marcar mais de uma.",
   "respostas": [
    {
     "id": "p5-1",
     "resumo": "o sono",
     "texto": "Meu sono."
    },
    {
     "id": "p5-2",
     "resumo": "a concentração no trabalho",
     "texto": "Minha concentração no trabalho."
    },
    {
     "id": "p5-3",
     "resumo": "a vontade de sair e ver gente",
     "texto": "Minha vontade de sair e ver gente."
    },
    {
     "id": "p5-4",
     "resumo": "a confiança em você",
     "texto": "Minha confiança em mim."
    }
   ],
   "comentario": "Essa história já saiu do coração e entrou no resto da sua vida."
  },
  {
   "id": "i1",
   "tipo": "pausa",
   "papel": "Tela de reforço 1 (valida e puxa pro fim)",
   "titulo": "Você não está exagerando.",
   "texto": "O que você marcou até aqui não é drama nem frescura. É o peso de quem sofre há tempo demais sem entender o porquê.",
   "texto2": "Faltam 7 perguntas pra eu te mostrar o que te prende nessa dor e por onde começar a sair.",
   "botao": "CONTINUAR"
  },
  {
   "id": "p6",
   "papel": "Tempo (entra na conta da intensidade)",
   "ponto": true,
   "pergunta": "Há quanto tempo você sofre com isso?",
   "respostas": [
    {
     "id": "p6-0",
     "pontos": 0,
     "resumo": "sofre com isso há menos de 1 mês",
     "texto": "Menos de 1 mês.",
     "comentario": "É recente. É agora que dá pra evitar que isso vire meses."
    },
    {
     "id": "p6-1",
     "pontos": 1,
     "resumo": "sofre com isso há meses",
     "texto": "De 1 a 6 meses.",
     "comentario": "São meses. Isso já deixou de ser uma fase."
    },
    {
     "id": "p6-2",
     "pontos": 2,
     "resumo": "sofre com isso há mais de 6 meses",
     "texto": "De 6 meses a 2 anos.",
     "comentario": "Quanto mais tempo passa, mais isso começa a parecer normal. E não é."
    },
    {
     "id": "p6-3",
     "pontos": 3,
     "resumo": "sofre com isso há mais de 2 anos",
     "texto": "Mais de 2 anos.",
     "comentario": "São mais de 700 dias vivendo assim. Você aguentou demais sozinha."
    }
   ]
  },
  {
   "id": "p7",
   "papel": "Repetição (entra na conta da intensidade; planta a ideia de padrão)",
   "ponto": true,
   "pergunta": "Você já viveu algo parecido antes?",
   "respostas": [
    {
     "id": "p7-0",
     "pontos": 0,
     "resumo": "vive isso pela primeira vez",
     "texto": "Não. É a primeira vez.",
     "comentario": "É a primeira vez. É o melhor momento pra não deixar virar costume."
    },
    {
     "id": "p7-1",
     "pontos": 1,
     "resumo": "já viveu isso uma vez antes",
     "texto": "Sim, uma vez.",
     "comentario": "Você achou que dessa vez seria diferente. Duas histórias parecidas já são um sinal."
    },
    {
     "id": "p7-2",
     "pontos": 2,
     "resumo": "já viveu isso algumas vezes",
     "texto": "Já aconteceu algumas vezes.",
     "comentario": "A pessoa muda. A história se repete."
    },
    {
     "id": "p7-3",
     "pontos": 3,
     "resumo": "sente que sempre vive a mesma história",
     "texto": "Parece que sempre vivo a mesma história.",
     "comentario": "Quando a história é sempre a mesma, isso tem nome: padrão. E padrão dá pra quebrar."
    }
   ]
  },
  {
   "id": "i2",
   "tipo": "autor",
   "papel": "Tela de reforço 2 (quem fala com ela)",
   "titulo": "Quem está te fazendo essas perguntas",
   "texto": "Sou Airon Pereira, autor do livro Como faço você me amar? e criador do Método Intimidade.",
   "texto2": "Fiz este teste pra te ajudar a ver o que te prende nessa dor. E por onde começar a sair dela. Faltam 5 perguntas.",
   "botao": "CONTINUAR"
  },
  {
   "id": "p8",
   "papel": "Reação (o que ela faz quando dói)",
   "A": {
    "pergunta": "Quando as coisas começavam a dar errado, o que você fazia?",
    "respostas": [
     {
      "id": "p8-1",
      "texto": "Fazia de tudo pra dar certo.",
      "comentario": "Você fazia de tudo. Ele fazia o mínimo."
     },
     {
      "id": "p8-2",
      "texto": "Cedia pra não perder ele.",
      "comentario": "Você cedia pra não perder. E perdia um pouco de você a cada vez."
     },
     {
      "id": "p8-3",
      "texto": "Esperava que ele percebesse o que eu sentia.",
      "comentario": "Você esperou um gesto que não veio."
     },
     {
      "id": "p8-4",
      "texto": "Me afastava pra não me machucar mais.",
      "comentario": "Você se afastou pra não sofrer. Mas o sofrimento foi junto."
     }
    ]
   },
   "B": {
    "pergunta": "Quando alguma coisa te machuca na relação, o que você faz?",
    "respostas": [
     {
      "id": "p8-1",
      "texto": "Tento conversar, mas nada muda.",
      "comentario": "Vocês já tiveram essa mesma conversa muitas vezes. E nada mudou."
     },
     {
      "id": "p8-2",
      "texto": "Cedo pra evitar mais problema.",
      "comentario": "Você evita a briga. E engole o que te machuca."
     },
     {
      "id": "p8-3",
      "texto": "Fico esperando que ele perceba.",
      "comentario": "Você espera que ele perceba. E continua esperando."
     },
     {
      "id": "p8-4",
      "texto": "Vou me afastando e perdendo a vontade de tentar.",
      "comentario": "Aos poucos, vocês viraram duas pessoas que só dividem a rotina."
     }
    ]
   }
  },
  {
   "id": "p9",
   "papel": "O que já tentou (vira o bloco “por que não resolveu”)",
   "pergunta": "O que você já tentou pra sair disso?",
   "respostas": [
    {
     "id": "amigos",
     "resumo": "já conversou com pessoas próximas",
     "texto": "Conversei com amigas ou família.",
     "comentario": "Cada pessoa te deu um conselho diferente. E você continuou sem saber o que fazer."
    },
    {
     "id": "internet",
     "resumo": "já procurou respostas na internet",
     "texto": "Procurei respostas na internet.",
     "comentario": "Você achou muitas dicas. Nenhuma falava da sua história."
    },
    {
     "id": "terapia",
     "resumo": "já fez terapia",
     "texto": "Fiz terapia.",
     "comentario": "Você já fez um caminho importante. E ainda ficou uma parte sem resposta."
    },
    {
     "id": "nada",
     "resumo": "ainda não tentou nada",
     "texto": "Ainda não tentei nada.",
     "comentario": "Você sabe que algo precisa mudar. Só não sabe por onde começar."
    }
   ]
  },
  {
   "id": "p10",
   "papel": "Futuro (o preço de não fazer nada)",
   "A": {
    "pergunta": "Se nada mudar, como você acha que vai estar daqui a 1 ano?",
    "respostas": [
     {
      "id": "p10-1",
      "resumo": "ainda presa nessa história",
      "texto": "Ainda presa nessa história.",
      "comentario": "Mais um ano presa a quem já foi embora. É isso que está em jogo."
     },
     {
      "id": "p10-2",
      "resumo": "vivendo a mesma história com outra pessoa",
      "texto": "Vivendo a mesma história com outra pessoa.",
      "comentario": "Troca a pessoa, a dor volta igual. Até você entender o que te prende."
     },
     {
      "id": "p10-3",
      "resumo": "sozinha e com medo de tentar de novo",
      "texto": "Sozinha e com medo de tentar de novo.",
      "comentario": "Esse medo é real. E não precisa ser o fim da sua história."
     },
     {
      "id": "p10-4",
      "resumo": "",
      "texto": "Prefiro nem pensar nisso.",
      "comentario": "Não pensar não faz o tempo parar. Ele passa do mesmo jeito."
     }
    ]
   },
   "B": {
    "pergunta": "Se nada mudar, como você acha que vai estar daqui a 1 ano?",
    "respostas": [
     {
      "id": "p10-1",
      "resumo": "do lado dele, mas cada vez mais longe",
      "texto": "Do lado dele, mas cada vez mais longe.",
      "comentario": "Dividir a cama e se sentir sozinha. Mais um ano disso pesa muito."
     },
     {
      "id": "p10-2",
      "resumo": "mais cansada e sem vontade de tentar",
      "texto": "Mais cansada e sem vontade de tentar.",
      "comentario": "Você já sabe pra onde isso vai. Por isso está aqui."
     },
     {
      "id": "p10-3",
      "resumo": "separada e sem entender o que aconteceu",
      "texto": "Separada e sem entender o que aconteceu.",
      "comentario": "Ninguém merece sair de uma história sem entender o que viveu."
     },
     {
      "id": "p10-4",
      "resumo": "",
      "texto": "Prefiro nem pensar nisso.",
      "comentario": "Não pensar não faz o tempo parar. Ele passa do mesmo jeito."
     }
    ]
   }
  },
  {
   "id": "p11",
   "papel": "Desejo (o que ela quer levar)",
   "A": {
    "pergunta": "Se pudesse resolver uma coisa agora, qual seria?",
    "respostas": [
     {
      "id": "p11-1",
      "texto": "Entender o que aconteceu.",
      "comentario": "Entender tira um peso enorme. Vamos por aí."
     },
     {
      "id": "p11-2",
      "texto": "Seguir em frente sem sofrer tanto.",
      "comentario": "Seguir em frente é possível. E começa com um passo pequeno."
     },
     {
      "id": "p11-3",
      "texto": "Saber o que fazer daqui pra frente.",
      "comentario": "Saber o próximo passo já muda o dia de amanhã."
     },
     {
      "id": "p11-4",
      "texto": "Não viver outra história igual.",
      "comentario": "Pra não repetir, primeiro a gente entende o que se repete."
     }
    ]
   },
   "B": {
    "pergunta": "Se pudesse resolver uma coisa agora, qual seria?",
    "respostas": [
     {
      "id": "p11-1",
      "texto": "Entender como a gente chegou nesse ponto.",
      "comentario": "Entender como chegaram aqui é o começo."
     },
     {
      "id": "p11-2",
      "texto": "Voltar a ser feliz dentro da relação.",
      "comentario": "Voltar a se sentir bem é um desejo justo."
     },
     {
      "id": "p11-3",
      "texto": "Saber se ainda vale a pena tentar.",
      "comentario": "Essa resposta fica mais clara quando você enxerga o padrão."
     },
     {
      "id": "p11-4",
      "texto": "Ter coragem pra tomar uma decisão.",
      "comentario": "Coragem vem mais fácil quando você sabe o que está vivendo."
     }
    ]
   }
  },
  {
   "id": "p12",
   "papel": "Pequeno sim (última antes do resultado; guarda o medo dela pro resultado e pras mensagens)",
   "pergunta": "Se eu te mostrasse um caminho pra sair dessa dor, você gostaria de conhecer?",
   "respostas": [
    {
     "id": "p12-1",
     "texto": "Sim. Eu quero muito.",
     "comentario": "Então vamos. O seu resultado está quase pronto."
    },
    {
     "id": "p12-2",
     "texto": "Quero, mas tenho medo de me frustrar de novo.",
     "comentario": "Esse medo faz sentido. Você já se machucou antes."
    },
    {
     "id": "p12-3",
     "texto": "Quero, mas não sei por onde começar.",
     "comentario": "Não precisa saber agora. O seu resultado mostra por onde começar."
    },
    {
     "id": "p12-4",
     "texto": "Talvez. Quero ver primeiro.",
     "comentario": "Tudo bem. Veja com calma."
    }
   ]
  }
 ],
 "imagens": {
  "p1": [
   "v2-p1-1",
   "v2-p1-2",
   "v2-p1-3",
   "v2-p1-4"
  ],
  "p2": {
   "A": [
    "v2-a-p3-1",
    "v2-a-p3-2",
    "v2-a-p3-3",
    "v2-a-p3-4"
   ],
   "B": [
    "v2-b-p4-1",
    "v2-b-p3-2",
    "v2-b-p3-3",
    "v2-b-p3-4"
   ]
  },
  "p3": {
   "A": [
    "v2-a-p4-4",
    "v2-a-p4-1",
    "a1-m",
    "v2-a-p2-1"
   ],
   "B": [
    "v2-b-p4-4",
    "b6-f",
    "v2-b-p3-1",
    "v2-a-p2-1"
   ]
  },
  "p4": {
   "A": [
    "v2-a-p2-4",
    "v2-a-p6-2",
    "v2-a-p2-2",
    "v2-a-p6-1"
   ],
   "B": [
    "v2-a-p2-4",
    "v2-a-p6-2",
    "v2-a-p2-2",
    "v2-a-p6-4"
   ]
  },
  "p5": [
   "v2-b-p4-3",
   "v2-a-p4-2",
   "v2-a-p2-3",
   "v2-b-p6-3"
  ],
  "p8": {
   "A": [
    "v2-a-p7-1",
    "v2-a-p7-2",
    "v2-a-p7-3",
    "v2-a-p7-4"
   ],
   "B": [
    "b2-i",
    "v2-b-p7-2",
    "v2-b-p7-3",
    "v2-b-p7-4"
   ]
  },
  "p9": [
   "v2-a-p5-1",
   "v2-a-p5-2",
   "v2-a-p5-3",
   "v2-a-p5-4"
  ],
  "p11": {
   "A": [
    "v2-a-p8-1",
    "v2-a-p8-2",
    "v2-a-p8-3",
    "v2-a-p8-4"
   ],
   "B": [
    "v2-b-p8-1",
    "v2-a-p4-3",
    "v2-b-p8-3",
    "v2-b-p8-4"
   ]
  },
  "pausa": "capa-720"
 },
 "analise": {
  "titulo": "Montando o seu resultado...",
  "passos": [
   "Lendo as suas respostas",
   "Encontrando o padrão que te prende",
   "Medindo o tamanho da sua dor hoje"
  ]
 },
 "captura": {
  "titulo": "Seu resultado está pronto.",
  "sub": "Me diga o seu nome e o seu WhatsApp. Eu te mando o link do seu resultado, pra você ler de novo quando quiser. E posso te avisar do próximo passo.",
  "botao": "VER MEU RESULTADO",
  "pular": "Ver sem salvar",
  "rodape": "Suas respostas não vão pro WhatsApp. Seu número fica só com a gente.",
  "campoNome": "Seu primeiro nome",
  "campoZap": "Seu WhatsApp com DDD",
  "exemploZap": "(11) 91234-5678",
  "erroNome": "Escreva o seu primeiro nome.",
  "erroZap": "Confira seu WhatsApp com DDD.",
  "consentimento": "Ao tocar em VER MEU RESULTADO, você aceita receber mensagens minhas no WhatsApp sobre o seu resultado e o próximo passo. Você pode sair quando quiser.",
  "abrindo": "Abrindo o seu resultado..."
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
 "ui": {
  "voltar": "Voltar",
  "contador": "{{n}} de {{total}}",
  "continuar": "CONTINUAR",
  "autor": "Por Airon Pereira, autor de Como faço você me amar? e criador do Método Intimidade.",
  "politica": "Política de privacidade",
  "politicaLink": "https://www.metodointimidade.com.br/pol%C3%ADtica-de-privacidade"
 }
};
