export function Logo({ className }: { className?: string }) {
  return (
    <span className={className}>
      <span className="flex items-center gap-2 font-display text-[22px] font-normal tracking-[-0.015em] text-ink">
        <svg viewBox="0 0 32 32" className="size-6 text-accent" aria-hidden="true">
          <path d="M6 21a10 10 0 0 1 20 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity=".45" />
          <path d="M3 21h26" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="23.5" cy="17.5" r="2.6" fill="currentColor" />
        </svg>
        Daysaver
      </span>
    </span>
  );
}
