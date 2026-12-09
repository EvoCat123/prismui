import type { ReactNode } from 'react';

export function IconButton({ label, onClick, children, className = '' }: { label: string; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`press grid size-11 place-items-center rounded-full opacity-80 transition-[opacity,background-color] hover:bg-white/8 hover:opacity-100 ${className}`}
    >
      {children}
    </button>
  );
}
