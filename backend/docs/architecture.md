# Arquitetura — Pulse Desk Backend

## Visão Geral

O backend do Pulse Desk é construído em **Node.js + TypeScript + Express + PostgreSQL (`pg`)**, organizado em módulos de domínio isolados com separação rígida entre:

1. **Routes** — mapeamento HTTP, autenticação e middlewares de validação.
2. **Middlewares** — validação de payloads com Zod (`validate.middleware.ts`), autenticação JWT e validação de contexto por recurso.
3. **Controllers** — adaptação entre HTTP (`Request`/`Response`) e serviços de negócio.
4. **Services** — regras de negócio, cálculo de SLA, máquina de estados, disparo de notificações e auditoria.
5. **Repositories** — execução exclusiva de queries carregadas de arquivos `.sql`.
6. **SQL Files** — todas as queries SQL versionadas em `sql/<recurso>/*.sql`, parametrizadas e com colunas explícitas.

## Módulos

- `modules/users`: registro, login, perfil autenticado, geração/verificação de JWT e hash bcrypt.
- `modules/pulse_desk`:
  - `filas`: CRUD de filas de atendimento e regras de SLA por prioridade (`sla_critica_min`, `sla_alta_min`, `sla_media_min`, `sla_baixa_min`).
  - `chamados`: listagem paginada e filtrável, abertura com cálculo automático de `sla_due_at`, atribuição, transição de status validada e timeline de comentários.
  - `monitor_sla`: listagem de chamados em risco/estourados, métricas agregadas de SLA e disparo de alertas com marcação idempotente (`sla_notified_at`).
- `modules/notifications`: armazenamento e consulta de notificações in-app, com marcação de leitura.
- `modules/logs`: trilha de auditoria (`audit_logs`) consultável por entidade/ação.

## Infraestrutura & Plugins

- `config/env.ts`: validação de variáveis de ambiente na inicialização via Zod.
- `config/database.ts`: `pg.Pool` com `statement_timeout`, helper `query` e helper transacional `withTransaction`.
- `plugins/security.plugin.ts`: `helmet`, `cors`, rate limit global + rate limit estrito para autenticação e limite de payload JSON de `1mb`.
- `plugins/request-id.plugin.ts`: injeta `x-request-id` (UUID) em toda requisição e resposta.
- `plugins/error-handler.plugin.ts`: padroniza `AppError` e `ZodError` e oculta detalhes internos em produção.
- `logs/logger.ts`: logger Pino estruturado com escrita em `logs/app.log` fora de ambiente de testes.
- `notifications/dispatcher.ts`: centraliza persistência de notificação in-app e envio opcional para webhook externo (`SLA_WEBHOOK_URL`).

## Garantia de Zero SQL Inline

- O script `scripts/check-no-inline-sql.mjs` analisa todos os arquivos `.ts` em `src/` e `scripts/` e falha o build/CI se detectar qualquer instrução SQL embutida.
- O script `scripts/copy-sql.mjs` replica todos os arquivos `.sql` de `src/` para `dist/` preservando a árvore de diretórios.
