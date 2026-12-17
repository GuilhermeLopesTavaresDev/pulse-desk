import { useState } from 'react';
import { Columns3, Palette, Shield } from 'lucide-react';
import {
  PerfilWithPermissoes,
  PermissionAction,
  PermissionMap,
  ScreenKey,
  TableColumnConfig,
  TableKey,
  TenantSettings,
  UserTablePreferencesMap,
} from '../../types';
import { AparenciaTab } from './AparenciaTab';
import { PerfisTab } from './PerfisTab';
import { TabelasTab } from './TabelasTab';

interface ConfiguracoesPageProps {
  can: (screen: ScreenKey, action: PermissionAction) => boolean;
  perfis: PerfilWithPermissoes[];
  settings: TenantSettings;
  userTablePreferences: UserTablePreferencesMap;
  onCreatePerfil: (payload: {
    nome: string;
    descricao: string;
    permissoes: Partial<PermissionMap>;
  }) => Promise<void>;
  onUpdatePerfil: (
    id: string,
    payload: { nome?: string; descricao?: string; permissoes?: Partial<PermissionMap> },
  ) => Promise<void>;
  onDeletePerfil: (id: string) => Promise<void>;
  onUpdateTema: (payload: {
    brand_name?: string;
    accent_color?: string;
    theme_mode?: 'dark' | 'light';
    density?: 'comfortable' | 'compact';
  }) => Promise<void>;
  onSaveTableConfig: (
    tableKey: TableKey,
    columns: TableColumnConfig[],
    scope: 'user' | 'tenant',
  ) => Promise<void>;
  onResetTableConfig: (tableKey: TableKey) => Promise<void>;
}

type ConfigSubTab = 'perfis' | 'aparencia' | 'tabelas';

export function ConfiguracoesPage({
  can,
  perfis,
  settings,
  userTablePreferences,
  onCreatePerfil,
  onUpdatePerfil,
  onDeletePerfil,
  onUpdateTema,
  onSaveTableConfig,
  onResetTableConfig,
}: ConfiguracoesPageProps) {
  const showPerfis = can('perfis', 'view');
  const showAparencia = can('configuracoes', 'view');
  const defaultTab: ConfigSubTab = showPerfis
    ? 'perfis'
    : showAparencia
      ? 'aparencia'
      : 'tabelas';
  const [subTab, setSubTab] = useState<ConfigSubTab>(defaultTab);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>Configurações</h1>
        <p className="text-secondary" style={{ margin: '3px 0 0', fontSize: '0.82rem' }}>
          Controle de perfis RBAC, personalização white-label e layout modular das tabelas.
        </p>
      </div>

      <div className="pd-tabs" role="tablist">
        {showPerfis && (
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'perfis'}
            className={`pd-tab ${subTab === 'perfis' ? 'active' : ''}`}
            onClick={() => setSubTab('perfis')}
          >
            <Shield size={14} />
            Perfis &amp; Acessos
          </button>
        )}
        {showAparencia && (
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'aparencia'}
            className={`pd-tab ${subTab === 'aparencia' ? 'active' : ''}`}
            onClick={() => setSubTab('aparencia')}
          >
            <Palette size={14} />
            Aparência &amp; Cores
          </button>
        )}
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'tabelas'}
          className={`pd-tab ${subTab === 'tabelas' ? 'active' : ''}`}
          onClick={() => setSubTab('tabelas')}
        >
          <Columns3 size={14} />
          Tabelas Modulares
        </button>
      </div>

      {subTab === 'perfis' && showPerfis && (
        <PerfisTab
          perfis={perfis}
          canCreate={can('perfis', 'create')}
          canEdit={can('perfis', 'edit')}
          canDelete={can('perfis', 'delete')}
          onCreate={onCreatePerfil}
          onUpdate={onUpdatePerfil}
          onDelete={onDeletePerfil}
        />
      )}

      {subTab === 'aparencia' && showAparencia && (
        <AparenciaTab
          settings={settings}
          canEdit={can('configuracoes', 'edit')}
          onSave={onUpdateTema}
        />
      )}

      {subTab === 'tabelas' && (
        <TabelasTab
          settings={settings}
          userTablePreferences={userTablePreferences}
          canEditTenantDefault={can('configuracoes', 'edit')}
          onSaveTableConfig={onSaveTableConfig}
          onResetTableConfig={onResetTableConfig}
        />
      )}
    </div>
  );
}
