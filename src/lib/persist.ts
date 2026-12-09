import { sanitize, type GlassConfig } from './config';

const CURRENT_KEY = 'prismui.current';
const RECIPES_KEY = 'prismui.recipes';

export interface Recipe {
  id: string;
  name: string;
  config: GlassConfig;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the studio still works, it just won't remember */
  }
}

// --- Share links: the whole config lives in the URL hash ------------------

const toBase64Url = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));

export function shareUrl(c: GlassConfig): string {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}#s=${toBase64Url(JSON.stringify(c))}`;
}

function configFromHash(): GlassConfig | null {
  const m = window.location.hash.match(/^#s=([\w-]+)/);
  if (!m) return null;
  try {
    return sanitize(JSON.parse(fromBase64Url(m[1])));
  } catch {
    return null;
  }
}

/** Startup order: share link → last session → null (use the default preset). */
export function loadInitial(): { config: GlassConfig | null; fromLink: boolean } {
  const linked = configFromHash();
  if (linked) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
    return { config: linked, fromLink: true };
  }
  const saved = read<unknown>(CURRENT_KEY, null);
  return { config: saved ? sanitize(saved) : null, fromLink: false };
}

export const saveCurrent = (c: GlassConfig) => write(CURRENT_KEY, c);

// --- Saved recipes ---------------------------------------------------------

export function loadRecipes(): Recipe[] {
  const list = read<unknown>(RECIPES_KEY, []);
  if (!Array.isArray(list)) return [];
  return list
    .filter((r): r is Recipe => !!r && typeof r === 'object' && typeof (r as Recipe).id === 'string')
    .map((r) => ({ id: r.id, name: String(r.name).slice(0, 24), config: sanitize(r.config) }));
}

export const saveRecipes = (list: Recipe[]) => write(RECIPES_KEY, list);

// --- Clipboard with a fallback for older / non-secure contexts -------------

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
