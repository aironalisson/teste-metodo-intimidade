# Painel administrativo — integração Wix / GitHub

## Entrega
Interface estática responsiva em `/painel/`: index.html, painel.css, painel.js.
Nenhuma credencial, telefone, registro de compra ou base de dados está embutida no código. Não publicar o painel como se já estivesse integrado. O endpoint abaixo é um **contrato proposto**, não uma API existente verificada. Adaptar o servidor Velo real, preservando coleções, CRM, histórico, etiquetas, webhooks e integrações antigas. Não alterar o funil público como parte desta tarefa.

## Autenticação e autorização
O painel usa POST https://www.metodointimidade.com.br/_functions/painelAdmin, Authorization: Bearer <token>, Content-Type: application/json.
Implementar emissão de token temporário e revogável por sessão administrativa autenticada no Wix (preferir login Wix com função de administrador), com escopos de leitura e escrita de observações. Token curto, não reutilizar API key, senha Wix nem token Hubla; não incluir em URL ou JS. Validar token, expiração, escopo e autorização do objeto em **cada** chamada. Rate limit, auditoria de consultas e alterações, revogação e tratamento de erros. O front mantém token somente em memória, limpa ao sair ou deixar a página. Não confiar no front para segurança.

Configurar OPTIONS e POST, CORS somente para origens HTTPS exatas onde o GitHub Pages é publicado (confirmar CNAME/origem real), permitindo Authorization e Content-Type. Sem Access-Control-Allow-Origin: *. Respostas JSON com Cache-Control: no-store, sem dados sensíveis em logs, sem redirecionamento. 401/403 para acesso inválido; 400/422 para entrada inválida. Não expor coleções publicamente. Nunca usar identificadores de sessão como credencial de administrador. Minimizar dados pessoais, telefone mascarado por padrão, telefone completo apenas na ficha com permissão e consentimento. Não usar dados íntimos para pixel ou anúncios. Rever LGPD, retenção e exclusão.

## Contrato
Requisição: { "action": "summary", "filters": { "de": "AAAA-MM-DD", "ate": "AAAA-MM-DD" } }
Resposta: { "ok": true, "data": { ... } }. Sem dados: valores desconhecidos = null, arrays disponíveis sem registros = []; zero somente quando coleta completa confirma ausência. Não preencher faltas históricas por inferência.
Datas em America/Sao_Paulo, intervalo inclusivo na data de entrada da coorte. Data de geração em ISO 8601 com offset; eventos posteriores podem pertencer à mesma coorte até generatedAt. Documentar cobertura e atraso de maturação. Não misturar coorte de aquisição com vendas ocorridas no período. Contagens de etapas únicas devem respeitar mesma base/deduplicação. Recompra e estorno são eventos próprios, não apagar histórico.

Filtros opcionais (string): versao (1/2), campanha, anuncio, variante (A/B/sem_ab), situacao, dor (A1-A4/B1-B4), padrao (agradador/salvador/organizador/rebelde/vitima; mapear controlador legado), dispositivo, etapa, hora (00-23), status. Validar todos server-side, usar ID estável, não usar label livre como chave de consulta. Se filtrar braço A ou B, não comparar como se fosse experimento completo. Não imputar variante aos dados históricos.

### summary
`data`:
- generatedAt: ISO timestamp
- filterOptions: objeto com arrays {value,label} para campanha, anuncio, situacao, dispositivo, etapa, status; incluir estados de CRM existentes e preservar rótulos históricos. Opções não devem vazar dados pessoais.
- totals: todos números ou null, unidades dinheiro em BRL (reais), duração em segundos. Campos:
  visitors, quizStarted, quizCompleted, leads, resultViews, offerViews, checkoutClicks, lowPaid, lowRefunded, sessionPaid, sessionRefunded, sessionUnscheduled, sessionScheduled, sessionAttended, sessionNoShow, mentoringPaid, mentoringFromSession, mentoringFromClass, paidQuizCompleted, grossRevenue, refundRevenue, netRevenue, adSpend, avgActiveSec, medianActiveSec, groupClicks, inviteRequested, inviteDelivered, groupJoined, classAttended.
