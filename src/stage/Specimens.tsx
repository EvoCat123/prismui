import { Heart, Lock, Mail, Pause, Rocket, SkipBack, SkipForward } from 'lucide-react';
import type { CSSProperties } from 'react';
import { isLight } from '../lib/color';
import type { GlassConfig, SpecimenId } from '../lib/config';

export const SPECIMENS: { id: SpecimenId; label: string; w: number; h: number }[] = [
  { id: 'card', label: 'Card', w: 304, h: 190 },
  { id: 'music', label: 'Player', w: 296, h: 176 },
  { id: 'login', label: 'Login', w: 288, h: 272 },
  { id: 'pill', label: 'Pill', w: 286, h: 60 },
];

/** Shared glass surface: every visual property comes from CSS variables set by the Stage. */
function Glass({ className = '', style, children }: { className?: string; style?: CSSProperties; children: React.ReactNode }) {
  return (
    <div className={`glass-surface ${className}`} style={style}>
      <span className="glass-rim" aria-hidden />
      <div className="relative z-[2] h-full">{children}</div>
    </div>
  );
}

function Chip() {
  return (
    <svg width="36" height="27" viewBox="0 0 36 27" fill="none" aria-hidden>
      <rect x=".75" y=".75" width="34.5" height="25.5" rx="5.25" stroke="currentColor" strokeOpacity=".55" strokeWidth="1.5" />
      <path d="M12 1v25M24 1v25M1 9h11M24 9h11M1 18h11M24 18h11" stroke="currentColor" strokeOpacity=".4" strokeWidth="1.2" />
    </svg>
  );
}

function CreditCard() {
  return (
    <Glass style={{ width: 304, height: 190 }}>
      <div className="flex h-full flex-col justify-between p-5">
        <div className="flex items-start justify-between">
          <Chip />
          <span className="font-display text-[13px] font-semibold tracking-[0.28em]">PRISM</span>
        </div>
        <div className="font-mono text-[17px] tracking-[0.14em] tabular-nums">4921 •••• •••• 2048</div>
        <div className="flex items-end justify-between text-[10px] uppercase tracking-[0.16em]">
          <div>
            <div className="opacity-55">Card holder</div>
            <div className="mt-0.5 text-[11px] font-medium">Ada Lovelace</div>
          </div>
          <div className="text-right">
            <div className="opacity-55">Expires</div>
            <div className="mt-0.5 font-mono text-[11px] tabular-nums">09/29</div>
          </div>
        </div>
      </div>
    </Glass>
  );
}

function MusicPlayer({ colors }: { colors: GlassConfig['colors'] }) {
  return (
    <Glass style={{ width: 296, height: 176 }}>
      <div className="flex h-full flex-col justify-between p-4">
        <div className="flex items-center gap-3.5">
          <div
            className="size-14 shrink-0 rounded-[calc(var(--g-radius)*0.55)] shadow-lg"
            style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]} 55%, ${colors[2]})` }}
          />
          <div className="min-w-0 flex-1">
            <div className="truncate font-display text-[15px] font-semibold">Afterglow</div>
            <div className="truncate text-[12px] opacity-60">Neon Tides · Refraction</div>
          </div>
          <Heart className="size-[18px] opacity-70" fill="currentColor" strokeWidth={0} />
        </div>
        <div>
          <div className="h-[3px] overflow-hidden rounded-full bg-current/15">
            <div className="h-full w-[38%] rounded-full bg-current" />
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[10px] tabular-nums opacity-55">
            <span>1:24</span>
            <span>-2:28</span>
          </div>
        </div>
        <div className="flex items-center justify-center gap-9">
          <SkipBack className="size-5" fill="currentColor" />
          <span className="grid size-10 place-items-center rounded-full bg-current">
            <Pause className="size-[18px] text-[var(--g-ink-inverse)]" fill="currentColor" strokeWidth={0} />
          </span>
          <SkipForward className="size-5" fill="currentColor" />
        </div>
      </div>
    </Glass>
  );
}

function LoginCard({ ink }: { ink: string }) {
  const field = 'flex h-10 items-center gap-2.5 rounded-[calc(var(--g-radius)*0.5)] border border-current/15 bg-current/[0.06] px-3 text-[13px]';
  return (
    <Glass style={{ width: 288, height: 272 }}>
      <div className="flex h-full flex-col p-5">
        <div className="font-display text-[20px] font-semibold tracking-[-0.01em]">Welcome back</div>
        <div className="mt-1 text-[12.5px] opacity-60">Sign in to your design studio</div>
        <div className="mt-5 space-y-2.5">
          <div className={field}>
            <Mail className="size-4 opacity-55" />
            <span>ada@prism.dev</span>
          </div>
          <div className={field}>
            <Lock className="size-4 opacity-55" />
            <span className="tracking-[0.3em]">••••••••</span>
          </div>
        </div>
        <div
          className="mt-auto grid h-10 place-items-center rounded-[calc(var(--g-radius)*0.5)] text-[13px] font-semibold"
          style={{ background: ink, color: isLight(ink) ? '#0B0E16' : '#FFFFFF' }}
        >
          Sign in
        </div>
      </div>
    </Glass>
  );
}

function ActionPill() {
  return (
    <Glass className="glass-pill" style={{ width: 286, height: 60 }}>
      <div className="flex h-full items-center gap-3 pl-2.5 pr-5">
        <span className="grid size-10 place-items-center rounded-full bg-current">
          <Rocket className="size-[18px] text-[var(--g-ink-inverse)]" />
        </span>
        <span className="flex-1 text-[14px] font-medium">Deploy to production</span>
        <kbd className="rounded-md border border-current/20 px-1.5 py-0.5 font-mono text-[11px] opacity-70">⌘ D</kbd>
      </div>
    </Glass>
  );
}

export function Specimen({ id, config }: { id: SpecimenId; config: GlassConfig }) {
  switch (id) {
    case 'music':
      return <MusicPlayer colors={config.colors} />;
    case 'login':
      return <LoginCard ink={config.ink} />;
    case 'pill':
      return <ActionPill />;
    default:
      return <CreditCard />;
  }
}
