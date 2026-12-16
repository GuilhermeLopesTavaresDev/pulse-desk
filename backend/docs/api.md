# API Reference — Pulse Desk

Base URL padrão: `http://localhost:3002`

## Healthcheck

- `GET /health` — retorna status do serviço, timestamp e `requestId`.

## Autenticação (`/api/auth`)

- `POST /api/auth/register` — cria usuário (`name`, `email`, `password`, `role?`).
- `POST /api/auth/login` — autentica e retorna `{ token, user }`.
- `GET /api/auth/me` — retorna perfil do usuário autenticado (header `Authorization: Bearer <token>`).

## Filas & Regras de SLA (`/api/filas`)

- `GET /api/filas` — lista todas as filas e seus tempos de SLA em minutos.
- `GET /api/filas/:id` — retorna detalhes de uma fila.
- `POST /api/filas` — cria nova fila com metas de SLA por prioridade.
- `PUT /api/filas/:id` — atualiza nome, descrição, tempos de SLA ou status ativo da fila.

## Chamados (`/api/chamados`)

- `GET /api/chamados` — lista chamados com filtros (`status`, `prioridade`, `filaId`, `search`, `page`, `limit`).
- `GET /api/chamados/:id` — retorna chamado detalhado + status de SLA calculado + lista de comentários.
- `POST /api/chamados` — abre chamado calculando automaticamente `sla_due_at` conforme a fila e prioridade.
- `PATCH /api/chamados/:id/status` — aplica transição de status validada pela máquina de estados (`aberto`, `em_andamento`, `aguardando_cliente`, `resolvido`, `fechado`).
- `PATCH /api/chamados/:id/assign` — atribui chamado a um agente (`assigneeName` / `assigneeId`).
- `GET /api/chamados/:id/comentarios` — lista timeline de comentários do chamado.
- `POST /api/chamados/:id/comentarios` — adiciona comentário público ou nota interna.

## Monitor de SLA (`/api/monitor-sla`)

- `GET /api/monitor-sla/metrics` — retorna contadores consolidados (`total_abertos`, `em_risco`, `estourados`, `resolvidos`, `taxa_cumprimento`).
- `GET /api/monitor-sla/risco` — lista chamados ativos em risco (`em_risco`) ou estourados (`estourado`), ordenados por urgência.
- `POST /api/monitor-sla/dispatch-alerts` — dispara notificações de alerta para chamados em risco/estourados ainda não notificados e atualiza `sla_notified_at`.

## Notificações (`/api/notifications`)

- `GET /api/notifications` — lista notificações recentes (filtro opcional `onlyUnread=true`).
- `PATCH /api/notifications/:id/read` — marca notificação como lida.

## Auditoria (`/api/logs`)

- `GET /api/logs` — lista eventos de auditoria (`entity`, `action`, `limit`).
