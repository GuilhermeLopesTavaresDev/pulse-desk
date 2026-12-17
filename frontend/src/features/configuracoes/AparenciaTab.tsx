import { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, Moon, RotateCcw, Save, Sun } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { TenantSettings } from '../../types';
import { applyTenantTheme, CURATED_ACCENTS } from '../../utils/theme';

interface AparenciaTabProps {
  settings: TenantSettings;
  canEdit: boolean;
  onSave: (payload: {
    brand_name?: string;
    accent_color?: string;
    theme_mode?: 'dark' | 'light';
    density?: 'comfortable' | 'compact';
  }) => Promise<void>;
}

export function AparenciaTab({ settings, canEdit, onSave }: AparenciaTabProps) {
  const [brandName, setBrandName] = useState(settings.brand_name);
  const [accentColor, setAccentColor] = useState(settings.accent_color);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(settings.theme_mode);
  const [density, setDensity] = useState<'comfortable' | 'compact'>(settings.density);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setBrandName(settings.brand_name);
    setAccentColor(settings.accent_color);
    setThemeMode(settings.theme_mode);
    setDensity(settings.density);
  }, [settings]);

  // Live instant preview as user edits
  useEffect(() => {
    applyTenantTheme({
      brand_name: brandName,
      accent_color: accentColor,
      theme_mode: themeMode,
      density,
    });
  }, [accentColor, brandName, density, themeMode]);

  function handleResetPreview() {
    setBrandName(settings.brand_name);
    setAccentColor(settings.accent_color);
    setThemeMode(settings.theme_mode);
    setDensity(settings.density);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canEdit) return;
    setError(null);
    setSaving(true);
    try {
      await onSave({
        brand_name: brandName.trim(),
        accent_color: accentColor.trim().toUpperCase(),
        theme_mode: themeMode,
        density,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar tema.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="pd-panel"
      style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 680 }}
    >
      {error && (
        <div className="pd-error-banner" role="alert">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <AlertCircle size={14} />
            {error}
          </span>
        </div>
      )}

      <div className="pd-field">
        <label htmlFor="brand-name">Nome da Marca (White-Label)</label>
        <input
          id="brand-name"
          className="pd-input"
          required
          minLength={2}
          maxLength={120}
          disabled={!canEdit}
          value={brandName}
          onChange={(e) => setBrandName(e.target.value)}
        />
      </div>

      <div className="pd-field">
        <label>Cor de Destaque (Accent)</label>
        <div className="pd-swatch-row">
          {CURATED_ACCENTS.map((item) => (
            <button
              key={item.hex}
              type="button"
              disabled={!canEdit}
              title={`${item.name} (${item.hex})`}
              aria-label={`Selecionar cor ${item.name}`}
              className={`pd-swatch ${accentColor.toUpperCase() === item.hex ? 'active' : ''}`}
              style={{ backgroundColor: item.hex }}
              onClick={() => setAccentColor(item.hex)}
            />
          ))}
          <input
            type="color"
            disabled={!canEdit}
            value={/^#[0-9A-Fa-f]{6}$/.test(accentColor) ? accentColor : '#3B82F6'}
            onChange={(e) => setAccentColor(e.target.value.toUpperCase())}
            aria-label="Seletor de cor personalizado"
            style={{
              width: 34,
              height: 28,
              border: '1px solid var(--border-strong)',
              borderRadius: 'var(--radius-md)',
              background: 'transparent',
              padding: 1,
              cursor: 'pointer',
            }}
          />
          <input
            className="pd-input mono"
            style={{ width: 108 }}
            disabled={!canEdit}
            value={accentColor}
            onChange={(e) => setAccentColor(e.target.value)}
            pattern="^#[0-9A-Fa-f]{6}$"
            placeholder="#3B82F6"
          />
        </div>
      </div>

      <div className="pd-form-grid">
        <div className="pd-field">
          <label>Modo de Tema</label>
          <div className="pd-segmented">
            <button
              type="button"
              disabled={!canEdit}
              className={`pd-segmented-btn ${themeMode === 'dark' ? 'active' : ''}`}
              onClick={() => setThemeMode('dark')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Moon size={13} />
                Dark
              </span>
            </button>
            <button
              type="button"
              disabled={!canEdit}
              className={`pd-segmented-btn ${themeMode === 'light' ? 'active' : ''}`}
              onClick={() => setThemeMode('light')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Sun size={13} />
                Light
              </span>
            </button>
          </div>
        </div>

        <div className="pd-field">
          <label>Densidade da Interface</label>
          <div className="pd-segmented">
            <button
              type="button"
              disabled={!canEdit}
              className={`pd-segmented-btn ${density === 'comfortable' ? 'active' : ''}`}
              onClick={() => setDensity('comfortable')}
            >
              Confortável
            </button>
            <button
              type="button"
              disabled={!canEdit}
              className={`pd-segmented-btn ${density === 'compact' ? 'active' : ''}`}
              onClick={() => setDensity('compact')}
            >
              Compacta
            </button>
          </div>
        </div>
      </div>

      {canEdit && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
            borderTop: '1px solid var(--border-hairline)',
            paddingTop: 14,
          }}
        >
          <Button variant="ghost" onClick={handleResetPreview}>
            <RotateCcw size={13} />
            Descartar
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            <Save size={13} />
            {saving ? 'Salvando...' : 'Salvar Aparência'}
          </Button>
        </div>
      )}
    </form>
  );
}
