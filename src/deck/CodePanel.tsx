import { Check, Copy, Link2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { generate, type CodeFormat } from '../lib/codegen';
import type { GlassConfig } from '../lib/config';
import { copyText } from '../lib/persist';
import { Segmented } from './controls';

const FORMATS: { value: CodeFormat; label: string }[] = [
  { value: 'css', label: 'CSS' },
  { value: 'tailwind', label: 'Tailwind' },
  { value: 'vars', label: 'Variables' },
];

// One pass tokenizer: good enough for the CSS / HTML we generate ourselves.
const TOKEN =
  /(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|("[^"]*")|(#[0-9A-Fa-f]{3,8}\b)|(--[\w-]+)|(\.[a-zA-Z][\w-]*|:root|::?(?:before|after))|([a-z-]+)(?=:\s)|(-?\d*\.?\d+(?:px|%|deg)?)|([a-z-]+)(?=\()|(<\/?\w+|\/?>)/g;
const CLASSES = ['tk-comment', 'tk-string', 'tk-color', 'tk-var', 'tk-selector', 'tk-prop', 'tk-number', 'tk-fn', 'tk-tag'];

function highlight(code: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of code.matchAll(TOKEN)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(code.slice(last, idx));
    const group = m.slice(1).findIndex((g) => g !== undefined);
    out.push(
      <span key={key++} className={CLASSES[group]}>
        {m[0]}
      </span>,
    );
    last = idx + m[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function CodePanel({ config, onShare, toast }: { config: GlassConfig; onShare: () => void; toast: (m: string) => void }) {
  const [format, setFormat] = useState<CodeFormat>('css');
  const [copied, setCopied] = useState(false);
  const code = useMemo(() => generate(config, format), [config, format]);
  const lines = useMemo(() => code.split('\n'), [code]);

  const copy = async () => {
    const ok = await copyText(code);
    if (!ok) return toast('Copy failed — long-press the code to select it');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="space-y-3">
      <Segmented label="Code format" options={FORMATS} value={format} onChange={setFormat} />
      <div className="code-block relative overflow-hidden rounded-xl border border-line">
        <pre className="max-h-[300px] overflow-auto py-3 font-mono text-[11.5px] leading-[1.7]">
          <code className="grid" style={{ gridTemplateColumns: 'auto 1fr' }}>
            {lines.map((line, i) => (
              <span key={i} className="contents">
                <span className="select-none pl-3 pr-3 text-right tabular-nums text-faint/60">{i + 1}</span>
                <span className="whitespace-pre pr-4">{highlight(line) }{'\n'}</span>
              </span>
            ))}
          </code>
        </pre>
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <button type="button" onClick={copy} className={`press btn-primary flex h-11 items-center justify-center gap-2 rounded-xl text-[14px] font-semibold ${copied ? 'is-done' : ''}`}>
          <span className="relative grid size-4 place-items-center">
            <Copy className={`absolute size-4 transition-all duration-200 ${copied ? 'scale-50 opacity-0' : ''}`} />
            <Check className={`absolute size-4 transition-all duration-300 ${copied ? '' : 'scale-50 opacity-0'}`} strokeWidth={3} />
          </span>
          {copied ? 'Copied' : 'Copy code'}
        </button>
        <button type="button" onClick={onShare} className="press flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-[14px] font-medium text-fg hover:border-line-strong">
          <Link2 className="size-4" />
          Share
        </button>
      </div>
    </div>
  );
}
