import { rgba, rgbaTight } from './color';
import type { GlassConfig } from './config';

export type CodeFormat = 'css' | 'tailwind' | 'vars';

/** Tiny tiling fractal-noise SVG, used for the film grain on screen and in exported code. */
export const NOISE_URL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E";

const r2 = (n: number) => String(+n.toFixed(2));

export interface GlassTokens {
  background: string;
  blur: string;
  saturate: string;
  border: string;
  radius: string;
  shadow: string;
  ink: string;
  sheen: number; // 0–1
  grain: number; // 0–1
}

export function tokens(c: GlassConfig): GlassTokens {
  const d = c.shadow / 100;
  const y = Math.round(6 + 34 * d);
  const blur = Math.round(14 + 66 * d);
  const spread = -Math.round(6 + 10 * d);
  const alpha = 0.18 + 0.5 * d;
  const rim = (c.border / 100) * 0.9;
  return {
    background: rgba(c.tint, c.opacity / 100),
    blur: `${c.blur}px`,
    saturate: `${c.saturation}%`,
    border: rgba('#FFFFFF', c.border / 100),
    radius: `${c.radius}px`,
    shadow: `0 ${y}px ${blur}px ${spread}px rgba(0, 0, 0, ${r2(alpha)}), inset 0 1px 0 rgba(255, 255, 255, ${r2(rim)})`,
    ink: c.ink,
    sheen: c.sheen / 100,
    grain: c.grain / 100,
  };
}

function extras(t: GlassTokens, indent = ''): string[] {
  const out: string[] = [];
  if (t.sheen > 0) {
    out.push(
      '',
      `${indent}/* Specular sheen */`,
      `${indent}.glass::before {`,
      `${indent}  content: "";`,
      `${indent}  position: absolute;`,
      `${indent}  inset: 0;`,
      `${indent}  border-radius: inherit;`,
      `${indent}  background: linear-gradient(115deg, transparent 30%, rgba(255, 255, 255, ${r2(t.sheen * 0.32)}) 48%, transparent 64%);`,
      `${indent}  pointer-events: none;`,
      `${indent}}`,
    );
  }
  if (t.grain > 0) {
    out.push(
      '',
      `${indent}/* Film grain */`,
      `${indent}.glass::after {`,
      `${indent}  content: "";`,
      `${indent}  position: absolute;`,
      `${indent}  inset: 0;`,
      `${indent}  border-radius: inherit;`,
      `${indent}  background-image: url("${NOISE_URL}");`,
      `${indent}  opacity: ${r2(t.grain)};`,
      `${indent}  mix-blend-mode: overlay;`,
      `${indent}  pointer-events: none;`,
      `${indent}}`,
    );
  }
  return out;
}

export function generate(c: GlassConfig, format: CodeFormat): string {
  const t = tokens(c);
  const filter = `blur(${t.blur}) saturate(${t.saturate})`;

  if (format === 'css') {
    return [
      '.glass {',
      '  position: relative;',
      '  isolation: isolate;',
      '  overflow: hidden;',
      `  color: ${t.ink};`,
      `  background: ${t.background};`,
      `  -webkit-backdrop-filter: ${filter};`,
      `  backdrop-filter: ${filter};`,
      `  border: 1px solid ${t.border};`,
      `  border-radius: ${t.radius};`,
      `  box-shadow: ${t.shadow};`,
      '}',
      ...extras(t),
    ].join('\n');
  }

  if (format === 'vars') {
    return [
      ':root {',
      `  --glass-bg: ${t.background};`,
      `  --glass-blur: ${t.blur};`,
      `  --glass-saturate: ${t.saturate};`,
      `  --glass-border: ${t.border};`,
      `  --glass-radius: ${t.radius};`,
      `  --glass-shadow: ${t.shadow};`,
      `  --glass-ink: ${t.ink};`,
      '}',
      '',
      '.glass {',
      '  position: relative;',
      '  isolation: isolate;',
      '  overflow: hidden;',
      '  color: var(--glass-ink);',
      '  background: var(--glass-bg);',
      '  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));',
      '  backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));',
      '  border: 1px solid var(--glass-border);',
      '  border-radius: var(--glass-radius);',
      '  box-shadow: var(--glass-shadow);',
      '}',
      ...extras(t),
    ].join('\n');
  }

  // Tailwind (v3.3+ / v4 arbitrary values)
  const d = c.shadow / 100;
  const shadow = `0_${Math.round(6 + 34 * d)}px_${Math.round(14 + 66 * d)}px_-${Math.round(6 + 10 * d)}px_rgba(0,0,0,${r2(0.18 + 0.5 * d)}),inset_0_1px_0_rgba(255,255,255,${r2((c.border / 100) * 0.9)})`;
  const classes = [
    'relative isolate overflow-hidden',
    `text-[${c.ink}]`,
    `bg-[${rgbaTight(c.tint, c.opacity / 100)}]`,
    `backdrop-blur-[${c.blur}px] backdrop-saturate-[${c.saturation}%]`,
    `border border-white/[${r2(c.border / 100)}]`,
    `rounded-[${c.radius}px]`,
    `shadow-[${shadow}]`,
  ];
  return [
    '<div class="' + classes[0],
    ...classes.slice(1).map((cl) => '            ' + cl),
    '           ">',
    '  ...',
    '</div>',
    '',
    '<!-- Sheen + grain: copy the ::before / ::after',
    '     rules from the CSS tab into your stylesheet -->',
  ].join('\n');
}