- quizStages: array ordenado {label,count}, visita, início, perguntas 1–8 respondidas, contato confirmado, resultado visto. commercialStages: {label,count}, resultado, oferta vista, checkout, low aprovado, upsell visto, sessão paga, agendada, realizada, mentoria via sessão. Para medir perdas usar contagens de pessoas da coorte que percorreram o prefixo de etapas na ordem; não comparar etapas de rotas independentes. classStages: {label,count}, cliques, convites, entrega, entrada, comparecimento, mentoria via aula (não necessariamente sequencial).
- questions: [{label,reached,answered,abandoned,medianActiveSec,avgActiveSec}]. Chegada e resposta deduplicadas por sessão/pergunta; abandono definido por janela de inatividade documentada. Duração ativa com visibilidade e batimentos, não tempo decorrido entre acessos.
- pains, patterns, relationships: [{label,count}], categorias observadas, não inferir padrões de quiz gratuito.
- daily: [{date,visitors,leads,lowPaid,sessionAttended,mentoringPaid,netRevenue,adSpend}].
- ads: [{campaign,label,visitors,quizCompleted,avgActiveSec,medianActiveSec,leads,lowPaid,sessionPaid,sessionScheduled,sessionAttended,mentoringPaid,adSpend,netRevenue}]. Custos importados da Meta por ID do criativo e período/coorte compatíveis; custo sem correspondência = null, nunca zero automático. Atribuição de aquisição consistente (primeiro toque), guardar último toque separadamente.
- ab: [{label,resultViews,offerViews,checkoutClicks,lowPaid,sessionPaid,sessionScheduled,sessionAttended,mentoringPaid,avgActiveSec,medianActiveSec,netRevenue,adSpend,groupJoined}], labels A · Com VSL/B · Sem VSL. Numeradores comerciais de quem viu o resultado naquele braço; receita por visitante do resultado. Investimento por braço somente quando atribuição justificável. Não declarar vencedor automático nem significância.
- videos: [{label,exposed,started,avgWatchedSec,pauses,seeks,completed,paidBeforeEnd,retention:[{label,second,watchedSessions,positionSessions}]}], VSL 1–4. Contar sessões únicas em exposed/started/completed; pausas e seeks são eventos. Retenção real usa intervalos de reprodução efetivamente observados (sem saltos), posição registrada é outra métrica. Se vídeo não foi exposto/instrumentado, usar null. Considerar marcos 25/50/75/100% e trechos de 30s.
- products: [{label,paid,refunded,grossRevenue,refundRevenue,netRevenue}], low ticket, sessão, mentoria e produtos futuros se existentes; usar valor efetivamente confirmado, não preço de vitrine. Receita líquida aqui = bruto menos estorno; não lucro, não deduz taxas.
- coverage: {message,sources:[{label,version,firstAt,lastAt,count,status}],metrics:[{label,status,note}]}. Mostrar origem, janela, coleta antiga/nova, faltas. Vendas/receitas são de webhooks confirmados, não de cliques.

