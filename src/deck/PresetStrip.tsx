import { Shuffle, X } from 'lucide-react';
import { sameConfig, type GlassConfig } from '../lib/config';
import type { Recipe } from '../lib/persist';
import { PRESETS } from '../lib/presets';

function Dot({ colors }: { colors: readonly string[] }) {
  return (
    <span
      aria-hidden
      className="size-4 shrink-0 rounded-full ring-1 ring-white/20"
      style={{ background: `conic-gradient(from 200deg, ${colors[0]}, ${colors[1]}, ${colors[2]}, ${colors[0]})` }}
    />
  );
}

interface Props {
  config: GlassConfig;
  recipes: Recipe[];
  onApply: (c: GlassConfig) => void;
  onRandom: () => void;
  onDeleteRecipe: (id: string) => void;
}

const chip =
  'press flex h-10 shrink-0 snap-start items-center gap-2 rounded-xl border px-3 text-[13px] font-medium whitespace-nowrap transition-colors';

export function PresetStrip({ config, recipes, onApply, onRandom, onDeleteRecipe }: Props) {
  const tone = (active: boolean) => (active ? 'border-line-strong bg-white/[0.07] text-fg' : 'border-line text-muted hover:text-fg');

  return (
    <div className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1" role="list" aria-label="Presets">
      <button type="button" onClick={onRandom} className={`${chip} border-line bg-white/[0.03] text-fg`} aria-label="Randomize from curated palettes">
        <Shuffle className="size-4" />
        Shuffle
      </button>
      <span className="my-2 w-px shrink-0 bg-line" aria-hidden />
      {PRESETS.map((p) => (
        <button key={p.name} type="button" role="listitem" onClick={() => onApply(p.config)} className={`${chip} ${tone(sameConfig(p.config, config))}`}>
          <Dot colors={p.config.colors} />
          {p.name}
        </button>
      ))}
      {recipes.length > 0 && <span className="my-2 w-px shrink-0 bg-line" aria-hidden />}
      {recipes.map((r) => (
        <div key={r.id} role="listitem" className={`${chip} pr-1 ${tone(sameConfig(r.config, config))}`}>
          <button type="button" onClick={() => onApply(r.config)} className="flex items-center gap-2">
            <Dot colors={r.config.colors} />
            {r.name}
          </button>
          <button type="button" aria-label={`Delete ${r.name}`} onClick={() => onDeleteRecipe(r.id)} className="grid size-8 place-items-center rounded-lg text-faint hover:text-fg">
            <X className="size-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
