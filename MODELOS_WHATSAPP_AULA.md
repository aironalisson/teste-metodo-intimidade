# Modelos de WhatsApp do encontro ao vivo (para criar na Meta)

WhatsApp Manager › Modelos de mensagem › Criar modelo
- Categoria: **Utilidade**
- Idioma: **Português (BR)**
- Botão: **Visitar site** · link estático: `https://teste.metodointimidade.com.br/grupo/` (abre o grupo do encontro)

Exemplos pedidos pela Meta: {{1}} = `Maria` · {{2}} = `quinta, 17/12, às 21h` (no lembrete: `21h`)

---

## 1. aula_horario_confirmado
Sai logo depois que a pessoa escolhe o horário (e de novo se ela trocar).

```
Oi, {{1}}! Seu horário do encontro ao vivo está guardado: {{2}} (horário de Brasília).

Encontro: A cura pro amor, com Airon Pereira.

O link do encontro chega no grupo do WhatsApp. Se ainda não entrou, toque no botão.

Pode vir só pra ouvir.
```
Botão: **Entrar no grupo**

## 2. aula_lembrete_hoje
Sai 1 hora antes do encontro, só para quem escolheu aquela turma.

```
Oi, {{1}}! Seu encontro é hoje, às {{2}} (horário de Brasília).

O link chega no grupo do WhatsApp. Abra o grupo uns minutos antes.
```
Botão: **Abrir o grupo**

---

Depois de aprovados, o Claude coloca no QuizConfig:
- `whatsapp_modelo_aula_confirmacao` = `aula_horario_confirmado`
- `whatsapp_modelo_aula_lembrete` = `aula_lembrete_hoje`

Enquanto esses dois campos estiverem vazios, nada é enviado.
