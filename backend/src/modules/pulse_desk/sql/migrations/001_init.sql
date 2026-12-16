CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'agent' CHECK (role IN ('admin', 'agent', 'viewer')),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS filas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  descricao TEXT NOT NULL DEFAULT '',
  sla_critica_min INTEGER NOT NULL CHECK (sla_critica_min > 0),
  sla_alta_min INTEGER NOT NULL CHECK (sla_alta_min > 0),
  sla_media_min INTEGER NOT NULL CHECK (sla_media_min > 0),
  sla_baixa_min INTEGER NOT NULL CHECK (sla_baixa_min > 0),
  ativa BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chamados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocolo VARCHAR(24) NOT NULL UNIQUE,
  titulo VARCHAR(180) NOT NULL,
  descricao TEXT NOT NULL,
  fila_id UUID NOT NULL REFERENCES filas(id) ON DELETE RESTRICT,
  prioridade VARCHAR(16) NOT NULL CHECK (prioridade IN ('critica', 'alta', 'media', 'baixa')),
  status VARCHAR(24) NOT NULL DEFAULT 'aberto' CHECK (status IN ('aberto', 'em_andamento', 'aguardando_cliente', 'resolvido', 'fechado')),
  solicitante_nome VARCHAR(120) NOT NULL,
  solicitante_email VARCHAR(160) NOT NULL,
  responsavel_id UUID REFERENCES users(id) ON DELETE SET NULL,
  responsavel_nome VARCHAR(120),
  sla_due_at TIMESTAMPTZ NOT NULL,
  sla_notified_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chamado_comentarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chamado_id UUID NOT NULL REFERENCES chamados(id) ON DELETE CASCADE,
  autor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  autor_nome VARCHAR(120) NOT NULL,
  conteudo TEXT NOT NULL,
  interno BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chamado_id UUID REFERENCES chamados(id) ON DELETE SET NULL,
  tipo VARCHAR(40) NOT NULL CHECK (tipo IN ('sla_risco', 'sla_estourado', 'chamado_criado', 'status_alterado', 'atribuicao')),
  titulo VARCHAR(180) NOT NULL,
  mensagem TEXT NOT NULL,
  canal VARCHAR(32) NOT NULL DEFAULT 'in_app',
  lida BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_name VARCHAR(120) NOT NULL DEFAULT 'sistema',
  entity VARCHAR(60) NOT NULL,
  entity_id VARCHAR(80) NOT NULL,
  action VARCHAR(60) NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chamados_status ON chamados(status);
CREATE INDEX IF NOT EXISTS idx_chamados_sla_due_at ON chamados(sla_due_at);
CREATE INDEX IF NOT EXISTS idx_chamados_fila_id ON chamados(fila_id);
CREATE INDEX IF NOT EXISTS idx_chamados_prioridade ON chamados(prioridade);
CREATE INDEX IF NOT EXISTS idx_comentarios_chamado_id ON chamado_comentarios(chamado_id);
CREATE INDEX IF NOT EXISTS idx_notifications_lida_created ON notifications(lida, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity_created ON audit_logs(entity, created_at DESC);
