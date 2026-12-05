import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import CardFace from '../components/CardFace';
import Reveal from '../components/Reveal';
import { Notice } from '../components/ui';
import { useI18n } from '../i18n';
import { api } from '../lib/api';
import { SHOWCASE } from '../lib/showcase';
import { TEMPLATE_LIST } from '../lib/templates';
import { normalizeCard } from '../lib/card';
import { useDocumentTitle } from '../lib/hooks';

const matches = (card, q) => {
  if (!q) return true;
  const hay = `${card.profile.fullName} ${card.profile.title} ${card.profile.company}`.toLowerCase();
  return hay.includes(q.toLowerCase());
};

export default function Explore() {
  const { t } = useI18n();
  useDocumentTitle(t('explore.title'));
  const [params, setParams] = useSearchParams();
  // Filters live in state and are mirrored to the URL, so two quick changes
  // (a chip, then typing) never overwrite each other with a stale URL.
  const [filters, setFilters] = useState(() => ({ template: params.get('template') || '', q: params.get('q') || '' }));
  const { template, q } = filters;
  const setParamsRef = useRef(setParams);
  setParamsRef.current = setParams;
  useEffect(() => {
    const next = new URLSearchParams();
    if (template) next.set('template', template);
    if (q) next.set('q', q);
    setParamsRef.current(next, { replace: true });
  }, [template, q]);
  const [remote, setRemote] = useState(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    let alive = true;
    api('/cards/showcase', { timeout: 6000 })
      .then((data) => alive && setRemote(data.cards.map((c) => ({ ...normalizeCard(c), slug: c.slug, views: c.views }))))
      .catch(() => alive && setFallback(true));
    return () => {
      alive = false;
    };
  }, []);

  // Filters run on the client: the gallery is small and it keeps the URL shareable.
  const cards = useMemo(
    () => (remote || SHOWCASE).filter((c) => (!template || c.template === template) && matches(c, q)),
    [remote, template, q]
  );

  const update = (key, value) => setFilters((current) => ({ ...current, [key]: value }));

  return (
    <div className="mx-auto max-w-6xl px-5 pt-12">
      <Reveal className="max-w-2xl">
        <p className="eyebrow">{t('explore.eyebrow')}</p>
        <h1 className="h-display mt-3 text-4xl sm:text-5xl">{t('explore.title')}</h1>
        <p className="lead mt-4">{t('explore.lead')}</p>
      </Reveal>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center">
        <label className="relative block lg:w-80">
          <span className="sr-only">{t('explore.search')}</span>
          <Search aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input type="search" value={q} onChange={(e) => update('q', e.target.value)} placeholder={t('explore.search')} className="field-input ps-10" />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Templates">
          <button type="button" className="chip" aria-pressed={!template} onClick={() => update('template', '')}>
            {t('explore.all')}
          </button>
          {TEMPLATE_LIST.map((tpl) => (
            <button key={tpl.id} type="button" className="chip" aria-pressed={template === tpl.id} onClick={() => update('template', tpl.id)}>
              <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: tpl.surface }} />
              {tpl.name}
            </button>
          ))}
        </div>
      </div>

      {fallback && (
        <div className="mt-6">
          <Notice>{t('explore.offlineNote')}</Notice>
        </div>
      )}

      {cards.length === 0 ? (
        <p className="mt-16 text-center text-white/55">{t('explore.empty')}</p>
      ) : (
        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, i) => (
            <Reveal as="li" key={card.slug} delay={(i % 3) * 0.05}>
              <Link to={`/c/${card.slug}`} className="group block rounded-[22px] outline-offset-4">
                <div className="transition duration-500 ease-out group-hover:[transform:perspective(900px)_rotateX(8deg)_translateY(-8px)]">
                  <CardFace card={card} />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-3 px-1">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">{card.profile.fullName}</p>
                    <p className="truncate text-sm text-white/55">
                      {card.profile.title} · {card.profile.company}
                    </p>
                  </div>
                  {card.views != null && <p className="shrink-0 text-xs tabular-nums text-white/40">{t('card.views', { count: card.views })}</p>}
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      )}
    </div>
  );
}
