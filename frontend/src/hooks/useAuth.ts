import { useCallback, useEffect, useState } from 'react';
import {
  apiClient,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../services/api';
import {
  AuthenticatedUser,
  AuthSessionResponse,
  PermissionAction,
  ScreenKey,
  TableConfigPayload,
  TableKey,
  TenantInfo,
  TenantSelectionResponse,
  TenantSettings,
  UserTablePreferencesMap,
} from '../types';
import { applyTenantTheme, resetDefaultTheme } from '../utils/theme';

function isTenantSelection(
  res: AuthSessionResponse | TenantSelectionResponse,
): res is TenantSelectionResponse {
  return 'requiresTenantSelection' in res && res.requiresTenantSelection === true;
}

export function useAuth() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [tenant, setTenant] = useState<TenantInfo | null>(null);
  const [settings, setSettings] = useState<TenantSettings | null>(null);
  const [tablePreferences, setTablePreferences] = useState<UserTablePreferencesMap>({});

  const clearSession = useCallback(() => {
    clearStoredToken();
    setUser(null);
    setTenant(null);
    setSettings(null);
    setTablePreferences({});
    resetDefaultTheme();
  }, []);

  const hydrateSession = useCallback((session: Omit<AuthSessionResponse, 'token'>) => {
    setUser(session.user);
    setTenant(session.tenant);
    setSettings(session.settings);
    setTablePreferences(session.tablePreferences ?? {});
    applyTenantTheme(session.settings);
  }, []);

  const refreshSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      resetDefaultTheme();
      setInitializing(false);
      return;
    }
    try {
      const session = await apiClient.me();
      hydrateSession(session);
    } catch {
      clearSession();
    } finally {
      setInitializing(false);
    }
  }, [clearSession, hydrateSession]);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    void refreshSession();
    return () => setUnauthorizedHandler(null);
  }, [clearSession, refreshSession]);

  const login = useCallback(
    async (payload: {
      email: string;
      password: string;
      tenantSlug?: string;
    }): Promise<TenantSelectionResponse | null> => {
      const res = await apiClient.login(payload);
      if (isTenantSelection(res)) {
        return res;
      }
      setStoredToken(res.token);
      hydrateSession(res);
      return null;
    },
    [hydrateSession],
  );

  const registerTenant = useCallback(
    async (payload: {
      empresaNome: string;
      adminNome: string;
      cargo?: string;
      email: string;
      password: string;
    }) => {
      const res = await apiClient.registerTenant(payload);
      setStoredToken(res.token);
      hydrateSession(res);
    },
    [hydrateSession],
  );

  const can = useCallback(
    (screen: ScreenKey, action: PermissionAction): boolean => {
      if (!user) return false;
      if (user.isSystemAdmin) return true;
      return Boolean(user.permissions[screen]?.[action]);
    },
    [user],
  );

  const updateSettingsLocal = useCallback((next: TenantSettings) => {
    setSettings(next);
    applyTenantTheme(next);
  }, []);

  const updateTablePrefLocal = useCallback(
    (scope: 'user' | 'tenant', tableKey: TableKey, config: TableConfigPayload | null) => {
      if (scope === 'user') {
        setTablePreferences((prev) => {
          const next = { ...prev };
          if (config) {
            next[tableKey] = config;
          } else {
            delete next[tableKey];
          }
          return next;
        });
        return;
      }
      setSettings((prev) => {
        if (!prev || !config) return prev;
        return {
          ...prev,
          default_table_configs: {
            ...prev.default_table_configs,
            [tableKey]: config,
          },
        };
      });
    },
    [],
  );

  return {
    initializing,
    isAuthenticated: Boolean(user),
    user,
    tenant,
    settings,
    tablePreferences,
    can,
    login,
    registerTenant,
    logout: clearSession,
    refreshSession,
    updateSettingsLocal,
    updateTablePrefLocal,
  };
}
