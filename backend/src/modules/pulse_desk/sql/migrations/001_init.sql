-- Pulse Desk Multi-Tenant SaaS Schema (PostgreSQL 16)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(120) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  ativa BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tenant_settings (
  tenant_id UUID PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
  brand_name VARCHAR(120) NOT NULL,
  accent_color VARCHAR(7) NOT NULL DEFAULT '#3B82F6',
  theme_mode VARCHAR(10) NOT NULL DEFAULT 'dark' CHECK (theme_mode IN ('dark', 'light')),
  density VARCHAR(16) NOT NULL DEFAULT 'comfortable' CHECK (density IN ('comfortable', 'compact')),
  default_table_configs JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS perfis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  nome VARCHAR(80) NOT NULL,
  descricao TEXT NOT NULL DEFAULT '',
  is_system_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, nome)
);

CREATE TABLE IF NOT EXISTS perfil_permissoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  perfil_id UUID NOT NULL REFERENCES perfis(id) ON DELETE CASCADE,
  tela VARCHAR(40) NOT NULL CHECK (
    tela IN (
      'monitor_sla',
      'chamados',
      'filas',
      'funcionarios',
      'kpi_pessoal',
      'kpi_global',
      'perfis',
      'configuracoes',
      'auditoria'
    )
  ),
  can_view BOOLEAN NOT NULL DEFAULT FALSE,
  can_create BOOLEAN NOT NULL DEFAULT FALSE,
  can_edit BOOLEAN NOT NULL DEFAULT FALSE,
  can_delete BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (perfil_id, tela)
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  perfil_id UUID NOT NULL REFERENCES perfis(id) ON DELETE RESTRICT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  cargo VARCHAR(100) NOT NULL DEFAULT 'Analista',
  password_hash TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, email)
);

CREATE TABLE IF NOT EXISTS user_table_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  table_key VARCHAR(40) NOT NULL CHECK (table_key IN ('chamados', 'funcionarios', 'filas')),
  columns_config JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, table_key)
);

CREATE TABLE IF NOT EXISTS filas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  nome VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL,
  descricao TEXT NOT NULL DEFAULT '',
  sla_critica_min INTEGER NOT NULL CHECK (sla_critica_min > 0),
  sla_alta_min INTEGER NOT NULL CHECK (sla_alta_min > 0),
  sla_media_min INTEGER NOT NULL CHECK (sla_media_min > 0),
  sla_baixa_min INTEGER NOT NULL CHECK (sla_baixa_min > 0),
  ativa BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, slug)
);

CREATE TABLE IF NOT EXISTS chamados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  protocolo VARCHAR(24) NOT NULL,
  titulo VARCHAR(180) NOT NULL,
  descricao TEXT NOT NULL,
  fila_id UUID NOT NULL REFERENCES filas(id) ON DELETE RESTRICT,
  prioridade VARCHAR(16) NOT NULL CHECK (prioridade IN ('critica', 'alta', 'media', 'baixa')),
  status VARCHAR(24) NOT NULL DEFAULT 'aberto' CHECK (
    status IN ('aberto', 'em_andamento', 'aguardando_cliente', 'resolvido', 'fechado')
  ),
  solicitante_nome VARCHAR(120) NOT NULL,
  solicitante_email VARCHAR(160) NOT NULL,
  responsavel_id UUID REFERENCES users(id) ON DELETE SET NULL,
  responsavel_nome VARCHAR(120),
  sla_due_at TIMESTAMPTZ NOT NULL,
  sla_notified_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, protocolo)
);

CREATE TABLE IF NOT EXISTS chamado_comentarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  chamado_id UUID NOT NULL REFERENCES chamados(id) ON DELETE CASCADE,
  autor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  autor_nome VARCHAR(120) NOT NULL,
  conteudo TEXT NOT NULL,
  interno BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  chamado_id UUID REFERENCES chamados(id) ON DELETE SET NULL,
  tipo VARCHAR(40) NOT NULL,
  titulo VARCHAR(180) NOT NULL,
  mensagem TEXT NOT NULL,
  canal VARCHAR(32) NOT NULL DEFAULT 'in_app',
  lida BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_name VARCHAR(120) NOT NULL DEFAULT 'sistema',
  entity VARCHAR(60) NOT NULL,
  entity_id VARCHAR(80) NOT NULL,
  action VARCHAR(60) NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Composite multi-tenant indexes
CREATE INDEX IF NOT EXISTS idx_perfis_tenant ON perfis (tenant_id, nome);
CREATE INDEX IF NOT EXISTS idx_perfil_permissoes_tenant_perfil ON perfil_permissoes (tenant_id, perfil_id);
CREATE INDEX IF NOT EXISTS idx_users_tenant_email ON users (tenant_id, LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_tenant_perfil ON users (tenant_id, perfil_id);
CREATE INDEX IF NOT EXISTS idx_user_table_prefs_tenant_user ON user_table_preferences (tenant_id, user_id);
CREATE INDEX IF NOT EXISTS idx_filas_tenant_ativa ON filas (tenant_id, ativa);
CREATE INDEX IF NOT EXISTS idx_chamados_tenant_status ON chamados (tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_chamados_tenant_fila ON chamados (tenant_id, fila_id);
CREATE INDEX IF NOT EXISTS idx_chamados_tenant_responsavel ON chamados (tenant_id, responsavel_id);
CREATE INDEX IF NOT EXISTS idx_chamados_tenant_sla_due ON chamados (tenant_id, sla_due_at)
  WHERE status NOT IN ('resolvido', 'fechado');
CREATE INDEX IF NOT EXISTS idx_chamados_tenant_created ON chamados (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comentarios_tenant_chamado ON chamado_comentarios (tenant_id, chamado_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_notifications_tenant_lida ON notifications (tenant_id, lida, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_created ON audit_logs (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_entity ON audit_logs (tenant_id, entity, created_at DESC);
