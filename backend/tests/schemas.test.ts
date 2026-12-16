import { describe, expect, it } from 'vitest';
import {
  assignChamadoSchema,
  createChamadoSchema,
  createComentarioSchema,
  updateChamadoStatusSchema,
} from '../src/modules/pulse_desk/schemas/chamados.schema';
import {
  createFilaSchema,
  updateFilaSchema,
} from '../src/modules/pulse_desk/schemas/filas.schema';
import { registerUserSchema } from '../src/modules/users/schemas/users.schema';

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

  it('validates createChamado payload with UUID filaId', () => {
    const parsed = createChamadoSchema.parse({
      titulo: 'Erro 500 ao emitir boleto',
      descricao: 'Ao clicar em gerar boleto na tela de faturas, retorna HTTP 500.',
      filaId: '22222222-2222-4222-8222-222222222202',
      prioridade: 'alta',
      solicitanteNome: 'Marcos Souza',
      solicitanteEmail: 'marcos@empresa.com',
    });

    expect(parsed.prioridade).toBe('alta');
    expect(parsed.solicitanteEmail).toBe('marcos@empresa.com');
  });

  it('rejects createChamado with invalid email and short title', () => {
    const result = createChamadoSchema.safeParse({
      titulo: 'Oi',
      descricao: 'curto',
      filaId: 'not-a-uuid',
      prioridade: 'urgente',
      solicitanteNome: 'M',
      solicitanteEmail: 'invalido',
    });

    expect(result.success).toBe(false);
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
        autorNome: 'Ana Costa',
        conteudo: 'Investigando logs do cluster.',
        interno: true,
      }).success,
    ).toBe(true);
  });

  it('validates user registration schema', () => {
    const parsed = registerUserSchema.parse({
      name: 'Operador Teste',
      email: 'operador@pulsedesk.io',
      password: 'password123',
    });

    expect(parsed.role).toBe('agent');
  });
});
