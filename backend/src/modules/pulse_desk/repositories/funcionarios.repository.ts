import { PoolClient } from 'pg';
import { query } from '../../../config/database';
import { loadSql } from '../utils/sql-loader.util';

export interface FuncionarioRecord {
  id: string;
  tenant_id: string;
  perfil_id: string;
  perfil_nome?: string;
  is_system_admin?: boolean;
  name: string;
  email: string;
  cargo: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FuncionarioWithStatsRow extends FuncionarioRecord {
  perfil_nome: string;
  is_system_admin: boolean;
  total_atribuidos: number;
  em_aberto: number;
  resolvidos: number;
  resolvidos_no_prazo: number;
  estourados_ativos: number;
  tempo_medio_resolucao_min: number;
}

export interface FuncionarioOptionRecord {
  id: string;
  name: string;
  cargo: string;
}

export const funcionariosRepository = {
  async listWithStats(tenantId: string): Promise<FuncionarioWithStatsRow[]> {
    const sql = loadSql('pulse_desk/sql/funcionarios/list_funcionarios_with_stats.sql');
    const result = await query<FuncionarioWithStatsRow>(sql, [tenantId]);
    return result.rows;
  },

  async listOptions(tenantId: string): Promise<FuncionarioOptionRecord[]> {
    const sql = loadSql('pulse_desk/sql/funcionarios/list_funcionario_options.sql');
    const result = await query<FuncionarioOptionRecord>(sql, [tenantId]);
    return result.rows;
  },

  async findById(
    id: string,
    tenantId: string,
    client?: PoolClient,
  ): Promise<FuncionarioRecord | null> {
    const sql = loadSql('pulse_desk/sql/funcionarios/get_funcionario_by_id.sql');
    const result = await query<FuncionarioRecord>(sql, [id, tenantId], client);
    return result.rows[0] ?? null;
  },

  async findByEmail(
    tenantId: string,
    email: string,
    client?: PoolClient,
  ): Promise<{ id: string; email: string } | null> {
    const sql = loadSql('pulse_desk/sql/funcionarios/find_funcionario_by_email.sql');
    const result = await query<{ id: string; email: string }>(
      sql,
      [tenantId, email],
      client,
    );
    return result.rows[0] ?? null;
  },

  async create(
    params: {
      tenantId: string;
      perfilId: string;
      name: string;
      email: string;
      cargo: string;
      passwordHash: string;
      active: boolean;
    },
    client?: PoolClient,
  ): Promise<FuncionarioRecord> {
    const sql = loadSql('pulse_desk/sql/funcionarios/create_funcionario.sql');
    const result = await query<FuncionarioRecord>(
      sql,
      [
        params.tenantId,
        params.perfilId,
        params.name,
        params.email,
        params.cargo,
        params.passwordHash,
        params.active,
      ],
      client,
    );
    return result.rows[0];
  },

  async update(
    id: string,
    tenantId: string,
    params: {
      name?: string;
      email?: string;
      cargo?: string;
      perfilId?: string;
      active?: boolean;
      passwordHash?: string;
    },
    client?: PoolClient,
  ): Promise<FuncionarioRecord | null> {
    const sql = loadSql('pulse_desk/sql/funcionarios/update_funcionario.sql');
    const result = await query<FuncionarioRecord>(
      sql,
      [
        id,
        tenantId,
        params.name ?? null,
        params.email ?? null,
        params.cargo ?? null,
        params.perfilId ?? null,
        params.active ?? null,
        params.passwordHash ?? null,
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
    const sql = loadSql('pulse_desk/sql/funcionarios/delete_funcionario.sql');
    const result = await query(sql, [id, tenantId], client);
    return (result.rowCount ?? 0) > 0;
  },

  async countActiveAdmins(
    tenantId: string,
    client?: PoolClient,
  ): Promise<number> {
    const sql = loadSql('pulse_desk/sql/funcionarios/count_active_admins.sql');
    const result = await query<{ total: number }>(sql, [tenantId], client);
    return result.rows[0]?.total ?? 0;
  },
};
