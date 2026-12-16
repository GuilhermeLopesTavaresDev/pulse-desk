import { PoolClient } from 'pg';
import { query } from '../../../config/database';
import { loadSql } from '../utils/sql-loader.util';

export interface FilaRecord {
  id: string;
  nome: string;
  slug: string;
  descricao: string;
  sla_critica_min: number;
  sla_alta_min: number;
  sla_media_min: number;
  sla_baixa_min: number;
  ativa: boolean;
  chamados_ativos?: number;
  created_at: string;
  updated_at: string;
}

export const filasRepository = {
  async list(): Promise<FilaRecord[]> {
    const sql = loadSql('pulse_desk/sql/filas/list_filas.sql');
    const result = await query<FilaRecord>(sql);
    return result.rows;
  },

  async findById(id: string, client?: PoolClient): Promise<FilaRecord | null> {
    const sql = loadSql('pulse_desk/sql/filas/get_fila_by_id.sql');
    const result = await query<FilaRecord>(sql, [id], client);
    return result.rows[0] ?? null;
  },

  async create(params: {
    nome: string;
    slug: string;
    descricao: string;
    sla_critica_min: number;
    sla_alta_min: number;
    sla_media_min: number;
    sla_baixa_min: number;
    ativa: boolean;
  }): Promise<FilaRecord> {
    const sql = loadSql('pulse_desk/sql/filas/create_fila.sql');
    const result = await query<FilaRecord>(sql, [
      params.nome,
      params.slug,
      params.descricao,
      params.sla_critica_min,
      params.sla_alta_min,
      params.sla_media_min,
      params.sla_baixa_min,
      params.ativa,
    ]);
    return result.rows[0];
  },

  async update(
    id: string,
    params: {
      nome?: string;
      descricao?: string;
      sla_critica_min?: number;
      sla_alta_min?: number;
      sla_media_min?: number;
      sla_baixa_min?: number;
      ativa?: boolean;
    },
  ): Promise<FilaRecord | null> {
    const sql = loadSql('pulse_desk/sql/filas/update_fila.sql');
    const result = await query<FilaRecord>(sql, [
      id,
      params.nome ?? null,
      params.descricao ?? null,
      params.sla_critica_min ?? null,
      params.sla_alta_min ?? null,
      params.sla_media_min ?? null,
      params.sla_baixa_min ?? null,
      params.ativa ?? null,
    ]);
    return result.rows[0] ?? null;
  },
};
