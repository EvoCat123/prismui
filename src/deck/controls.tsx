import { useId, type CSSProperties } from 'react';
import type { Range } from '../lib/config';

export function Slider({ range, value, onChange }: { range: Range; value: number; onChange: (v: number) => void }) {
  const id = useId();
  const p = ((value - range.min) / (range.max - range.min)) * 100;
  return (
    <div className="py-2">
      <div className="mb-1 flex items-baseline justify-between">
        <label htmlFor={id} className="text-[13px] text-muted">
          {range.label}
        </label>
        <output htmlFor={id} className="font-mono text-[13px] tabular-nums text-fg">
          {value}
          <span className="text-faint">{range.unit}</span>
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="range"
        min={range.min}
        max={range.max}
        step={range.step}
        value={value}
        style={{ '--p': `${p}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = 'md',
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  size?: 'sm' | 'md';
}) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div role="tablist" aria-label={label} className={`segmented relative grid rounded-[10px] border border-line bg-white/[0.025] p-[3px] ${size === 'sm' ? 'h-9' : 'h-10'}`} style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      <span
        aria-hidden
        className="segmented-thumb absolute inset-y-[3px] left-[3px] rounded-[7px]"
        style={{ width: `calc((100% - 6px) / ${options.length})`, transform: `translateX(${i * 100}%)` }}
      />
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          type="button"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={`relative z-[1] rounded-[7px] text-[13px] font-medium transition-colors ${o.value === value ? 'text-fg' : 'text-faint hover:text-muted'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Swatch({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="press group flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-white/[0.025] p-2 pr-3 transition-colors hover:border-line-strong">
      <span className="relative size-8 shrink-0 overflow-hidden rounded-lg ring-1 ring-white/15" style={{ background: value }}>
        <input type="color" value={value.toLowerCase()} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 size-full cursor-pointer opacity-0" aria-label={label} />
      </span>
      <span className="min-w-0">
        <span className="block text-[11px] leading-tight text-faint">{label}</span>
        <span className="block font-mono text-[12px] uppercase tabular-nums text-fg">{value}</span>
      </span>
    </label>
  );
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <div className="mb-2 mt-4 text-[12px] font-medium text-faint">{children}</div>;
}
