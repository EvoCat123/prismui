import { bestInk, type GlassConfig } from './config';

export interface Preset {
  name: string;
  config: GlassConfig;
}

const base = {
  tilt: 14,
  grain: 8,
  speed: 40,
  stage: 'dark' as const,
};

export const PRESETS: Preset[] = [
  {
    name: 'Obsidian Neon',
    config: { ...base, blur: 20, opacity: 34, saturation: 170, border: 16, radius: 18, tint: '#0A0C16', ink: '#EEF1F8', sheen: 55, shadow: 60, colors: ['#5B3CFF', '#00E0FF', '#FF2E88'] },
  },
  {
    name: 'VisionOS Frost',
    config: { ...base, blur: 32, opacity: 14, saturation: 180, border: 32, radius: 28, tint: '#FFFFFF', ink: '#FFFFFF', sheen: 70, shadow: 45, grain: 4, colors: ['#6F9BFF', '#FF9AD5', '#8CF0DA'] },
  },
  {
    name: 'Solar Glass',
    config: { ...base, blur: 24, opacity: 18, saturation: 160, border: 26, radius: 22, tint: '#FFF1E0', ink: '#FFFFFF', sheen: 60, shadow: 55, colors: ['#FF6A2B', '#FFC83D', '#FF2E63'] },
  },
  {
    name: 'Cyber Mint',
    config: { ...base, blur: 16, opacity: 40, saturation: 190, border: 20, radius: 12, tint: '#03130F', ink: '#E9FFF7', sheen: 45, shadow: 70, grain: 12, colors: ['#2EF2B8', '#1C7CFF', '#B6FF3B'] },
  },
  {
    name: 'Velvet Dusk',
    config: { ...base, blur: 28, opacity: 30, saturation: 150, border: 14, radius: 24, tint: '#1A0B14', ink: '#FFEFF3', sheen: 40, shadow: 75, grain: 14, speed: 25, colors: ['#C2185B', '#FF9E7A', '#3D1E6D'] },
  },
  {
    name: 'Liquid Chrome',
    config: { ...base, blur: 10, opacity: 22, saturation: 115, border: 40, radius: 20, tint: '#FFFFFF', ink: '#0B0E16', sheen: 90, shadow: 50, grain: 6, speed: 55, stage: 'light', colors: ['#AEB9D2', '#5E6E94', '#F3F5FA'] },
  },
];

/** Hand-picked palettes only: randomize never produces muddy colour combos. */
const PALETTES: GlassConfig['colors'][] = [
  ...PRESETS.map((p) => p.config.colors),
  ['#FF5F6D', '#FFC371', '#4A00E0'],
  ['#00C9FF', '#92FE9D', '#0B3D91'],
  ['#F83600', '#F9D423', '#2D0B59'],
  ['#43E97B', '#38F9D7', '#0F2027'],
  ['#FA709A', '#FEE140', '#2A2D7C'],
  ['#30CFD0', '#330867', '#F5576C'],
  ['#FF0080', '#7928CA', '#00DFD8'],
  ['#0061FF', '#60EFFF', '#FF6B9A'],
];

const TINTS = ['#0A0C16', '#FFFFFF', '#0A0C16', '#FFFFFF', '#101828', '#F5F7FF'];

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const between = (lo: number, hi: number, step = 1) => Math.round((lo + Math.random() * (hi - lo)) / step) * step;

export function randomConfig(prev: GlassConfig): GlassConfig {
  const tint = pick(TINTS);
  const darkTint = tint.startsWith('#0') || tint.startsWith('#1');
  const next: GlassConfig = {
    ...prev,
    blur: between(12, 36),
    opacity: darkTint ? between(24, 48) : between(10, 24),
    saturation: between(140, 200, 5),
    border: between(10, 36),
    radius: between(12, 32),
    tint,
    sheen: between(35, 80),
    grain: between(0, 16),
    shadow: between(40, 80),
    colors: [...pick(PALETTES)].sort(() => Math.random() - 0.5) as GlassConfig['colors'],
    stage: 'dark',
  };
  next.ink = bestInk(next);
  return next;
}
