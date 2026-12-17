import { useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { ChamadosView } from './components/ChamadosView';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { FilasView } from './components/FilasView';
import { MonitorSlaView } from './components/MonitorSlaView';
import { NotificationsAuditView } from './components/NotificationsAuditView';
import { AppShell, NavTabKey } from './components/ui/AppShell';
import { CommandBar } from './components/ui/CommandBar';
import { ConfiguracoesPage } from './features/configuracoes/ConfiguracoesPage';
import { FuncionariosPage } from './features/funcionarios/FuncionariosPage';
import { KpiGlobalPage } from './features/kpis/KpiGlobalPage';
import { KpiPessoalPage } from './features/kpis/KpiPessoalPage';
import { useAuth } from './hooks/useAuth';
import { usePulseDesk } from './hooks/usePulseDesk';
import { PermissionAction, ScreenKey, TableKey } from './types';

const TAB_ORDER: NavTabKey[] = [
  'monitor_sla',
  'chamados',
  'filas',
  'funcionarios',
  'kpi_pessoal',
  'kpi_global',
  'configuracoes',
  'auditoria',
];

function isTabAllowed(
  tab: NavTabKey,
  can: (screen: ScreenKey, action: PermissionAction) => boolean,
): boolean {
  if (tab === 'configuracoes') {
    return can('configuracoes', 'view') || can('perfis', 'view');
  }
  return can(tab, 'view');
}

export function App() {
  const auth = useAuth();
  const [activeTab, setActiveTab] = useState<NavTabKey>('monitor_sla');
  const [commandOpen, setCommandOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const desk = usePulseDesk({
    enabled: auth.isAuthenticated,
    can: auth.can,
    onSettingsUpdated: auth.updateSettingsLocal,
    onTablePrefUpdated: auth.updateTablePrefLocal,
  });

  useEffect(() => {
    if (!auth.isAuthenticated) return;
    if (!isTabAllowed(activeTab, auth.can)) {
      const firstAllowed = TAB_ORDER.find((tab) => isTabAllowed(tab, auth.can));
      if (firstAllowed) {
        setActiveTab(firstAllowed);
      }
    }
  }, [activeTab, auth.can, auth.isAuthenticated]);

  useEffect(() => {
    if (!auth.isAuthenticated) return;
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [auth.isAuthenticated]);

  if (auth.initializing) {
    return (
      <div className="pd-auth-screen">
        <div className="text-secondary mono" style={{ fontSize: '0.84rem' }}>
          Carregando sessão...
        </div>
      </div>
    );
  }

  if (!auth.isAuthenticated || !auth.user || !auth.tenant || !auth.settings) {
    return <AuthScreen onLogin={auth.login} onRegisterTenant={auth.registerTenant} />;
  }

  const getEffectiveTableConfig = (key: TableKey) =>
    auth.tablePreferences[key] ?? auth.settings?.default_table_configs[key] ?? null;

  function openTicketById(id: string) {
    desk.setSelectedChamadoId(id);
    setActiveTab('chamados');
  }

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        brandName={auth.settings.brand_name}
        tenantSlug={auth.tenant.slug}
        user={auth.user}
        can={auth.can}
        breachedCount={desk.slaMetrics.estourados}
        totalTickets={desk.chamados.length}
        unreadNotifications={desk.unreadCount}
        error={desk.error}
        onRetry={() => void desk.loadAll(false)}
        toast={desk.toast}
        flushContent={activeTab === 'chamados'}
        onOpenCommandBar={() => setCommandOpen(true)}
        onOpenChangePassword={() => setPasswordModalOpen(true)}
        onLogout={auth.logout}
      >
        {activeTab === 'monitor_sla' && (
          <MonitorSlaView
            metrics={desk.slaMetrics}
            riscoItems={desk.slaRisco}
            chamados={desk.chamados}
            loading={desk.loading}
            dispatching={desk.dispatching}
            canDispatch={auth.can('monitor_sla', 'edit')}
            onRefresh={() => void desk.loadAll(false)}
            onDispatchAlerts={() => void desk.handleDispatchAlerts()}
            onSelectChamado={openTicketById}
          />
        )}

        {activeTab === 'chamados' && (
          <ChamadosView
            chamados={desk.filteredChamados}
            filas={desk.filas}
            funcionarioOptions={desk.funcionarioOptions}
            currentUserName={auth.user.name}
            selectedChamado={desk.selectedChamado}
            comentarios={desk.selectedComentarios}
            filters={desk.filters}
            canCreate={auth.can('chamados', 'create')}
            canEdit={auth.can('chamados', 'edit')}
            canDelete={auth.can('chamados', 'delete')}
            tableConfig={getEffectiveTableConfig('chamados')}
            onSaveTableConfig={(key, cols) => desk.handleSaveTableConfig(key, cols, 'user')}
            onResetTableConfig={desk.handleResetTableConfig}
            onFiltersChange={desk.setFilters}
            onSelectChamado={(c) => desk.setSelectedChamadoId(c.id)}
            onGoToFilas={() => setActiveTab('filas')}
            onCreateChamado={desk.handleCreateChamado}
            onUpdateChamado={desk.handleUpdateChamado}
            onDeleteChamado={desk.handleDeleteChamado}
            onTransitionStatus={desk.handleTransitionStatus}
            onAssign={desk.handleAssign}
            onAddComentario={desk.handleAddComentario}
          />
        )}

        {activeTab === 'filas' && (
          <FilasView
            filas={desk.filas}
            canCreate={auth.can('filas', 'create')}
            canEdit={auth.can('filas', 'edit')}
            canDelete={auth.can('filas', 'delete')}
            tableConfig={getEffectiveTableConfig('filas')}
            onSaveTableConfig={(key, cols) => desk.handleSaveTableConfig(key, cols, 'user')}
            onResetTableConfig={desk.handleResetTableConfig}
            onCreateFila={desk.handleCreateFila}
            onUpdateFila={desk.handleUpdateFila}
            onDeleteFila={desk.handleDeleteFila}
          />
        )}

        {activeTab === 'funcionarios' && (
          <FuncionariosPage
            funcionarios={desk.funcionarios}
            perfis={desk.perfis}
            currentUserId={auth.user.id}
            canCreate={auth.can('funcionarios', 'create')}
            canEdit={auth.can('funcionarios', 'edit')}
            canDelete={auth.can('funcionarios', 'delete')}
            tableConfig={getEffectiveTableConfig('funcionarios')}
            onSaveTableConfig={(key, cols) => desk.handleSaveTableConfig(key, cols, 'user')}
            onResetTableConfig={desk.handleResetTableConfig}
            onCreate={desk.handleCreateFuncionario}
            onUpdate={desk.handleUpdateFuncionario}
            onDelete={desk.handleDeleteFuncionario}
          />
        )}

        {activeTab === 'kpi_pessoal' && <KpiPessoalPage onSelectChamado={openTicketById} />}

        {activeTab === 'kpi_global' && <KpiGlobalPage />}

        {activeTab === 'configuracoes' && (
          <ConfiguracoesPage
            can={auth.can}
            perfis={desk.perfis}
            settings={auth.settings}
            userTablePreferences={auth.tablePreferences}
            onCreatePerfil={desk.handleCreatePerfil}
            onUpdatePerfil={desk.handleUpdatePerfil}
            onDeletePerfil={desk.handleDeletePerfil}
            onUpdateTema={desk.handleUpdateTema}
            onSaveTableConfig={desk.handleSaveTableConfig}
            onResetTableConfig={desk.handleResetTableConfig}
          />
        )}

        {activeTab === 'auditoria' && (
          <NotificationsAuditView
            notifications={desk.notifications}
            auditLogs={desk.auditLogs}
            onMarkRead={desk.handleMarkNotificationRead}
          />
        )}
      </AppShell>

      <CommandBar
        open={commandOpen}
        chamados={desk.chamados}
        can={auth.can}
        onClose={() => setCommandOpen(false)}
        onNavigate={setActiveTab}
        onSelectTicket={openTicketById}
      />

      <ChangePasswordModal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        onSuccess={desk.showToast}
      />
    </>
  );
}
