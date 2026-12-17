import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Building2, RotateCcw, Save } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import {
  TableColumnConfig,
  TableKey,
  TenantSettings,
  UserTablePreferencesMap,
} from '../../types';
import {
  resolveColumnConfigs,
  TABLE_DEFAULT_COLUMNS,
  TABLE_LABELS,
} from '../../utils/tableDefaults';

interface TabelasTabProps {
  settings: TenantSettings;
  userTablePreferences: UserTablePreferencesMap;
  canEditTenantDefault: boolean;
  onSaveTableConfig: (
    tableKey: TableKey,
    columns: TableColumnConfig[],
    scope: 'user' | 'tenant',
  ) => Promise<void>;
  onResetTableConfig: (tableKey: TableKey) => Promise<void>;
}

const TABLE_KEYS: TableKey[] = ['chamados', 'funcionarios', 'filas'];

export function TabelasTab({
  settings,
  userTablePreferences,
  canEditTenantDefault,
  onSaveTableConfig,
  onResetTableConfig,
}: TabelasTabProps) {
  const [tableKey, setTableKey] = useState<TableKey>('chamados');
  const [busy, setBusy] = useState(false);

  const effectiveSaved =
    userTablePreferences[tableKey] ?? settings.default_table_configs[tableKey] ?? null;

  const meta = TABLE_DEFAULT_COLUMNS[tableKey];
  const labelMap = useMemo(() => new Map(meta.map((m) => [m.key, m.label])), [meta]);

  const [draft, setDraft] = useState<TableColumnConfig[]>(() =>
    resolveColumnConfigs(meta, effectiveSaved),
  );

  useEffect(() => {
    setDraft(resolveColumnConfigs(meta, effectiveSaved));
  }, [effectiveSaved, meta]);

  function toggle(key: string) {
    const visibleCount = draft.filter((c) => c.visible).length;
    const item = draft.find((c) => c.key === key);
    if (item?.visible && visibleCount <= 1) return;
    setDraft((prev) => prev.map((c) => (c.key === key ? { ...c, visible: !c.visible } : c)));
  }

  function move(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= draft.length) return;
    setDraft((prev) => {
      const copy = [...prev];
      const [removed] = copy.splice(index, 1);
      copy.splice(target, 0, removed);
      return copy.map((c, idx) => ({ ...c, order: idx }));
    });
  }

  async function save(scope: 'user' | 'tenant') {
    setBusy(true);
    try {
      await onSaveTableConfig(tableKey, draft, scope);
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    setBusy(true);
    try {
      await onResetTableConfig(tableKey);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="pd-panel"
      style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 680 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div className="pd-segmented" role="tablist" aria-label="Selecionar tabela">
          {TABLE_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tableKey === key}
              className={`pd-segmented-btn ${tableKey === key ? 'active' : ''}`}
              onClick={() => setTableKey(key)}
            >
              {TABLE_LABELS[key]}
            </button>
          ))}
        </div>

        <Button variant="ghost" size="sm" disabled={busy} onClick={() => void reset()}>
          <RotateCcw size={12} />
          Restaurar Padrão
        </Button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-md)' }}>
        {draft.map((col, idx) => (
          <div
            key={col.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '9px 12px',
              borderBottom: idx < draft.length - 1 ? '1px solid var(--border-hairline)' : 'none',
            }}
          >
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 9,
                cursor: 'pointer',
                fontSize: '0.82rem',
              }}
            >
              <input
                type="checkbox"
                checked={col.visible}
                onChange={() => toggle(col.key)}
              />
              <span>{labelMap.get(col.key) ?? col.key}</span>
            </label>

            <div style={{ display: 'inline-flex', gap: 4 }}>
              <Button
                variant="secondary"
                size="sm"
                disabled={idx === 0}
                onClick={() => move(idx, -1)}
                aria-label="Mover para cima"
              >
                <ArrowUp size={12} />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={idx === draft.length - 1}
                onClick={() => move(idx, 1)}
                aria-label="Mover para baixo"
              >
                <ArrowDown size={12} />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
        <Button variant="secondary" disabled={busy} onClick={() => void save('user')}>
          <Save size={13} />
          Salvar Minha Preferência
        </Button>
        {canEditTenantDefault && (
          <Button variant="primary" disabled={busy} onClick={() => void save('tenant')}>
            <Building2 size={13} />
            Definir Padrão da Empresa
          </Button>
        )}
      </div>
    </div>
  );
}
