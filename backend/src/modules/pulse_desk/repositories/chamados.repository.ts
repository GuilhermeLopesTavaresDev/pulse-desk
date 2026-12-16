import { PoolClient } from 'pg';
import { query } from '../../../config/database';
import { ChamadoPrioridade, ChamadoStatus } from '../utils/sla-calculator.util';
import { loadSql } from '../utils/sql-loader.util';

export interface ChamadoRecord {
  id: string;
  protocolo: string;
  titulo: string;
  descricao: string;
  fila_id: string;
  fila_nome?: string;
  fila_slug?: string;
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
  chamado_id: string;
  autor_id: string | null;
  autor_nome: string;
  conteudo: string;
  interno: boolean;
  created_at: string;
}

export const chamadosRepository = {
  async list(params: {
    status?: string;
    prioridade?: string;
    filaId?: string;
    search?: string;
    limit: number;
    offset: number;
  }): Promise<ChamadoRecord[]> {
    const sql = loadSql('pulse_desk/sql/chamados/list_chamados.sql');
    const result = await query<ChamadoRecord>(sql, [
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
    status?: string;
    prioridade?: string;
    filaId?: string;
    search?: string;
  }): Promise<number> {
    const sql = loadSql('pulse_desk/sql/chamados/count_chamados.sql');
    const result = await query<{ total: number }>(sql, [
      params.status ?? null,
      params.prioridade ?? null,
      params.filaId ?? null,
      params.search ?? null,
    ]);
    return result.rows[0]?.total ?? 0;
  },

  async findById(id: string, client?: PoolClient): Promise<ChamadoRecord | null> {
    const sql = loadSql('pulse_desk/sql/chamados/get_chamado_by_id.sql');
    const result = await query<ChamadoRecord>(sql, [id], client);
    return result.rows[0] ?? null;
  },

  async create(
    params: {
      protocolo: string;
      titulo: string;
      descricao: string;
      filaId: string;
      prioridade: ChamadoPrioridade;
      solicitanteNome: string;
      solicitanteEmail: string;
      responsavelId: string | null;
      responsavelNome: string | null;
      slaDueAt: Date;
    },
    client?: PoolClient,
  ): Promise<ChamadoRecord> {
    const sql = loadSql('pulse_desk/sql/chamados/create_chamado.sql');
    const result = await query<ChamadoRecord>(
      sql,
      [
        params.protocolo,
        params.titulo,
        params.descricao,
        params.filaId,
        params.prioridade,
        params.solicitanteNome,
        params.solicitanteEmail,
        params.responsavelId,
        params.responsavelNome,
        params.slaDueAt.toISOString(),
      ],
      client,
    );
    return result.rows[0];
  },

  async updateStatus(
    id: string,
    status: ChamadoStatus,
    client?: PoolClient,
  ): Promise<ChamadoRecord | null> {
    const sql = loadSql('pulse_desk/sql/chamados/update_chamado_status.sql');
    const result = await query<ChamadoRecord>(sql, [id, status], client);
    return result.rows[0] ?? null;
  },

  async assign(
    id: string,
    responsavelId: string | null,
    responsavelNome: string,
    client?: PoolClient,
  ): Promise<ChamadoRecord | null> {
    const sql = loadSql('pulse_desk/sql/chamados/assign_chamado.sql');
    const result = await query<ChamadoRecord>(
      sql,
      [id, responsavelId, responsavelNome],
      client,
    );
    return result.rows[0] ?? null;
  },

  async listComentarios(chamadoId: string): Promise<ComentarioRecord[]> {
    const sql = loadSql('pulse_desk/sql/chamados/list_comentarios.sql');
    const result = await query<ComentarioRecord>(sql, [chamadoId]);
    return result.rows;
  },

  async createComentario(
    params: {
      chamadoId: string;
      autorId: string | null;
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
        params.chamadoId,
        params.autorId,
        params.autorNome,
        params.conteudo,
        params.interno,
      ],
      client,
    );
    return result.rows[0];
  },
};
