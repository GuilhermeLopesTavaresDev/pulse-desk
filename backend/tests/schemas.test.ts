import { describe, expect, it } from 'vitest';
import {
  assignChamadoSchema,
  createChamadoSchema,
  createComentarioSchema,
  updateChamadoSchema,
  updateChamadoStatusSchema,
} from '../src/modules/pulse_desk/schemas/chamados.schema';
import {
  updateTableConfigSchema,
  updateThemeSchema,
} from '../src/modules/pulse_desk/schemas/configuracoes.schema';
import {
  createFilaSchema,
  updateFilaSchema,
} from '../src/modules/pulse_desk/schemas/filas.schema';
import {
  createFuncionarioSchema,
  updateFuncionarioSchema,
} from '../src/modules/pulse_desk/schemas/funcionarios.schema';
import {
  createPerfilSchema,
  updatePerfilSchema,
} from '../src/modules/pulse_desk/schemas/perfis.schema';
import {
  changePasswordSchema,
  loginUserSchema,
  registerTenantSchema,
} from '../src/modules/users/schemas/users.schema';

describe('Pulse Desk Zod Schemas', () => {
  it('validates a valid createFila payload', () => {
    const parsed = createFilaSchema.parse({
      nome: 'Suporte N2',
      descricao: 'Escalonamento técnico avançado',
      sla_critica_min: 30,
      sla_alta_min: 120,
      sla_media_min: 480,
      sla_baixa_min: 1440,
    });

    expect(parsed.nome).toBe('Suporte N2');
    expect(parsed.ativa).toBe(true);
  });

  it('rejects updateFila payload when empty', () => {
    const result = updateFilaSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it('validates createChamado and updateChamado payloads', () => {
    const parsed = createChamadoSchema.parse({
      titulo: 'Erro 500 ao emitir boleto',
      descricao: 'Ao clicar em gerar boleto na tela de faturas, retorna HTTP 500.',
      filaId: '22222222-2222-4222-8222-222222222202',
      prioridade: 'alta',
      solicitanteNome: 'Marcos Souza',
      solicitanteEmail: 'marcos@empresa.com',
    });

    expect(parsed.prioridade).toBe('alta');
    expect(updateChamadoSchema.safeParse({ titulo: 'Novo título válido' }).success).toBe(true);
    expect(updateChamadoSchema.safeParse({}).success).toBe(false);
  });

  it('validates status update, assign and comentario schemas', () => {
    expect(
      updateChamadoStatusSchema.safeParse({ status: 'em_andamento' }).success,
    ).toBe(true);
    expect(
      assignChamadoSchema.safeParse({ responsavelNome: 'Bruno Mendes' }).success,
    ).toBe(true);
    expect(
      createComentarioSchema.safeParse({
        conteudo: 'Investigando logs do cluster.',
        interno: true,
      }).success,
    ).toBe(true);
  });

  it('validates auth multi-tenant schemas', () => {
    const reg = registerTenantSchema.parse({
      empresaNome: 'Acme Corp',
      adminNome: 'Guilherme Lopes',
      email: 'admin@acme.com',
      password: 'password123',
    });
    expect(reg.cargo).toBe('Administrador');

    expect(
      loginUserSchema.safeParse({
        email: 'admin@acme.com',
        password: 'password123',
        tenantSlug: 'acme-corp',
      }).success,
    ).toBe(true);

    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'password123',
        newPassword: 'newpassword456',
      }).success,
    ).toBe(true);
  });

  it('validates perfis schemas', () => {
    const parsed = createPerfilSchema.parse({
      nome: 'Supervisor SLA',
      descricao: 'Acompanha KPIs e filas',
      permissoes: {
        monitor_sla: { view: true, create: false, edit: true, delete: false },
        kpi_global: { view: true, create: false, edit: false, delete: false },
      },
    });
    expect(parsed.nome).toBe('Supervisor SLA');
    expect(updatePerfilSchema.safeParse({}).success).toBe(false);
  });

  it('validates funcionarios schemas', () => {
    const parsed = createFuncionarioSchema.parse({
      name: 'Marina Silva',
      email: 'marina@acme.com',
      cargo: 'Analista N2',
      perfil_id: '22222222-2222-4222-8222-222222222202',
      password: 'password123',
    });
    expect(parsed.active).toBe(true);
    expect(updateFuncionarioSchema.safeParse({ cargo: 'Tech Lead' }).success).toBe(true);
    expect(updateFuncionarioSchema.safeParse({}).success).toBe(false);
  });

  it('validates configuracoes theme and table config schemas', () => {
    expect(
      updateThemeSchema.safeParse({
        brand_name: 'Acme Desk',
        accent_color: '#10B981',
        theme_mode: 'dark',
        density: 'compact',
      }).success,
    ).toBe(true);

    expect(
      updateThemeSchema.safeParse({ accent_color: 'not-a-hex' }).success,
    ).toBe(false);

    expect(
      updateTableConfigSchema.safeParse({
        scope: 'user',
        columns: [
          { key: 'protocolo', visible: true, order: 0 },
          { key: 'titulo', visible: true, order: 1 },
        ],
      }).success,
    ).toBe(true);
  });
});
