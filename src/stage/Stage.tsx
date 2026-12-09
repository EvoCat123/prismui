import { Bookmark, Compass, Info, Link2 } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { isLight } from '../lib/color';
import { contrastInfo, STAGE_BG, type GlassConfig, type SpecimenId } from '../lib/config';
import { NOISE_URL, tokens } from '../lib/codegen';
import { PrismScene } from './PrismScene';
import { Specimen, SPECIMENS } from './Specimens';
import { Logo } from '../ui/Logo';
import { IconButton } from '../ui/IconButton';

interface Props {
  config: GlassConfig;
  specimen: SpecimenId;
  onSpecimen: (id: SpecimenId) => void;
  onSave: () => void;
  onShare: () => void;
  onInfo: () => void;
  toast: (msg: string) => void;
}

type OrientationCtor = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const hasGyro = () => typeof window !== 'undefined' && 'DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches;

export function Stage({ config, specimen, onSpecimen, onSave, onShare, onInfo, toast }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<PrismScene | null>(null);
  const input = useRef({ tx: 0, ty: 0, x: 0, y: 0, last: -1e9, dragging: false, gyro: false });
  const [webgl, setWebgl] = useState(true);
  const [gyro, setGyro] = useState(false);
  const [size, setSize] = useState({ w: 390, h: 400 });

  // --- 3D scene + the single animation loop --------------------------------
  useEffect(() => {
    const canvas = canvasRef.current!;
    const stage = stageRef.current!;
    const reduced = reducedMotion();
    let scene: PrismScene | null = null;
    try {
      scene = new PrismScene(canvas, reduced);
      sceneRef.current = scene;
    } catch {
      setWebgl(false);
    }

    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      scene?.resize(width, height);
      setSize({ w: width, h: height });
    });
    ro.observe(stage);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = input.current;
      if (!s.dragging && !s.gyro && now - s.last > 2200) {
        // Idle: a slow figure-eight so the stage is always alive.
        const k = reduced ? 0 : 1;
        s.tx = Math.sin(now * 0.00055) * 0.42 * k;
        s.ty = Math.sin(now * 0.0011) * 0.22 * k;
      }
      const ease = 1 - Math.exp(-dt * (s.dragging || s.gyro ? 14 : 4));
      s.x += (s.tx - s.x) * ease;
      s.y += (s.ty - s.y) * ease;
      const el = tiltRef.current;
      if (el) {
        el.style.setProperty('--tx', s.x.toFixed(4));
        el.style.setProperty('--ty', s.y.toFixed(4));
      }
      scene?.frame(dt, s.x, s.y);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setPalette(config.colors, config.stage === 'light', STAGE_BG[config.stage]);
  }, [config.colors, config.stage]);

  useEffect(() => sceneRef.current?.setFlow(config.speed), [config.speed]);

  // --- Gyroscope -----------------------------------------------------------
  useEffect(() => {
    input.current.gyro = gyro;
    if (!gyro) return;
    let seen = false;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      seen = true;
      const s = input.current;
      s.tx = Math.max(-1, Math.min(1, e.gamma / 30));
      s.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      s.last = performance.now();
    };
    window.addEventListener('deviceorientation', onOrient);
    const check = window.setTimeout(() => {
      if (!seen) {
        setGyro(false);
        toast('No motion sensor found — drag to tilt instead');
      }
    }, 1500);
    return () => {
      window.removeEventListener('deviceorientation', onOrient);
      window.clearTimeout(check);
    };
  }, [gyro, toast]);

  const toggleGyro = async () => {
    if (gyro) return setGyro(false);
    const Ctor = window.DeviceOrientationEvent as OrientationCtor | undefined;
    try {
      if (Ctor?.requestPermission) {
        const res = await Ctor.requestPermission();
        if (res !== 'granted') return toast('Motion access was declined');
      }
      setGyro(true);
      toast('Tilt your phone');
    } catch {
      toast('Motion sensor unavailable');
    }
  };

  // --- Pointer tilt ---------------------------------------------------------
  const pointerTo = (e: React.PointerEvent) => {
    const r = stageRef.current!.getBoundingClientRect();
    const s = input.current;
    s.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    s.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    s.last = performance.now();
  };

  // --- Specimen sizing -------------------------------------------------------
  const spec = SPECIMENS.find((s) => s.id === specimen)!;
  const compact = size.w < 700;
  const room = { w: size.w - 40, h: size.h - (compact ? 196 : 220) };
  const fit = Math.min(compact ? 1 : 1.3, room.w / spec.w, room.h / spec.h);

  const t = useMemo(() => tokens(config), [config]);
  const contrast = useMemo(() => contrastInfo(config), [config]);
  const light = config.stage === 'light';

  const glassVars = {
    '--g-bg': t.background,
    '--g-blur': t.blur,
    '--g-sat': t.saturate,
    '--g-border': t.border,
    '--g-radius': t.radius,
    '--g-shadow': t.shadow,
    '--g-ink': t.ink,
    '--g-ink-inverse': isLight(t.ink) ? '#0B0E16' : '#FFFFFF',
    '--g-sheen': t.sheen,
    '--g-grain': t.grain,
    '--g-tilt': config.tilt,
    '--noise': `url("${NOISE_URL}")`,
  } as CSSProperties;

  useLayoutEffect(() => {
    stageRef.current?.style.setProperty('--fit', fit.toFixed(3));
  }, [fit]);

  const gradeTone =
    contrast.grade === 'AAA' || contrast.grade === 'AA'
      ? 'text-ok border-ok/35 bg-ok/10'
      : contrast.grade === 'AA Large'
        ? 'text-warn border-warn/35 bg-warn/10'
        : 'text-bad border-bad/40 bg-bad/10';

  return (
    <section
      ref={stageRef}
      className={`stage relative h-full w-full touch-none select-none overflow-hidden ${light ? 'stage-light' : ''}`}
      style={{ background: STAGE_BG[config.stage] }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        input.current.dragging = true;
        stageRef.current?.setPointerCapture(e.pointerId);
        pointerTo(e);
      }}
      onPointerMove={(e) => {
        if (input.current.dragging || e.pointerType === 'mouse') pointerTo(e);
      }}
      onPointerUp={() => (input.current.dragging = false)}
      onPointerCancel={() => (input.current.dragging = false)}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') input.current.last = -1e9;
      }}
      aria-label="Live preview stage — drag to tilt"
    >
      <canvas ref={canvasRef} className="absolute inset-0 block size-full" aria-hidden />
      {!webgl && <div className="stage-fallback absolute inset-0" style={{ '--c1': config.colors[0], '--c2': config.colors[1], '--c3': config.colors[2] } as CSSProperties} />}
      <div className="stage-grain pointer-events-none absolute inset-0" style={{ backgroundImage: `url("${NOISE_URL}")` }} aria-hidden />

      {/* Header */}
      <header className="stage-chrome absolute inset-x-0 top-0 z-20 flex items-center justify-between px-3 pt-[max(env(safe-area-inset-top),8px)]">
        <Logo />
        <div className="flex items-center">
          <IconButton label="Save recipe" onClick={onSave}>
            <Bookmark className="size-[18px]" />
          </IconButton>
          <IconButton label="Copy share link" onClick={onShare}>
            <Link2 className="size-[18px]" />
          </IconButton>
          <IconButton label="Build specs" onClick={onInfo}>
            <Info className="size-[18px]" />
          </IconButton>
        </div>
      </header>

      {/* Contrast badge */}
      <div className="absolute left-4 top-[calc(max(env(safe-area-inset-top),8px)+46px)] z-20" aria-live="polite">
        <div className={`flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] font-semibold tabular-nums backdrop-blur-md ${gradeTone}`} title="WCAG text contrast of the specimen">
          <span>{contrast.grade}</span>
          <span className="opacity-80">{contrast.ratio.toFixed(1)}:1</span>
        </div>
      </div>

      {/* Specimen */}
      <div className="absolute inset-0 z-10 grid place-items-center" style={{ paddingTop: compact ? 104 : 120, paddingBottom: compact ? 60 : 80 }}>
        <div className="specimen-fit">
          <div ref={tiltRef} className="specimen-tilt" style={glassVars}>
            <div key={specimen} className="specimen-in">
              <Specimen id={specimen} config={config} />
            </div>
          </div>
        </div>
      </div>

      {/* Specimen switcher + gyro */}
      <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-center gap-2 px-3">
        <div className="stage-pills flex rounded-full border p-1 backdrop-blur-xl" role="tablist" aria-label="Preview component">
          {SPECIMENS.map((s) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={specimen === s.id}
              onClick={() => onSpecimen(s.id)}
              className="pill-tab relative h-8 rounded-full px-3.5 text-[12.5px] font-medium transition-colors"
            >
              {s.label}
            </button>
          ))}
        </div>
        {hasGyro() && (
          <button
            onClick={toggleGyro}
            aria-pressed={gyro}
            aria-label="Tilt with phone motion"
            className={`stage-pills grid size-10 place-items-center rounded-full border backdrop-blur-xl transition-colors ${gyro ? 'gyro-on' : ''}`}
          >
            <Compass className="size-[18px]" />
          </button>
        )}
      </div>
    </section>
  );
}
