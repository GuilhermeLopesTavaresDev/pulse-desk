import { PoolClient } from 'pg';
import { query } from '../../../config/database';
import { loadSql } from '../utils/sql-loader.util';

export interface FilaRecord {
  id: string;
  tenant_id: string;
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
  async list(tenantId: string): Promise<FilaRecord[]> {
    const sql = loadSql('pulse_desk/sql/filas/list_filas.sql');
    const result = await query<FilaRecord>(sql, [tenantId]);
    return result.rows;
  },

  async findById(
    id: string,
    tenantId: string,
    client?: PoolClient,
  ): Promise<FilaRecord | null> {
    const sql = loadSql('pulse_desk/sql/filas/get_fila_by_id.sql');
    const result = await query<FilaRecord>(sql, [id, tenantId], client);
    return result.rows[0] ?? null;
  },

  async create(params: {
    tenantId: string;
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
      params.tenantId,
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
    tenantId: string,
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
      tenantId,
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

  async countChamados(filaId: string, tenantId: string): Promise<number> {
    const sql = loadSql('pulse_desk/sql/filas/count_chamados_by_fila.sql');
    const result = await query<{ total: number }>(sql, [filaId, tenantId]);
    return result.rows[0]?.total ?? 0;
  },

  async remove(id: string, tenantId: string): Promise<boolean> {
    const sql = loadSql('pulse_desk/sql/filas/delete_fila.sql');
    const result = await query(sql, [id, tenantId]);
    return (result.rowCount ?? 0) > 0;
  },
};
