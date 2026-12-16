# Pulse Desk — Plataforma de Chamados, Filas e Monitoramento de SLA

Sistema full-stack de atendimento técnico e gestão de chamados com **regras de SLA por fila e prioridade**, **máquina de estados validada**, **monitor de risco/estouro em tempo real**, **central de notificações** e **trilha de auditoria**.

---

## 1. Problema

Equipes de suporte, infraestrutura e produto perdem visibilidade operacional quando chamados chegam por canais dispersos sem regras claras de priorização:

- Tickets críticos ficam sem responsável enquanto demandas de baixa prioridade consomem tempo.
- Estouro de SLA só é percebido depois que o cliente reclama.
- Transições inválidas de status (ex.: reabrir chamado encerrado sem controle ou pular etapas) distorcem métricas.
- Falta rastreabilidade de quem alterou status, atribuiu fila ou disparou alertas.

---

## 2. Solução

O **Pulse Desk** centraliza o ciclo de vida completo de chamados em uma arquitetura modular com foco em previsibilidade de SLA:

- **Filas & Regras de SLA**: cada fila (Infraestrutura, Financeiro, Produto) define metas em minutos por prioridade (`critica`, `alta`, `media`, `baixa`).
- **Cálculo Automático de SLA**: na abertura do chamado, `sla_due_at` é calculado conforme a fila e prioridade; o motor de SLA classifica continuamente em `ok`, `em_risco` (≤ 25% do tempo restante) ou `estourado`.
- **Máquina de Estados**: transições de status (`aberto` -> `em_andamento` / `aguardando_cliente` -> `resolvido` -> `fechado`) são validadas no domínio antes de persistir.
- **Monitor de SLA & Notificações**: painel dedicado identifica chamados críticos/estourados e dispara alertas internos (e webhook opcional) marcando `sla_notified_at` para evitar duplicidade.
- **Auditoria Completa**: criação, atribuição, mudança de status e comentários gravam registros estruturados em `audit_logs` e logs Pino.

---

## 3. Arquitetura

```text
pulse-desk/
├── backend/
│   ├── docs/                       # Arquitetura e contrato de API
│   ├── logs/                       # Logs estruturados (app.log)
│   ├── scripts/                    # copy-sql, check-no-inline-sql, migrate, seed
│   ├── src/
│   │   ├── config/                 # env (Zod) e pool PostgreSQL com transação
│   │   ├── plugins/                # security (helmet/cors/rate-limit), request-id, error-handler
│   │   ├── logs/                   # logger Pino
│   │   ├── notifications/          # dispatcher in-app + webhook opcional
│   │   ├── modules/
│   │   │   ├── users/              # autenticação JWT + bcrypt
│   │   │   ├── logs/               # consulta e registro de auditoria
│   │   │   ├── notifications/      # caixa de notificações e leitura
│   │   │   └── pulse_desk/         # domínio principal: filas, chamados, monitor_sla
│   │   ├── app.ts
│   │   └── server.ts
│   └── tests/                      # Vitest + Supertest
├── frontend/                       # React 19 + TypeScript + Vite (Nginx em prod)
├── docker-compose.yml              # PostgreSQL + Backend + Frontend
└── .github/workflows/ci.yml        # Guard de SQL, typecheck, testes e build
```

---

## 4. Regra de SQL por Tela (Zero SQL Inline)

Nenhum arquivo `.ts` do backend contém instruções SQL. Todas as queries residem em arquivos `.sql` dedicados, organizados por módulo e funcionalidade, carregados em memória com cache via `loadSql(...)`:

- **Filas**: `modules/pulse_desk/sql/filas/*.sql`
- **Chamados & Comentários**: `modules/pulse_desk/sql/chamados/*.sql`
- **Monitor de SLA**: `modules/pulse_desk/sql/monitor_sla/*.sql`
- **Usuários**: `modules/users/sql/users/*.sql`
- **Notificações**: `modules/notifications/sql/notifications/*.sql`
- **Auditoria**: `modules/logs/sql/logs/*.sql`
- **Migrações & Seed**: `modules/pulse_desk/sql/migrations/*.sql`

A regra é garantida automaticamente em CI pelo script `backend/scripts/check-no-inline-sql.mjs` (`npm run check:sql`), e o script `copy-sql.mjs` copia todos os `.sql` para `dist/` durante o build.

---

## 5. Segurança

- **Headers & CORS**: `helmet` e `cors` configurados com `CORS_ORIGIN`.
- **Rate Limiting**: limite global para API e limite estrito para rotas de autenticação (`/api/auth/*`).
- **Payload Limit**: limite de `1mb` para JSON.
- **Queries Parametrizadas**: 100% das queries usam placeholders `$1, $2...` e seleção explícita de colunas (sem `SELECT *`).
- **Tratamento Seguro de Erros**: `AppError` padronizado + formatação de `ZodError`, nunca expondo stack trace ou erros SQL em produção.
- **Container Hardening**: Dockerfiles multi-stage rodando com usuário não-root (`USER node` no backend, Nginx unprivileged/static no frontend).

---

## 6. Como Rodar

### Opção A — Docker Compose (recomendado)

```bash
docker compose up --build
```

- Frontend: `http://localhost:8082`
- Backend API: `http://localhost:3002/api`
- Healthcheck: `http://localhost:3002/health`

### Opção B — Desenvolvimento Local

1. **Banco PostgreSQL**:
   Configure `backend/.env` a partir de `backend/.env.example`.

2. **Backend**:
   ```bash
   cd backend
   npm install
   npm run migrate
   npm run seed
   npm run dev
   ```

3. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Verificações**:
   ```bash
   cd backend
   npm run check:sql
   npm run typecheck
   npm test
   npm run build
   ```
