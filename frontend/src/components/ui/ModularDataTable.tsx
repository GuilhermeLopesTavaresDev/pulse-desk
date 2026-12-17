import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Columns3, Download, RotateCcw } from 'lucide-react';
import { TableColumnConfig, TableConfigPayload, TableKey } from '../../types';
import { resolveColumnConfigs } from '../../utils/tableDefaults';
import { Button } from './Button';

export interface ModularColumnDef<T> {
  key: string;
  label: string;
  defaultVisible?: boolean;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => ReactNode;
  csvValue?: (row: T) => string | number;
}

interface ModularDataTableProps<T extends { id: string }> {
  tableKey: TableKey;
  title?: string;
  columns: ModularColumnDef<T>[];
  rows: T[];
  savedConfig?: TableConfigPayload | null;
  onSaveConfig: (tableKey: TableKey, columns: TableColumnConfig[]) => Promise<void>;
  onResetConfig: (tableKey: TableKey) => Promise<void>;
  emptyState: ReactNode;
  onRowClick?: (row: T) => void;
  selectedRowId?: string | null;
  toolbarExtra?: ReactNode;
}

function escapeCsvCell(value: string | number): string {
  const text = String(value ?? '');
  if (/[",\n\r;]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function downloadCsv<T>(
  tableKey: TableKey,
  visibleDefs: ModularColumnDef<T>[],
  rows: T[],
): void {
  const exportable = visibleDefs.filter((c) => c.csvValue);
  if (exportable.length === 0) return;

  const header = exportable.map((c) => escapeCsvCell(c.label)).join(',');
  const lines = rows.map((row) =>
    exportable.map((c) => escapeCsvCell(c.csvValue ? c.csvValue(row) : '')).join(','),
  );
  const bom = '\uFEFF';
  const blob = new Blob([bom + [header, ...lines].join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `pulsedesk-${tableKey}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function ModularDataTable<T extends { id: string }>({
  tableKey,
  title,
  columns,
  rows,
  savedConfig,
  onSaveConfig,
  onResetConfig,
  emptyState,
  onRowClick,
  selectedRowId,
  toolbarExtra,
}: ModularDataTableProps<T>) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const anchorRef = useRef<HTMLDivElement | null>(null);

  const meta = useMemo(
    () =>
      columns.map((c) => ({
        key: c.key,
        label: c.label,
        defaultVisible: c.defaultVisible ?? true,
      })),
    [columns],
  );

  const [colConfigs, setColConfigs] = useState<TableColumnConfig[]>(() =>
    resolveColumnConfigs(meta, savedConfig),
  );

  useEffect(() => {
    setColConfigs(resolveColumnConfigs(meta, savedConfig));
  }, [meta, savedConfig]);

  useEffect(() => {
    if (!popoverOpen) return;
    function handleOutside(e: MouseEvent) {
      if (anchorRef.current && !anchorRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [popoverOpen]);

  const colMap = useMemo(() => new Map(columns.map((c) => [c.key, c])), [columns]);

  const visibleColumns = useMemo(() => {
    return colConfigs
      .filter((c) => c.visible)
      .map((c) => colMap.get(c.key))
      .filter((c): c is ModularColumnDef<T> => Boolean(c));
  }, [colConfigs, colMap]);

  async function persist(next: TableColumnConfig[]) {
    setColConfigs(next);
    setSaving(true);
    try {
      await onSaveConfig(tableKey, next);
    } finally {
      setSaving(false);
    }
  }

  function handleToggle(key: string) {
    const visibleCount = colConfigs.filter((c) => c.visible).length;
    const target = colConfigs.find((c) => c.key === key);
    if (target?.visible && visibleCount <= 1) return;
    const next = colConfigs.map((c) => (c.key === key ? { ...c, visible: !c.visible } : c));
    void persist(next);
  }

  function handleMove(index: number, delta: -1 | 1) {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= colConfigs.length) return;
    const copy = [...colConfigs];
    const [item] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, item);
    const normalized = copy.map((c, idx) => ({ ...c, order: idx }));
    void persist(normalized);
  }

  async function handleReset() {
    setSaving(true);
    try {
      await onResetConfig(tableKey);
      setPopoverOpen(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="pd-panel">
      <div className="pd-panel-header" style={{ flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {title && <h2 className="pd-panel-title">{title}</h2>}
          {toolbarExtra}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div className="pd-popover-anchor" ref={anchorRef}>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPopoverOpen((prev) => !prev)}
              disabled={saving}
            >
              <Columns3 size={13} />
              Colunas
            </Button>

            {popoverOpen && (
              <div className="pd-popover" role="dialog" aria-label="Configurar colunas">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: 6,
                    borderBottom: '1px solid var(--border-hairline)',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Colunas visíveis</span>
                  <Button variant="ghost" size="sm" onClick={() => void handleReset()}>
                    <RotateCcw size={11} />
                    Restaurar padrão
                  </Button>
                </div>

                {colConfigs.map((cfg, idx) => {
                  const def = colMap.get(cfg.key);
                  if (!def) return null;
                  return (
                    <div
                      key={cfg.key}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                        padding: '3px 2px',
                      }}
                    >
                      <label
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 7,
                          fontSize: '0.78rem',
                          cursor: 'pointer',
                          flex: 1,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={cfg.visible}
                          onChange={() => handleToggle(cfg.key)}
                        />
                        <span>{def.label}</span>
                      </label>
                      <div style={{ display: 'inline-flex', gap: 2 }}>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={idx === 0}
                          onClick={() => handleMove(idx, -1)}
                          aria-label={`Mover ${def.label} para cima`}
                        >
                          <ArrowUp size={11} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={idx === colConfigs.length - 1}
                          onClick={() => handleMove(idx, 1)}
                          aria-label={`Mover ${def.label} para baixo`}
                        >
                          <ArrowDown size={11} />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <Button
            variant="secondary"
            size="sm"
            disabled={rows.length === 0}
            onClick={() => downloadCsv(tableKey, visibleColumns, rows)}
          >
            <Download size={13} />
            Exportar CSV
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        emptyState
      ) : (
        <div className="pd-table-wrap">
          <table className="pd-table">
            <thead>
              <tr>
                {visibleColumns.map((col) => (
                  <th key={col.key} style={{ textAlign: col.align ?? 'left' }}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isSelected = selectedRowId === row.id;
                const rowClass = [onRowClick ? 'clickable' : '', isSelected ? 'selected' : '']
                  .filter(Boolean)
                  .join(' ');
                return (
                  <tr
                    key={row.id}
                    className={rowClass || undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                  >
                    {visibleColumns.map((col) => (
                      <td key={col.key} style={{ textAlign: col.align ?? 'left' }}>
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
