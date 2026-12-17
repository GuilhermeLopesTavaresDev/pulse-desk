import { PoolClient } from 'pg';
import { query } from '../../../config/database';
import { ChamadoPrioridade, ChamadoStatus } from '../utils/sla-calculator.util';
import { loadSql } from '../utils/sql-loader.util';

export interface ChamadoRecord {
  id: string;
  tenant_id: string;
  protocolo: string;
  titulo: string;
  descricao: string;
  fila_id: string;
  fila_nome: string;
  fila_slug: string;
  prioridade: ChamadoPrioridade;
  status: ChamadoStatus;
  solicitante_nome: string;
  solicitante_email: string;
  responsavel_id: string | null;
  responsavel_nome: string | null;
  sla_due_at: string;
  sla_notified_at: string | null;
  resolved_at: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ComentarioRecord {
  id: string;
  tenant_id: string;
  chamado_id: string;
  autor_id: string | null;
  autor_nome: string;
  conteudo: string;
  interno: boolean;
  created_at: string;
}

export const chamadosRepository = {
  async list(params: {
    tenantId: string;
    status?: ChamadoStatus;
    prioridade?: ChamadoPrioridade;
    filaId?: string;
    search?: string;
    limit: number;
    offset: number;
  }): Promise<ChamadoRecord[]> {
    const sql = loadSql('pulse_desk/sql/chamados/list_chamados.sql');
    const result = await query<ChamadoRecord>(sql, [
      params.tenantId,
      params.status ?? null,
      params.prioridade ?? null,
      params.filaId ?? null,
      params.search ?? null,
      params.limit,
      params.offset,
    ]);
    return result.rows;
  },

  async count(params: {
    tenantId: string;
    status?: ChamadoStatus;
    prioridade?: ChamadoPrioridade;
    filaId?: string;
    search?: string;
  }): Promise<number> {
    const sql = loadSql('pulse_desk/sql/chamados/count_chamados.sql');
    const result = await query<{ total: number }>(sql, [
      params.tenantId,
      params.status ?? null,
      params.prioridade ?? null,
      params.filaId ?? null,
      params.search ?? null,
    ]);
    return result.rows[0]?.total ?? 0;
  },

  async findById(
    id: string,
    tenantId: string,
    client?: PoolClient,
  ): Promise<ChamadoRecord | null> {
    const sql = loadSql('pulse_desk/sql/chamados/get_chamado_by_id.sql');
    const result = await query<ChamadoRecord>(sql, [id, tenantId], client);
    return result.rows[0] ?? null;
  },

  async create(
    params: {
      tenantId: string;
      protocolo: string;
      titulo: string;
      descricao: string;
      filaId: string;
      prioridade: ChamadoPrioridade;
      solicitanteNome: string;
      solicitanteEmail: string;
      responsavelId?: string | null;
      responsavelNome?: string | null;
      slaDueAt: Date;
    },
    client?: PoolClient,
  ): Promise<Omit<ChamadoRecord, 'fila_nome' | 'fila_slug'>> {
    const sql = loadSql('pulse_desk/sql/chamados/create_chamado.sql');
    const result = await query<Omit<ChamadoRecord, 'fila_nome' | 'fila_slug'>>(
      sql,
      [
        params.tenantId,
        params.protocolo,
        params.titulo,
        params.descricao,
        params.filaId,
        params.prioridade,
        params.solicitanteNome,
        params.solicitanteEmail,
        params.responsavelId ?? null,
        params.responsavelNome ?? null,
        params.slaDueAt.toISOString(),
      ],
      client,
    );
    return result.rows[0];
  },

  async update(
    id: string,
    tenantId: string,
    params: {
      titulo?: string;
      descricao?: string;
      filaId?: string;
      prioridade?: ChamadoPrioridade;
      solicitanteNome?: string;
      solicitanteEmail?: string;
      slaDueAt?: Date | null;
    },
    client?: PoolClient,
  ): Promise<Omit<ChamadoRecord, 'fila_nome' | 'fila_slug'> | null> {
    const sql = loadSql('pulse_desk/sql/chamados/update_chamado.sql');
    const result = await query<Omit<ChamadoRecord, 'fila_nome' | 'fila_slug'>>(
      sql,
      [
        id,
        tenantId,
        params.titulo ?? null,
        params.descricao ?? null,
        params.filaId ?? null,
        params.prioridade ?? null,
        params.solicitanteNome ?? null,
        params.solicitanteEmail ?? null,
        params.slaDueAt ? params.slaDueAt.toISOString() : null,
      ],
      client,
    );
    return result.rows[0] ?? null;
  },

  async remove(
    id: string,
    tenantId: string,
    client?: PoolClient,
  ): Promise<boolean> {
    const sql = loadSql('pulse_desk/sql/chamados/delete_chamado.sql');
    const result = await query(sql, [id, tenantId], client);
    return (result.rowCount ?? 0) > 0;
  },

  async updateStatus(
    id: string,
    tenantId: string,
    status: ChamadoStatus,
    client?: PoolClient,
  ): Promise<Omit<ChamadoRecord, 'fila_nome' | 'fila_slug'> | null> {
    const sql = loadSql('pulse_desk/sql/chamados/update_chamado_status.sql');
    const result = await query<Omit<ChamadoRecord, 'fila_nome' | 'fila_slug'>>(
      sql,
      [id, tenantId, status],
      client,
    );
    return result.rows[0] ?? null;
  },

  async assign(
    id: string,
    tenantId: string,
    responsavelId: string | null,
    responsavelNome: string,
    client?: PoolClient,
  ): Promise<Omit<ChamadoRecord, 'fila_nome' | 'fila_slug'> | null> {
    const sql = loadSql('pulse_desk/sql/chamados/assign_chamado.sql');
    const result = await query<Omit<ChamadoRecord, 'fila_nome' | 'fila_slug'>>(
      sql,
      [id, tenantId, responsavelId, responsavelNome],
      client,
    );
    return result.rows[0] ?? null;
  },

  async listComentarios(
    chamadoId: string,
    tenantId: string,
  ): Promise<ComentarioRecord[]> {
    const sql = loadSql('pulse_desk/sql/chamados/list_comentarios.sql');
    const result = await query<ComentarioRecord>(sql, [chamadoId, tenantId]);
    return result.rows;
  },

  async createComentario(
    params: {
      tenantId: string;
      chamadoId: string;
      autorId?: string | null;
      autorNome: string;
      conteudo: string;
      interno: boolean;
    },
    client?: PoolClient,
  ): Promise<ComentarioRecord> {
    const sql = loadSql('pulse_desk/sql/chamados/create_comentario.sql');
    const result = await query<ComentarioRecord>(
      sql,
      [
        params.tenantId,
        params.chamadoId,
        params.autorId ?? null,
        params.autorNome,
        params.conteudo,
        params.interno,
      ],
      client,
    );
    return result.rows[0];
  },
};
