export default function Logo({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id="fc-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a9c8ff" />
          <stop offset="1" stopColor="#5eead4" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="rgba(255,255,255,0.08)" />
      <rect x="12" y="19" width="40" height="26" rx="6" fill="none" stroke="url(#fc-logo)" strokeWidth="3.5" transform="rotate(-8 32 32)" />
      <circle cx="24" cy="30" r="3.5" fill="url(#fc-logo)" transform="rotate(-8 32 32)" />
    </svg>
  );
}
