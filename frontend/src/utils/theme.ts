import { TenantSettings } from '../types';

export const DEFAULT_ACCENT = '#3B82F6';

export const CURATED_ACCENTS: Array<{ name: string; hex: string }> = [
  { name: 'Cobalt', hex: '#3B82F6' },
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Amber', hex: '#D97706' },
  { name: 'Crimson', hex: '#DC2626' },
  { name: 'Teal', hex: '#0D9488' },
  { name: 'Slate', hex: '#475569' },
  { name: 'Steel', hex: '#0284C7' },
  { name: 'Forest', hex: '#15803D' },
];

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) {
    return [59, 130, 246];
  }
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function channelToLinear(c: number): number {
  const srgb = c / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

export function computeContrastColor(hex: string): '#FFFFFF' | '#0F172A' {
  const [r, g, b] = parseHexRgb(hex);
  const luminance =
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b);
  return luminance > 0.42 ? '#0F172A' : '#FFFFFF';
}

function darkenHex(hex: string, factor = 0.86): string {
  const [r, g, b] = parseHexRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const toHex = (v: number) => clamp(v).toString(16).padStart(2, '0');
  return `#${toHex(r * factor)}${toHex(g * factor)}${toHex(b * factor)}`;
}

export function applyTenantTheme(
  settings: Pick<TenantSettings, 'brand_name' | 'accent_color' | 'theme_mode' | 'density'>,
): void {
  const root = document.documentElement;
  const accent = /^#[0-9A-Fa-f]{6}$/.test(settings.accent_color)
    ? settings.accent_color
    : DEFAULT_ACCENT;
  const [r, g, b] = parseHexRgb(accent);

  root.dataset.theme = settings.theme_mode === 'light' ? 'light' : 'dark';
  root.dataset.density = settings.density === 'compact' ? 'compact' : 'comfortable';

  root.style.setProperty('--accent-cobalt', accent);
  root.style.setProperty('--accent-cobalt-hover', darkenHex(accent));
  root.style.setProperty('--accent-cobalt-soft', `rgba(${r}, ${g}, ${b}, 0.14)`);
  root.style.setProperty('--accent-cobalt-border', `rgba(${r}, ${g}, ${b}, 0.36)`);
  root.style.setProperty('--accent-contrast', computeContrastColor(accent));

  if (settings.brand_name) {
    document.title = `${settings.brand_name} — Central de Chamados & SLA`;
  }
}

export function resetDefaultTheme(): void {
  applyTenantTheme({
    brand_name: 'PulseDesk',
    accent_color: DEFAULT_ACCENT,
    theme_mode: 'dark',
    density: 'comfortable',
  });
}
