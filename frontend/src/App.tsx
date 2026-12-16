import { useEffect, useState } from 'react';
import { ChamadosView } from './components/ChamadosView';
import { FilasView } from './components/FilasView';
import { MonitorSlaView } from './components/MonitorSlaView';
import { NotificationsAuditView } from './components/NotificationsAuditView';
import { AppShell, NavTabKey } from './components/ui/AppShell';
import { CommandBar } from './components/ui/CommandBar';
import { usePulseDesk } from './hooks/usePulseDesk';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTabKey>('monitor');
  const [commandOpen, setCommandOpen] = useState(false);
  const desk = usePulseDesk();

  useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  function openTicketById(id: string) {
    desk.setSelectedChamadoId(id);
    setActiveTab('chamados');
  }

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        breachedCount={desk.slaMetrics.estourados}
        totalTickets={desk.chamados.length}
        unreadNotifications={desk.unreadCount}
        demoMode={desk.demoMode}
        toast={desk.toast}
        flushContent={activeTab === 'chamados'}
        onOpenCommandBar={() => setCommandOpen(true)}
        onReconnect={() => void desk.loadAll()}
      >
        {activeTab === 'monitor' && (
          <MonitorSlaView
            metrics={desk.slaMetrics}
            riscoItems={desk.slaRisco}
            chamados={desk.chamados}
            loading={desk.loading}
            dispatching={desk.dispatching}
            onRefresh={() => void desk.loadAll()}
            onDispatchAlerts={() => void desk.handleDispatchAlerts()}
            onSelectChamado={openTicketById}
          />
        )}

        {activeTab === 'chamados' && (
          <ChamadosView
            chamados={desk.filteredChamados}
            filas={desk.filas}
            selectedChamado={desk.selectedChamado}
            comentarios={desk.selectedComentarios}
            filters={desk.filters}
            onFiltersChange={desk.setFilters}
            onSelectChamado={(c) => desk.setSelectedChamadoId(c.id)}
            onCreateChamado={desk.handleCreateChamado}
            onTransitionStatus={desk.handleTransitionStatus}
            onAssign={desk.handleAssign}
            onAddComentario={desk.handleAddComentario}
          />
        )}

        {activeTab === 'filas' && (
          <FilasView
            filas={desk.filas}
            onCreateFila={desk.handleCreateFila}
            onUpdateFila={desk.handleUpdateFila}
          />
        )}

        {activeTab === 'notificacoes' && (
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
        onClose={() => setCommandOpen(false)}
        onNavigate={setActiveTab}
        onSelectTicket={openTicketById}
      />
    </>
  );
}
