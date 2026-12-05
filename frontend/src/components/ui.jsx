import { useEffect, useId, useRef } from 'react';
import { AlertTriangle, Info, LoaderCircle, X } from 'lucide-react';
import { useI18n } from '../i18n';

export function Field({ label, hint, error, counter, textarea = false, className = '', ...props }) {
  const id = useId();
  const { t } = useI18n();
  const message = error ? error.raw || t(error.key, error.vars) : null;
  const Input = textarea ? 'textarea' : 'input';
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="field-label">
          {label}
        </label>
        {counter && <span className="text-[11px] tabular-nums text-white/40">{counter}</span>}
      </div>
      <Input
        id={id}
        aria-invalid={message ? 'true' : undefined}
        aria-describedby={message || hint ? `${id}-note` : undefined}
        className={`field-input ${textarea ? 'h-auto min-h-[88px] resize-y py-2.5 leading-relaxed' : ''}`}
        {...props}
      />
      {(message || hint) && (
        <p id={`${id}-note`} className={`mt-1.5 text-xs ${message ? 'text-rose-200' : 'text-white/45'}`}>
          {message || hint}
        </p>
      )}
    </div>
  );
}

export function Segmented({ label, value, onChange, options }) {
  return (
    <fieldset>
      <legend className="field-label">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button key={option.value} type="button" className="chip" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
            {option.icon && <option.icon aria-hidden className="h-4 w-4" />}
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Notice({ tone = 'info', children, action }) {
  const Icon = tone === 'warn' ? AlertTriangle : tone === 'busy' ? LoaderCircle : Info;
  return (
    <div role="status" className="glass-soft flex items-start gap-3 px-4 py-3 text-sm text-white/80">
      <Icon aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${tone === 'busy' ? 'animate-spin text-accent' : tone === 'warn' ? 'text-amber-200' : 'text-accent'}`} />
      <div className="min-w-0 flex-1">{children}</div>
      {action}
    </div>
  );
}

export function Spinner({ label }) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-white/60">
      <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" />
      {label}
    </span>
  );
}

// Accessible dialog: Escape closes, focus moves in and returns to the opener.
export function Modal({ open, onClose, title, children, wide = false }) {
  const { t } = useI18n();
  const panel = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    panel.current?.querySelector('button, a, input')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      opener?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6">
      <button type="button" aria-label={t('common.close')} className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`glass relative max-h-[92vh] w-full overflow-y-auto bg-space-800/80 p-5 sm:p-7 ${wide ? 'max-w-3xl' : 'max-w-lg'}`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight text-white">{title}</h2>
          <button type="button" className="btn-quiet btn-sm -me-2 -mt-1 w-9 px-0" aria-label={t('common.close')} onClick={onClose}>
            <X aria-hidden className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
