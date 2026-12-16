import { describe, expect, it } from 'vitest';
import {
  clearSqlCache,
  loadSql,
} from '../src/modules/pulse_desk/utils/sql-loader.util';

describe('SQL Loader Utility', () => {
  it('loads and caches existing SQL files without SELECT *', () => {
    clearSqlCache();

    const filesToVerify = [
      'pulse_desk/sql/filas/list_filas.sql',
      'pulse_desk/sql/filas/get_fila_by_id.sql',
      'pulse_desk/sql/chamados/list_chamados.sql',
      'pulse_desk/sql/chamados/create_chamado.sql',
      'pulse_desk/sql/monitor_sla/list_chamados_risco_sla.sql',
      'pulse_desk/sql/monitor_sla/get_sla_metrics.sql',
      'users/sql/users/get_user_by_email.sql',
      'logs/sql/logs/list_audit_logs.sql',
      'notifications/sql/notifications/list_notifications.sql',
    ];

    for (const file of filesToVerify) {
      const sql = loadSql(file);
      expect(sql.length).toBeGreaterThan(20);
      expect(sql).not.toMatch(/SELECT\s+\*/i);
    }

    // Second call returns cached content
    const cached = loadSql('pulse_desk/sql/filas/list_filas.sql');
    expect(cached).toContain('FROM filas');
  });

  it('throws on missing SQL file or path traversal', () => {
    expect(() => loadSql('pulse_desk/sql/non_existent.sql')).toThrow(/not found/i);
    expect(() => loadSql('../../package.json')).toThrow(/traversal/i);
  });
});
