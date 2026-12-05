import { Hourglass } from 'lucide-react';
import { useI18n } from '../i18n';
import { useSession } from '../store/session';

export default function DemoBanner() {
  const { t } = useI18n();
  const user = useSession((s) => s.user);
  if (!user?.isDemo || !user.expiresAt) return null;
  const hours = Math.max(1, Math.round((new Date(user.expiresAt) - Date.now()) / 3600000));
  return (
    <div className="mx-auto mt-3 flex max-w-6xl justify-center px-3">
      <p className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent-soft px-4 py-1.5 text-xs text-white/80" data-testid="demo-banner">
        <Hourglass aria-hidden className="h-3.5 w-3.5 text-accent" />
        {t('demo.banner', { hours })}
      </p>
    </div>
  );
}
