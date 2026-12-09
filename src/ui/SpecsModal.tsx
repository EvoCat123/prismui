import { X } from 'lucide-react';
import { useEffect } from 'react';

const STACK = [
  ['Framework', 'React 19 + TypeScript'],
  ['Build', 'Vite, static output'],
  ['Styling', 'Tailwind CSS v4'],
  ['3D', 'three.js — physical glass with dispersion'],
  ['Backend', 'None — 100% client-side'],
  ['Hosting', 'GitHub Pages via Actions'],
];

const NOTES = [
  'One animation loop drives the 3D prism and the card tilt through refs and CSS variables — React never re-renders at 60fps.',
  'The mesh gradient and light fan are custom shaders in your three palette colours; the prism refracts them for real.',
  'Exported code is generated from the same tokens that style the preview, so what you copy is what you see.',
  'WCAG contrast is estimated from the glass tint blended over the average backdrop colour.',
  'Share links carry the whole design in the URL. Saved recipes live in localStorage. Nothing leaves your device.',
];

const CONTROLS = [
  ['Drag the stage', 'Tilt the specimen'],
  ['Compass button', 'Tilt with phone motion'],
  ['Shuffle', 'Random curated palette'],
  ['Bookmark', 'Save a recipe'],
  ['Link', 'Copy a share link'],
];

export function SpecsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="specs-title">
      <button aria-label="Close" className="modal-scrim absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="modal-sheet relative max-h-[86dvh] w-full max-w-[520px] overflow-y-auto rounded-t-3xl border border-line bg-deck p-6 pb-[max(env(safe-area-inset-bottom),24px)] sm:rounded-3xl">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <div className="font-mono text-[11px] tracking-[0.18em] text-faint">BUILD SPECS · v1.0</div>
            <h2 id="specs-title" className="mt-1 font-display text-[24px] font-semibold tracking-[-0.02em] text-fg">
              PrismUI
            </h2>
            <p className="mt-1 text-[14px] leading-relaxed text-muted">A tactile studio for designing glassmorphism, light and mesh backdrops — then exporting production-ready CSS.</p>
          </div>
          <button onClick={onClose} aria-label="Close specs" className="press -mr-2 -mt-1 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:text-fg">
            <X className="size-5" />
          </button>
        </div>

        <h3 className="mb-2 text-[12px] font-medium text-faint">Stack</h3>
        <dl className="divide-y divide-line rounded-xl border border-line">
          {STACK.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 px-3.5 py-2.5 text-[13px]">
              <dt className="text-muted">{k}</dt>
              <dd className="text-right text-fg">{v}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mb-2 mt-5 text-[12px] font-medium text-faint">Architecture</h3>
        <ul className="space-y-2 text-[13px] leading-relaxed text-muted">
          {NOTES.map((n) => (
            <li key={n} className="flex gap-2.5">
              <span className="mt-[9px] size-1 shrink-0 rounded-full bg-faint" />
              {n}
            </li>
          ))}
        </ul>

        <h3 className="mb-2 mt-5 text-[12px] font-medium text-faint">Controls</h3>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[13px]">
          {CONTROLS.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="font-mono text-[12px] text-fg">{k}</dt>
              <dd className="text-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
