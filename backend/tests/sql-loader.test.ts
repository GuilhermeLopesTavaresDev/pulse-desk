import { describe, expect, it } from 'vitest';
import {
  clearSqlCache,
  loadSql,
} from '../src/modules/pulse_desk/utils/sql-loader.util';

describe('SQL Loader Utility', () => {
  it('loads and caches all multi-tenant SQL files without SELECT *', () => {
    clearSqlCache();

    const filesToVerify = [
      'pulse_desk/sql/health/ping.sql',
      'pulse_desk/sql/filas/list_filas.sql',
      'pulse_desk/sql/filas/get_fila_by_id.sql',
      'pulse_desk/sql/filas/delete_fila.sql',
      'pulse_desk/sql/chamados/list_chamados.sql',
      'pulse_desk/sql/chamados/create_chamado.sql',
      'pulse_desk/sql/chamados/update_chamado.sql',
      'pulse_desk/sql/chamados/delete_chamado.sql',
      'pulse_desk/sql/monitor_sla/list_chamados_risco_sla.sql',
      'pulse_desk/sql/monitor_sla/get_sla_metrics.sql',
      'pulse_desk/sql/monitor_sla/list_active_tenants.sql',
      'pulse_desk/sql/perfis/list_perfis.sql',
      'pulse_desk/sql/perfis/upsert_perfil_permissao.sql',
      'pulse_desk/sql/funcionarios/list_funcionarios_with_stats.sql',
      'pulse_desk/sql/funcionarios/count_active_admins.sql',
      'pulse_desk/sql/kpis/get_kpi_pessoal_summary.sql',
      'pulse_desk/sql/kpis/get_kpi_global_summary.sql',
      'pulse_desk/sql/configuracoes/get_tenant_settings.sql',
      'pulse_desk/sql/configuracoes/upsert_user_table_preference.sql',
      'users/sql/users/get_auth_context.sql',
      'users/sql/users/find_users_by_email.sql',
      'logs/sql/logs/list_audit_logs.sql',
      'notifications/sql/notifications/list_notifications.sql',
    ];

    for (const file of filesToVerify) {
      const sql = loadSql(file);
      expect(sql.length).toBeGreaterThan(10);
      expect(sql).not.toMatch(/SELECT\s+\*/i);
    }

    const cached = loadSql('pulse_desk/sql/filas/list_filas.sql');
    expect(cached).toContain('FROM filas');
    expect(cached).toContain('tenant_id');
  });

  it('throws on missing SQL file or path traversal', () => {
    expect(() => loadSql('pulse_desk/sql/non_existent.sql')).toThrow(/not found/i);
    expect(() => loadSql('../../package.json')).toThrow(/traversal/i);
  });
});
