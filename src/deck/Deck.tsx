import { useState } from 'react';
import { RANGES, type GlassConfig, type NumericKey } from '../lib/config';
import type { Recipe } from '../lib/persist';
import { CodePanel } from './CodePanel';
import { FieldLabel, Segmented, Slider, Swatch } from './controls';
import { PresetStrip } from './PresetStrip';

type Tab = 'glass' | 'light' | 'mesh' | 'code';

const TABS: { value: Tab; label: string }[] = [
  { value: 'glass', label: 'Glass' },
  { value: 'light', label: 'Light' },
  { value: 'mesh', label: 'Mesh' },
  { value: 'code', label: 'Code' },
];

interface Props {
  config: GlassConfig;
  update: (patch: Partial<GlassConfig>) => void;
  apply: (c: GlassConfig) => void;
  randomize: () => void;
  recipes: Recipe[];
  deleteRecipe: (id: string) => void;
  onShare: () => void;
  toast: (m: string) => void;
}

export function Deck({ config, update, apply, randomize, recipes, deleteRecipe, onShare, toast }: Props) {
  const [tab, setTab] = useState<Tab>('glass');
  const slider = (k: NumericKey) => <Slider key={k} range={RANGES[k]} value={config[k]} onChange={(v) => update({ [k]: v })} />;
  const setColor = (i: number, v: string) => {
    const colors = [...config.colors] as GlassConfig['colors'];
    colors[i] = v;
    update({ colors });
  };

  return (
    <div className="deck mx-auto flex w-full max-w-[560px] flex-col gap-4 px-4 pb-[max(env(safe-area-inset-bottom),20px)] pt-4">
      <PresetStrip config={config} recipes={recipes} onApply={apply} onRandom={randomize} onDeleteRecipe={deleteRecipe} />
      <div className="sticky top-0 z-10 -mx-4 bg-deck/85 px-4 py-1 backdrop-blur-xl">
        <Segmented label="Controls" options={TABS} value={tab} onChange={setTab} />
      </div>

      <div key={tab} className="panel-in">
        {tab === 'glass' && (
          <>
            {(['blur', 'opacity', 'saturation', 'border', 'radius'] as NumericKey[]).map(slider)}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Swatch label="Glass tint" value={config.tint} onChange={(tint) => update({ tint })} />
              <Swatch label="Text colour" value={config.ink} onChange={(ink) => update({ ink })} />
            </div>
          </>
        )}

        {tab === 'light' && (['tilt', 'sheen', 'grain', 'shadow'] as NumericKey[]).map(slider)}

        {tab === 'mesh' && (
          <>
            <FieldLabel>Palette — the prism splits light into these</FieldLabel>
            <div className="grid grid-cols-3 gap-2">
              {config.colors.map((c, i) => (
                <Swatch key={i} label={`Colour ${i + 1}`} value={c} onChange={(v) => setColor(i, v)} />
              ))}
            </div>
            <div className="mt-2">{slider('speed')}</div>
            <FieldLabel>Stage</FieldLabel>
            <Segmented
              size="sm"
              label="Stage brightness"
              options={[
                { value: 'dark', label: 'Dark' },
                { value: 'light', label: 'Light' },
              ]}
              value={config.stage}
              onChange={(stage) => update({ stage })}
            />
          </>
        )}

        {tab === 'code' && <CodePanel config={config} onShare={onShare} toast={toast} />}
      </div>
    </div>
  );
}
