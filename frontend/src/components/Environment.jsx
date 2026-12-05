// The "room" behind the glass: soft coloured light that drifts slowly.
// Radial gradients only (no CSS blur filter) so it stays cheap to paint.
export default function Environment() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-space-900">
      <div className="absolute -left-[20%] -top-[25%] h-[80vmax] w-[80vmax] animate-drift rounded-full" style={{ background: 'radial-gradient(closest-side, rgba(94,234,212,0.16), transparent)' }} />
      <div className="absolute -right-[25%] top-[10%] h-[75vmax] w-[75vmax] animate-drift rounded-full [animation-delay:-8s]" style={{ background: 'radial-gradient(closest-side, rgba(139,92,246,0.18), transparent)' }} />
      <div className="absolute -bottom-[35%] left-[20%] h-[70vmax] w-[70vmax] animate-drift rounded-full [animation-delay:-15s]" style={{ background: 'radial-gradient(closest-side, rgba(251,146,60,0.09), transparent)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(120% 80% at 50% 0%, transparent 40%, rgba(5,6,10,0.75))' }} />
    </div>
  );
}