### journeys / contacts
POST {action,filters,page,pageSize:30,search}. Validar tamanho, escopo, busca e paginação, ordenação estável por lastAt/firstAt + id. Retornar data {items,hasMore,total}, total pode ser null. Não enviar coleção inteira. 
journeys items: {id,ad,firstAt,device,relationship,pain,variant,activeSec,lastStage}.
contacts items: {id,name,phoneMasked,commercialStatus,whatsappConsent,ad,lastAt}. Buscar nome/telefone/e-mail server-side sem retorno de dados desnecessários; evitar logs de termos de busca. Incluir filtros comerciais por lead sem compra, low pago, sessão paga sem agenda, agendada, realizada, não compareceu, convite, aula, negociação e mentoria adquirida.
journeyDetail / contactDetail: {action,id,filters}. Conferir ID autorizado. data {id,name,phoneMasked,ad,campaign,relationship,pain,pattern,variant,device,activeSec,lastStage,commercialStatus,whatsappConsent,events:[{at,label,note}],hasMore}. events ordenados por horário, sem respostas íntimas brutas nem dados de terceiros; hasMore indica truncamento. Para contactDetail: notes [{text,at,author}], canWriteNotes boolean, phoneE164 somente com acesso específico e consentimento válido. O botão WhatsApp apenas abre uma conversa, não envia mensagens.
addContactNote: {action:"addContactNote",id,text,requestId}. Validar escopo de escrita, ID, tamanho 1–1000, deduplicar requestId por usuário e contato, registrar auditoria, gravar no CRM/CMS existente, retorno {ok:true,data:{saved:true}}. Nunca permitir que nota manual altere status financeiro confirmado.

## Eventos: trabalho de integração e medição antes de anunciar
Reaproveitar funilb e funilv2, sem sobrescrever os registros antigos. Confirmar significado de etapa numérica no código/backend, inclusive 0 e 1–8; não inferir início do quiz pelo clique da primeira resposta. Já há algumas chamadas de evento nas páginas; conferir novamente no código atual. Adicionar eventos ausentes, deduplicação, timestamps do servidor, visitorId pseudônimo, sessionId, eventId, origem first/last touch, versão, variante persistente e página. Capturar entrada e quiz_start, question_view/answer, lead_confirmed, resultado_visto/oferta_vista/checkout_click, exposição de cada VSL, video_iniciar/retomar/pausar/seek/fim, intervalos reais de reprodução e tempo ativo por página/pergunta (visibilitychange, pagehide, batimentos com limite de inatividade). Marcos de posição não são prova de trecho assistido. Diferenciar recusa explícita e abandono.
Hubla: webhook verificado, dedup transação/evento, baixo/sessão/mentoria pagos, cancelamento, estorno, reconciliação de valores; confirmar adesão sem confiar em redirect do checkout. Wix Bookings: agendamento, cancelamento, presença, no-show confirmados. Aula/WhatsApp: clique, solicitação de convite, entrega, entrada confirmada se houver fonte, presença, venda atribuída. Não inferir adesão pelo clique. Meta: custo/ID/UTM, sem dados íntimos. Preservar rotas antigas, marcar cobertura.
Não apresentar custo por sessão quando custo não integrado; não apresentar zero como dado histórico ausente. Auditar métricas no servidor antes de usar para decisões de orçamento.

## Validação de lançamento
1. Sem token e token inválido: 401/403, nenhum dado no payload/console. Token expirado e revogado: retorno ao login. Usuário somente leitura não escreve notas.
2. CORS da origem permitida e bloqueio das demais; nenhuma chave exposta no GitHub; Cache-Control no-store e HTTPS.
3. Coorte vazia (zeros válidos) versus métricas ausentes (null), datas BRT, filtros e paginação, IDs e labels de origem.
4. Conciliar totais com Hubla e Wix, simular pagamento, cancelamento, estorno, agenda, presença e mentoria; verificar custo Meta sem duplicações.
5. Comparar dados antigos e novos, sem reclassificação retroativa indevida. Testar A/B, cada uma das 8 dores e a atribuição de campanha.
6. Testar clique versus compra, posição versus retenção real, tempo de aba oculta, convite versus entrada.
7. Ficha e notas, autorização e revogação do WhatsApp, token que expira em uma consulta. Verificar desktop/mobile; publicar somente depois do teste de ponta a ponta.

## Estado da entrega
Interface e contrato no GitHub. Servidor, emissão do token, migração histórica, eventos faltantes, custos Meta e autenticação real dependem da configuração no Wix. Não há dados simulados no painel. Sem backend não é possível obter métricas reais.
