export function Logo() {
  return (
    <div className="flex items-center gap-2 pl-1">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
        <defs>
          <linearGradient id="logo-fan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FF2E88" />
            <stop offset=".5" stopColor="#00E0FF" />
            <stop offset="1" stopColor="#5B3CFF" />
          </linearGradient>
        </defs>
        <path d="M14.6 11.6 L23 8 V16.4 Z" fill="url(#logo-fan)" opacity=".9" />
        <path d="M1 14 L8.6 12.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M12 4 L18 16.5 H6 Z" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <span className="font-display text-[16px] font-semibold tracking-[-0.02em]">
        Prism<span className="opacity-50">UI</span>
      </span>
    </div>
  );
}
