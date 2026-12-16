INSERT INTO users (id, name, email, password_hash, role)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'Ana Costa', 'ana.costa@pulsedesk.io', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8l4sL9P5N6M8d4cC5sC8xI3lY1u6qW', 'admin'),
  ('11111111-1111-4111-8111-111111111102', 'Bruno Mendes', 'bruno.mendes@pulsedesk.io', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8l4sL9P5N6M8d4cC5sC8xI3lY1u6qW', 'agent'),
  ('11111111-1111-4111-8111-111111111103', 'Carla Nogueira', 'carla.nogueira@pulsedesk.io', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8l4sL9P5N6M8d4cC5sC8xI3lY1u6qW', 'agent')
ON CONFLICT (email) DO NOTHING;

INSERT INTO filas (id, nome, slug, descricao, sla_critica_min, sla_alta_min, sla_media_min, sla_baixa_min, ativa)
VALUES
  ('22222222-2222-4222-8222-222222222201', 'Infraestrutura', 'infraestrutura', 'Incidentes de cloud, bancos de dados, VPN, DNS e disponibilidade de clusters.', 30, 120, 480, 1440, TRUE),
  ('22222222-2222-4222-8222-222222222202', 'Financeiro', 'financeiro', 'Faturamento, notas fiscais, divergências de cobrança e conciliação bancária.', 60, 240, 720, 2880, TRUE),
  ('22222222-2222-4222-8222-222222222203', 'Produto', 'produto', 'Bugs de interface, integrações API, webhooks e dúvidas funcionais da plataforma.', 45, 180, 600, 2160, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO chamados (
  id, protocolo, titulo, descricao, fila_id, prioridade, status,
  solicitante_nome, solicitante_email, responsavel_id, responsavel_nome,
  sla_due_at, sla_notified_at, resolved_at, created_at
)
VALUES
  (
    '33333333-3333-4333-8333-333333333301',
    'PD-2026-0001',
    'Latência elevada no gateway de pagamentos us-east-1',
    'Tempo médio de resposta subiu de 180ms para 4.2s após deploy de rotina. Clientes reportam timeout no checkout.',
    '22222222-2222-4222-8222-222222222201',
    'critica',
    'em_andamento',
    'Mariana Silva',
    'mariana.silva@clientecorp.com',
    '11111111-1111-4111-8111-111111111102',
    'Bruno Mendes',
    NOW() - INTERVAL '18 minutes',
    NOW() - INTERVAL '15 minutes',
    NULL,
    NOW() - INTERVAL '48 minutes'
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    'PD-2026-0002',
    'Webhook de faturas retornando HTTP 502 intermitente',
    'Eventos invoice.paid estão falhando na primeira entrega e exigindo retry manual no ERP do cliente.',
    '22222222-2222-4222-8222-222222222203',
    'alta',
    'aberto',
    'Rafael Oliveira',
    'rafael@fintechplus.io',
    NULL,
    NULL,
    NOW() + INTERVAL '22 minutes',
    NULL,
    NULL,
    NOW() - INTERVAL '158 minutes'
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    'PD-2026-0003',
    'Divergência de alíquota ISS na emissão de NFS-e lote março',
    'Notas emitidas para município de São Paulo saíram com código de serviço antigo.',
    '22222222-2222-4222-8222-222222222202',
    'alta',
    'aguardando_cliente',
    'Fernanda Lima',
    'fernanda@grupovale.com.br',
    '11111111-1111-4111-8111-111111111103',
    'Carla Nogueira',
    NOW() + INTERVAL '145 minutes',
    NULL,
    NULL,
    NOW() - INTERVAL '95 minutes'
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    'PD-2026-0004',
    'Exportação CSV de relatório gerencial truncando acentos',
    'Ao abrir no Excel Windows, colunas com UTF-8 sem BOM aparecem com caracteres quebrados.',
    '22222222-2222-4222-8222-222222222203',
    'media',
    'aberto',
    'Lucas Prado',
    'lucas.prado@orbitlog.com',
    '11111111-1111-4111-8111-111111111103',
    'Carla Nogueira',
    NOW() + INTERVAL '410 minutes',
    NULL,
    NULL,
    NOW() - INTERVAL '190 minutes'
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    'PD-2026-0005',
    'Renovação automática de certificado TLS do domínio api.cliente.io',
    'Certificado validado e propagado no load balancer sem indisponibilidade.',
    '22222222-2222-4222-8222-222222222201',
    'baixa',
    'resolvido',
    'Thiago Rocha',
    'thiago@cliente.io',
    '11111111-1111-4111-8111-111111111102',
    'Bruno Mendes',
    NOW() + INTERVAL '800 minutes',
    NULL,
    NOW() - INTERVAL '40 minutes',
    NOW() - INTERVAL '640 minutes'
  )
ON CONFLICT (protocolo) DO NOTHING;

INSERT INTO chamado_comentarios (id, chamado_id, autor_id, autor_nome, conteudo, interno, created_at)
VALUES
  (
    '44444444-4444-4444-8444-444444444401',
    '33333333-3333-4333-8333-333333333301',
    '11111111-1111-4111-8111-111111111102',
    'Bruno Mendes',
    'Identificamos saturação no pool de conexões do read-replica. Escalando instâncias e drenando tráfego.',
    FALSE,
    NOW() - INTERVAL '25 minutes'
  ),
  (
    '44444444-4444-4444-8444-444444444402',
    '33333333-3333-4333-8333-333333333301',
    '11111111-1111-4111-8111-111111111101',
    'Ana Costa',
    'Nota interna: acionar plantão DBA caso p99 não normalize em 10 minutos.',
    TRUE,
    NOW() - INTERVAL '12 minutes'
  ),
  (
    '44444444-4444-4444-8444-444444444403',
    '33333333-3333-4333-8333-333333333303',
    '11111111-1111-4111-8111-111111111103',
    'Carla Nogueira',
    'Solicitamos o XML de exemplo da prefeitura para validar o código CNAE atualizado.',
    FALSE,
    NOW() - INTERVAL '50 minutes'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO notifications (id, chamado_id, tipo, titulo, mensagem, canal, lida, created_at)
VALUES
  (
    '55555555-5555-4555-8555-555555555501',
    '33333333-3333-4333-8333-333333333301',
    'sla_estourado',
    'SLA Estourado: PD-2026-0001 (Infraestrutura)',
    'O chamado crítico PD-2026-0001 excedeu o prazo de SLA em 18 minutos. Responsável: Bruno Mendes.',
    'in_app',
    FALSE,
    NOW() - INTERVAL '15 minutes'
  ),
  (
    '55555555-5555-4555-8555-555555555502',
    '33333333-3333-4333-8333-333333333302',
    'sla_risco',
    'SLA em Risco: PD-2026-0002 (Produto)',
    'Restam 22 minutos para o vencimento do SLA do chamado PD-2026-0002. Sem responsável atribuído.',
    'in_app',
    FALSE,
    NOW() - INTERVAL '8 minutes'
  ),
  (
    '55555555-5555-4555-8555-555555555503',
    '33333333-3333-4333-8333-333333333305',
    'status_alterado',
    'Chamado PD-2026-0005 resolvido',
    'Bruno Mendes alterou o status do chamado PD-2026-0005 para resolvido dentro do SLA.',
    'in_app',
    TRUE,
    NOW() - INTERVAL '40 minutes'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO audit_logs (id, actor_id, actor_name, entity, entity_id, action, metadata, created_at)
VALUES
  (
    '66666666-6666-4666-8666-666666666601',
    '11111111-1111-4111-8111-111111111101',
    'Ana Costa',
    'chamado',
    '33333333-3333-4333-8333-333333333301',
    'created',
    '{"protocolo":"PD-2026-0001","prioridade":"critica","fila":"Infraestrutura"}'::jsonb,
    NOW() - INTERVAL '48 minutes'
  ),
  (
    '66666666-6666-4666-8666-666666666602',
    '11111111-1111-4111-8111-111111111102',
    'Bruno Mendes',
    'chamado',
    '33333333-3333-4333-8333-333333333301',
    'status_changed',
    '{"from":"aberto","to":"em_andamento"}'::jsonb,
    NOW() - INTERVAL '35 minutes'
  ),
  (
    '66666666-6666-4666-8666-666666666603',
    NULL,
    'monitor_sla',
    'chamado',
    '33333333-3333-4333-8333-333333333301',
    'sla_alert_dispatched',
    '{"riskStatus":"estourado","canal":"in_app"}'::jsonb,
    NOW() - INTERVAL '15 minutes'
  )
ON CONFLICT (id) DO NOTHING;
