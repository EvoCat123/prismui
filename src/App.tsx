import { useCallback, useEffect, useRef, useState } from 'react';
import { Deck } from './deck/Deck';
import { sanitize, type GlassConfig, type SpecimenId } from './lib/config';
import { copyText, loadInitial, loadRecipes, saveCurrent, saveRecipes, shareUrl, type Recipe } from './lib/persist';
import { PRESETS, randomConfig } from './lib/presets';
import { Stage } from './stage/Stage';
import { SpecsModal } from './ui/SpecsModal';

const initial = loadInitial();

export default function App() {
  const [config, setConfig] = useState<GlassConfig>(() => initial.config ?? PRESETS[0].config);
  const [specimen, setSpecimen] = useState<SpecimenId>('card');
  const [recipes, setRecipes] = useState<Recipe[]>(loadRecipes);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; id: number } | null>(null);
  const toastTimer = useRef(0);

  const toast = useCallback((text: string) => {
    setToastMsg({ text, id: Date.now() });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2000);
  }, []);

  useEffect(() => {
    if (initial.fromLink) toast('Loaded a shared design');
  }, [toast]);

  // Remember the current design (debounced so slider drags stay smooth).
  useEffect(() => {
    const t = window.setTimeout(() => saveCurrent(config), 250);
    return () => window.clearTimeout(t);
  }, [config]);

  const update = useCallback((patch: Partial<GlassConfig>) => setConfig((c) => sanitize({ ...c, ...patch })), []);
  const apply = useCallback((c: GlassConfig) => setConfig(sanitize(c)), []);
  const randomize = useCallback(() => setConfig((c) => randomConfig(c)), []);

  const share = useCallback(async () => {
    const ok = await copyText(shareUrl(config));
    toast(ok ? 'Share link copied' : 'Could not copy the link');
  }, [config, toast]);

  const save = useCallback(() => {
    setRecipes((list) => {
      const n = list.reduce((max, r) => Math.max(max, Number(r.name.match(/\d+$/)?.[0] ?? 0)), 0) + 1;
      const next = [...list, { id: `${Date.now().toString(36)}`, name: `Recipe ${n}`, config }];
      saveRecipes(next);
      return next;
    });
    toast('Saved to your recipes');
  }, [config, toast]);

  const deleteRecipe = useCallback((id: string) => {
    setRecipes((list) => {
      const next = list.filter((r) => r.id !== id);
      saveRecipes(next);
      return next;
    });
  }, []);

  return (
    <div className="app flex h-dvh flex-col overflow-hidden bg-deck text-fg lg:flex-row">
      <div className="stage-wrap relative h-[50dvh] min-h-[360px] shrink-0 lg:h-full lg:min-h-0 lg:flex-1">
        <Stage
          config={config}
          specimen={specimen}
          onSpecimen={setSpecimen}
          onSave={save}
          onShare={share}
          onInfo={() => setSpecsOpen(true)}
          toast={toast}
        />
        {toastMsg && (
          <div key={toastMsg.id} className="toast pointer-events-none absolute inset-x-0 top-[calc(max(env(safe-area-inset-top),8px)+52px)] z-30 flex justify-center" role="status">
            <span className="rounded-full border border-line-strong bg-black/60 px-3.5 py-1.5 text-[12.5px] font-medium text-fg backdrop-blur-xl">{toastMsg.text}</span>
          </div>
        )}
      </div>

      <main className="deck-wrap min-h-0 flex-1 overflow-y-auto border-line lg:w-[420px] lg:flex-none lg:border-l">
        <Deck config={config} update={update} apply={apply} randomize={randomize} recipes={recipes} deleteRecipe={deleteRecipe} onShare={share} toast={toast} />
      </main>

      <SpecsModal open={specsOpen} onClose={() => setSpecsOpen(false)} />
    </div>
  );
}
