import { contrast, hexToRgb, isHex, mix, type RGB } from './color';

export type SpecimenId = 'card' | 'music' | 'login' | 'pill';
export type StageMode = 'dark' | 'light';

export interface GlassConfig {
  // Glass
  blur: number;
  opacity: number;
  saturation: number;
  border: number;
  radius: number;
  tint: string;
  ink: string;
  // Light & 3D
  tilt: number;
  sheen: number;
  grain: number;
  shadow: number;
  // Mesh
  colors: [string, string, string];
  speed: number;
  stage: StageMode;
}

export type NumericKey = {
  [K in keyof GlassConfig]: GlassConfig[K] extends number ? K : never;
}[keyof GlassConfig];

export interface Range {
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
}

export const RANGES: Record<NumericKey, Range> = {
  blur: { label: 'Blur', min: 0, max: 48, step: 1, unit: 'px' },
  opacity: { label: 'Surface opacity', min: 0, max: 80, step: 1, unit: '%' },
  saturation: { label: 'Saturation', min: 100, max: 250, step: 5, unit: '%' },
  border: { label: 'Border opacity', min: 0, max: 60, step: 1, unit: '%' },
  radius: { label: 'Corner radius', min: 0, max: 40, step: 1, unit: 'px' },
  tilt: { label: 'Tilt depth', min: 0, max: 30, step: 1, unit: '°' },
  sheen: { label: 'Specular sheen', min: 0, max: 100, step: 1, unit: '%' },
  grain: { label: 'Film grain', min: 0, max: 40, step: 1, unit: '%' },
  shadow: { label: 'Shadow depth', min: 0, max: 100, step: 1, unit: '%' },
  speed: { label: 'Flow speed', min: 0, max: 100, step: 1, unit: '%' },
};

export const STAGE_BG: Record<StageMode, string> = { dark: '#06080F', light: '#E6E9F1' };

export const DEFAULT_CONFIG: GlassConfig = {
  blur: 20,
  opacity: 34,
  saturation: 170,
  border: 16,
  radius: 18,
  tint: '#0A0C16',
  ink: '#EEF1F8',
  tilt: 14,
  sheen: 55,
  grain: 8,
  shadow: 60,
  colors: ['#5B3CFF', '#00E0FF', '#FF2E88'],
  speed: 40,
  stage: 'dark',
};

const clamp = (v: number, r: Range) => Math.min(r.max, Math.max(r.min, Math.round(v / r.step) * r.step));

/** Accepts anything (share links, localStorage) and always returns a valid config. */
export function sanitize(input: unknown): GlassConfig {
  const src = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const out: GlassConfig = { ...DEFAULT_CONFIG, colors: [...DEFAULT_CONFIG.colors] };
  (Object.keys(RANGES) as NumericKey[]).forEach((k) => {
    const v = src[k];
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = clamp(v, RANGES[k]);
  });
  if (isHex(src.tint)) out.tint = src.tint.toUpperCase();
  if (isHex(src.ink)) out.ink = src.ink.toUpperCase();
  if (Array.isArray(src.colors) && src.colors.length === 3 && src.colors.every(isHex)) {
    out.colors = (src.colors as string[]).map((c) => c.toUpperCase()) as GlassConfig['colors'];
  }
  if (src.stage === 'dark' || src.stage === 'light') out.stage = src.stage;
  return out;
}

export const sameConfig = (a: GlassConfig, b: GlassConfig) => JSON.stringify(a) === JSON.stringify(b);

/** Rough estimate of the colour the glass surface ends up as over the blurred mesh. */
export function surfaceRgb(c: GlassConfig): RGB {
  const avg = c.colors.map(hexToRgb).reduce<RGB>((acc, v) => [acc[0] + v[0] / 3, acc[1] + v[1] / 3, acc[2] + v[2] / 3], [0, 0, 0]);
  const backdrop = mix(hexToRgb(STAGE_BG[c.stage]), avg, c.stage === 'dark' ? 0.5 : 0.4);
  return mix(backdrop, hexToRgb(c.tint), c.opacity / 100);
}

export type Grade = 'AAA' | 'AA' | 'AA Large' | 'Fail';

export function contrastInfo(c: GlassConfig): { ratio: number; grade: Grade } {
  const ratio = contrast(hexToRgb(c.ink), surfaceRgb(c));
  const grade: Grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Fail';
  return { ratio, grade };
}

/** Pick white-ish or near-black text, whichever reads better on this surface. */
export function bestInk(c: GlassConfig): string {
  const s = surfaceRgb(c);
  return contrast(hexToRgb('#F4F6FB'), s) >= contrast(hexToRgb('#0B0E16'), s) ? '#F4F6FB' : '#0B0E16';
}
