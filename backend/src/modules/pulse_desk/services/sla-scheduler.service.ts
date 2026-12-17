import { env } from '../../../config/env';
import { logger } from '../../../logs/logger';
import { monitorSlaRepository } from '../repositories/monitor_sla.repository';
import { monitorSlaService } from './monitor_sla.service';

let intervalHandle: NodeJS.Timeout | null = null;
let isRunning = false;

export async function runSlaScanOnce(): Promise<{
  tenantsScanned: number;
  alertsDispatched: number;
}> {
  if (isRunning) {
    return { tenantsScanned: 0, alertsDispatched: 0 };
  }

  isRunning = true;
  let tenantsScanned = 0;
  let alertsDispatched = 0;

  try {
    const tenants = await monitorSlaRepository.listActiveTenants();
    tenantsScanned = tenants.length;

    for (const tenant of tenants) {
      try {
        const result = await monitorSlaService.dispatchAlerts(
          tenant.id,
          { forceRenotify: false },
          { id: null, name: 'SLA Worker' },
        );
        alertsDispatched += result.dispatched;
      } catch (tenantError) {
        logger.warn(
          { err: tenantError, tenantId: tenant.id, slug: tenant.slug },
          'SLA worker failed for tenant',
        );
      }
    }

    if (alertsDispatched > 0) {
      logger.info(
        { tenantsScanned, alertsDispatched },
        'SLA worker cycle dispatched alerts',
      );
    }
  } catch (error) {
    logger.warn({ err: error }, 'SLA worker scan cycle failed');
  } finally {
    isRunning = false;
  }

  return { tenantsScanned, alertsDispatched };
}

export function startSlaScheduler(): void {
  if (env.NODE_ENV === 'test' || intervalHandle !== null) {
    return;
  }

  logger.info(
    { intervalMs: env.SLA_POLL_INTERVAL_MS },
    'Starting automatic SLA scheduler worker',
  );

  intervalHandle = setInterval(() => {
    void runSlaScanOnce();
  }, env.SLA_POLL_INTERVAL_MS);

  intervalHandle.unref();
}

export function stopSlaScheduler(): void {
  if (intervalHandle !== null) {
    clearInterval(intervalHandle);
    intervalHandle = null;
    logger.info('Stopped automatic SLA scheduler worker');
  }
}
