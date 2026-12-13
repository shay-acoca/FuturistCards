import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlignCenter, AlignLeft, Check, Eye, Lock, RotateCcw, RotateCw, Share2, Sparkles } from 'lucide-react';
import SpatialCard from '../components/SpatialCard';
import CardFace from '../components/CardFace';
import { ShareContent } from '../components/CardActions';
import { Field, Modal, Notice, Segmented, Spinner } from '../components/ui';
import { useI18n } from '../i18n';
import { EMPTY_CARD, OPTIONS, normalizeCard, publicUrl, toPayload } from '../lib/card';
import { STARTER } from '../lib/showcase';
import { TEMPLATE_LIST } from '../lib/templates';
import { validateCard } from '../lib/validate';
import { useApiStatus, useDocumentTitle } from '../lib/hooks';
import { authed, useSession } from '../store/session';
import { useDrafts } from '../store/drafts';

const TABS = [
  { id: 'template', key: 'studio.tabTemplate', fields: ['template'] },
  { id: 'identity', key: 'studio.tabIdentity', fields: ['profile.'] },
  { id: 'contact', key: 'studio.tabContact', fields: ['contact.', 'socials.'] },
  { id: 'style', key: 'studio.tabStyle', fields: ['theme.'] },
];
const tabOf = (field) => TABS.find((tab) => tab.fields.some((prefix) => field.startsWith(prefix)))?.id || 'identity';
const snapshot = (card) => JSON.stringify(toPayload(card));

function setIn(card, path, value) {
  const [group, field] = path.split('.');
  return field ? { ...card, [group]: { ...card[group], [field]: value } } : { ...card, [group]: value };
}

export default function Studio() {
  const { t } = useI18n();
  const { id: routeId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const startDemo = useSession((s) => s.startDemo);
  const token = useSession((s) => s.token);
  const apiStatus = useApiStatus((s) => s.status);
  const { local, saveLocal, removeLocal, studio: studioDraft, setStudio } = useDrafts();

  const [card, setCard] = useState(null);
  const [meta, setMeta] = useState({ id: null, slug: null, localId: null });
  const [baseline, setBaseline] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [tab, setTab] = useState('identity');
  const [flipped, setFlipped] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [serverErrors, setServerErrors] = useState({});
  const [touched, setTouched] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const loadedFor = useRef(null);
  // Set while the studio moves itself to a new URL after a save (new card or device draft).
  // Store updates can render once before the router does; those renders must not reload the card.
  const redirectTo = useRef(null);

  useDocumentTitle(meta.id ? t('studio.editTitle') : t('studio.newTitle'));

  // Load the card for this URL once: an API card, a device draft, or a new card.
  useEffect(() => {
    if (redirectTo.current) {
      if (routeId !== redirectTo.current) return;
      redirectTo.current = null;
    }
    const key = routeId || `new:${params.get('template') || ''}`;
    if (loadedFor.current === key) return;
    loadedFor.current = key;
    setLoadError(false);
    setNotice(null);
    setServerErrors({});
    if (!routeId) {
      const template = params.get('template');
      const base = studioDraft && !template ? normalizeCard(studioDraft) : { ...STARTER, template: OPTIONS.templates.includes(template) ? template : STARTER.template };
      setCard(base);
      setMeta({ id: null, slug: null, localId: null });
      setBaseline(null);
      setTab(template ? 'identity' : 'template');
      return;
    }
    if (routeId.startsWith('local-')) {
      const draft = local[routeId];
      if (!draft) return setLoadError(true);
      setCard(normalizeCard(draft));
      setMeta({ id: null, slug: null, localId: routeId });
      setBaseline(snapshot(draft));
      return;
    }
    setCard(null);
    authed(`/cards/${routeId}`, { timeout: 60000 })
      .then(({ card: remote }) => {
        setCard(normalizeCard(remote));
        setMeta({ id: remote.id, slug: remote.slug, localId: null });
        setBaseline(snapshot(remote));
      })
      .catch(() => setLoadError(true));
  }, [routeId, params, local, studioDraft]);

  // Unsaved new cards survive a reload.
  useEffect(() => {
    if (!card || routeId) return undefined;
    const timer = setTimeout(() => setStudio(toPayload(card)), 400);
    return () => clearTimeout(timer);
  }, [card, routeId, setStudio]);

  const clientErrors = useMemo(() => (card ? validateCard(card) : {}), [card]);
  const errors = useMemo(() => ({ ...serverErrors, ...clientErrors }), [serverErrors, clientErrors]);
  const shownErrors = touched ? errors : {};
  const dirty = card && snapshot(card) !== baseline;
  const url = meta.slug ? publicUrl(meta.slug) : null;

  const update = useCallback((path, value) => {
    setCard((current) => setIn(current, path, value));
    setServerErrors((current) => {
      if (!current[path]) return current;
      const next = { ...current };
      delete next[path];
      return next;
    });
  }, []);

  const applySaved = (saved) => {
    const normalized = normalizeCard(saved);
    setCard(normalized);
    setMeta({ id: saved.id, slug: saved.slug, localId: null });
    setBaseline(snapshot(saved));
  };

  const publish = async () => {
    setTouched(true);
    const fieldErrors = Object.keys(clientErrors);
    if (fieldErrors.length) {
      setTab(tabOf(fieldErrors[0]));
      setNotice({ tone: 'warn', text: t('studio.fixErrors') });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      let saved;
      if (!useSession.getState().token) {
        // No session yet: the demo sandbox is created with this card as its first card.
        const demo = await startDemo(toPayload(card));
        saved = (await authed(`/cards/${demo.starterCardId}`)).card;
      } else if (meta.id) {
        saved = (await authed(`/cards/${meta.id}`, { method: 'PATCH', body: toPayload(card) })).card;
      } else {
        saved = (await authed('/cards', { method: 'POST', body: toPayload(card) })).card;
      }
      const wasNew = !meta.id;
      if (meta.localId) removeLocal(meta.localId);
      applySaved(saved);
      if (wasNew) {
        setStudio(null);
        loadedFor.current = saved.id;
        redirectTo.current = saved.id;
        navigate(`/studio/${saved.id}`, { replace: true });
        setShareOpen(true);
      }
      setNotice({ tone: 'info', text: wasNew ? t('studio.publishedNote') : t('studio.saved') });
    } catch (error) {
      if (error.offline) {
        const localId = saveLocal({ ...toPayload(card), localId: meta.localId || undefined });
        setBaseline(snapshot(card));
        if (!meta.localId) {
          setStudio(null);
          loadedFor.current = localId;
          redirectTo.current = localId;
          navigate(`/studio/${localId}`, { replace: true });
        }
        setMeta((m) => ({ ...m, localId }));
        setNotice({ tone: 'warn', text: t('studio.savedLocally') });
      } else if (error.status === 400 && error.errors.length) {
        const mapped = Object.fromEntries(error.errors.map((e) => [e.field, { key: 'errors.generic', raw: e.message }]));
        setServerErrors(mapped);
        setTab(tabOf(error.errors[0].field));
        setNotice({ tone: 'warn', text: t('studio.fixErrors') });
      } else if (error.status === 401) {
        setNotice({ tone: 'warn', text: t('demo.expired') });
      } else {
        setNotice({ tone: 'warn', text: error.status === 429 ? error.message : t('errors.generic') });
      }
    } finally {
      setSaving(false);
    }
  };

  if (loadError) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="h-display text-3xl">{t('studio.loadFailed')}</h1>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/cards" className="btn-glass">
            {t('studio.backToCards')}
          </Link>
          <Link to="/studio" className="btn-primary">
            {t('myCards.new')}
          </Link>
        </div>
      </div>
    );
  }
  if (!card) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner label={t('common.loading')} />
      </div>
    );
  }

  const tabHasError = (id) => Object.keys(shownErrors).some((field) => tabOf(field) === id);
  const err = (path) => shownErrors[path];
  const text = (path, props = {}) => {
    const value = path.split('.').reduce((o, k) => o[k], card);
    return { value, onChange: (e) => update(path, e.target.value), error: err(path), ...props };
  };
  const status = saving ? t('studio.saving') : dirty ? t('studio.unsaved') : meta.id ? t('studio.saved') : '';
  const actionLabel = meta.id ? t('studio.saveChanges') : t('studio.publish');

  const actions = (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button type="button" className="btn-primary h-11 px-6" disabled={saving || (meta.id && !dirty)} onClick={publish} data-testid="publish">
        {saving ? <Spinner /> : meta.id && !dirty ? <Check aria-hidden className="h-4 w-4" /> : <Sparkles aria-hidden className="h-4 w-4" />}
        {actionLabel}
      </button>
      {url && card.visibility === 'link' && (
        <button type="button" className="btn-glass" onClick={() => setShareOpen(true)}>
          <Share2 aria-hidden className="h-4 w-4" />
          {t('studio.shareNow')}
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-8 sm:px-5 lg:pb-8">
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_440px]">
        <section aria-label={t('studio.preview')} className="lg:sticky lg:top-28">
          <div className="glass-soft relative overflow-hidden px-5 py-10 sm:px-12 sm:py-16">
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/30 to-transparent" />
            <div className="relative mx-auto max-w-[560px]">
              <SpatialCard card={card} url={url} flipped={flipped} placeholderName={t('field.fullName')} />
            </div>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3 text-sm">
              <button type="button" className="btn-glass btn-sm" aria-pressed={flipped} onClick={() => setFlipped((v) => !v)}>
                <RotateCw aria-hidden className="h-4 w-4" />
                {t('card.flip')}
              </button>
              {status && (
                <span className="text-white/50" aria-live="polite" data-testid="save-status">
                  {status}
                </span>
              )}
            </div>
          </div>
          <div className="mt-5 hidden lg:block">{actions}</div>
          <div className="mt-4 space-y-3">
            {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
            {!token && !meta.id && <p className="text-center text-xs text-white/45">{t('studio.demoNote')}</p>}
            {apiStatus === 'checking' && !meta.id && <Notice tone="busy">{t('status.waking')}</Notice>}
            {(apiStatus === 'offline' || apiStatus === 'degraded') && <Notice tone="warn">{t('status.offline')}</Notice>}
          </div>
        </section>

        <section className="glass p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-xl font-semibold tracking-tight text-white">{meta.id ? t('studio.editTitle') : t('studio.newTitle')}</h1>
            {!meta.id && (
              <button
                type="button"
                className="btn-quiet btn-sm"
                onClick={() => {
                  setCard(normalizeCard({ ...EMPTY_CARD, template: card.template, theme: card.theme }));
                  setTouched(false);
                  setTab('identity');
                }}
              >
                <RotateCcw aria-hidden className="h-4 w-4" />
                {t('studio.reset')}
              </button>
            )}
          </div>

          <div role="tablist" aria-label={t('studio.preview')} className="mt-5 grid grid-cols-4 gap-1 rounded-2xl bg-black/20 p-1">
            {TABS.map((item) => (
              <button
                key={item.id}
                id={`tab-${item.id}`}
                role="tab"
                type="button"
                aria-selected={tab === item.id}
                aria-controls={`panel-${item.id}`}
                onClick={() => setTab(item.id)}
                className="relative h-9 rounded-xl text-[13px] font-medium text-white/60 transition hover:text-white aria-selected:bg-white/[0.14] aria-selected:text-white"
              >
                {t(item.key)}
                {tabHasError(item.id) && <span aria-hidden className="absolute end-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rose-300" />}
              </button>
            ))}
          </div>

          <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-6">
            {tab === 'template' && (
              <div className="grid grid-cols-2 gap-3">
                {TEMPLATE_LIST.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    aria-pressed={card.template === tpl.id}
                    onClick={() => update('template', tpl.id)}
                    className="group rounded-2xl p-1.5 text-start ring-1 ring-white/10 transition hover:ring-white/30 aria-pressed:ring-2 aria-pressed:ring-accent"
                  >
                    <CardFace card={{ ...card, template: tpl.id }} placeholderName={t('field.fullName')} />
                    <span className="mt-2 block px-1 pb-0.5 text-[13px] text-white/75">{tpl.name}</span>
                  </button>
                ))}
              </div>
            )}

            {tab === 'identity' && (
              <div className="space-y-4">
                <Field label={t('field.fullName')} autoComplete="name" maxLength={80} {...text('profile.fullName')} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t('field.title')} autoComplete="organization-title" maxLength={80} {...text('profile.title')} />
                  <Field label={t('field.company')} autoComplete="organization" maxLength={80} {...text('profile.company')} />
                </div>
                <Field label={t('field.location')} autoComplete="address-level2" maxLength={80} {...text('profile.location')} />
                <Field
                  label={t('field.bio')}
                  textarea
                  rows={3}
                  maxLength={280}
                  counter={t('field.characters', { count: card.profile.bio.length, max: 280 })}
                  {...text('profile.bio')}
                />
                <Field label={t('field.avatarUrl')} type="url" inputMode="url" placeholder="https://" hint={t('field.avatarHint')} {...text('profile.avatarUrl')} />
              </div>
            )}

            {tab === 'contact' && (
              <div className="space-y-4">
                <Field label={t('field.email')} type="email" autoComplete="email" dir="ltr" {...text('contact.email')} />
                <Field label={t('field.phone')} type="tel" autoComplete="tel" dir="ltr" {...text('contact.phone')} />
                <Field label={t('field.website')} type="url" inputMode="url" placeholder="https://" dir="ltr" {...text('contact.website')} />
                <fieldset className="pt-2">
                  <legend className="field-label">{t('field.socials')}</legend>
                  <p className="-mt-1 mb-3 text-xs text-white/45">{t('field.handleHint')}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {['linkedin', 'github', 'x', 'instagram'].map((network) => (
                      <Field
                        key={network}
                        label={{ linkedin: 'LinkedIn', github: 'GitHub', x: 'X', instagram: 'Instagram' }[network]}
                        dir="ltr"
                        autoCapitalize="none"
                        spellCheck={false}
                        {...text(`socials.${network}`)}
                      />
                    ))}
                  </div>
                </fieldset>
              </div>
            )}

            {tab === 'style' && (
              <div className="space-y-6">
                <fieldset>
                  <legend className="field-label">{t('field.accent')}</legend>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {OPTIONS.accents.map((accent) => (
                      <button
                        key={accent}
                        type="button"
                        aria-label={accent}
                        aria-pressed={card.theme.accent.toLowerCase() === accent}
                        onClick={() => update('theme.accent', accent)}
                        className="h-9 w-9 rounded-full ring-1 ring-white/20 ring-offset-2 ring-offset-space-800 transition aria-pressed:ring-2 aria-pressed:ring-white"
                        style={{ background: accent }}
                      />
                    ))}
                    <label className="ms-1 inline-flex items-center gap-2 text-xs text-white/60">
                      <input type="color" value={card.theme.accent} onChange={(e) => update('theme.accent', e.target.value)} className="h-9 w-12 cursor-pointer rounded-lg border border-white/15 bg-transparent" />
                      {t('field.customAccent')}
                    </label>
                  </div>
                </fieldset>
                <Segmented
                  label={t('field.font')}
                  value={card.theme.font}
                  onChange={(v) => update('theme.font', v)}
                  options={[
                    { value: 'sans', label: t('field.fontSans') },
                    { value: 'serif', label: t('field.fontSerif') },
                    { value: 'mono', label: t('field.fontMono') },
                  ]}
                />
                <Segmented
                  label={t('field.layout')}
                  value={card.theme.layout}
                  onChange={(v) => update('theme.layout', v)}
                  options={[
                    { value: 'left', label: t('field.layoutLeft'), icon: AlignLeft },
                    { value: 'center', label: t('field.layoutCenter'), icon: AlignCenter },
                  ]}
                />
                <Segmented
                  label={t('field.visibility')}
                  value={card.visibility}
                  onChange={(v) => update('visibility', v)}
                  options={[
                    { value: 'link', label: t('field.visibilityLink'), icon: Eye },
                    { value: 'private', label: t('field.visibilityPrivate'), icon: Lock },
                  ]}
                />
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="glass fixed inset-x-3 bottom-3 z-30 flex items-center justify-between gap-3 rounded-full bg-space-900/70 p-2 ps-5 lg:hidden">
        <span className="truncate text-xs text-white/55">{status || t('studio.preview')}</span>
        <button type="button" className="btn-primary btn-sm" disabled={saving || (meta.id && !dirty)} onClick={publish}>
          {saving ? <Spinner /> : <Sparkles aria-hidden className="h-4 w-4" />}
          {actionLabel}
        </button>
      </div>

      <Modal open={shareOpen} onClose={() => setShareOpen(false)} title={t('share.title')} wide>
        {url && card.visibility === 'link' ? <ShareContent card={card} url={url} /> : <p className="text-white/70">{t('share.private')}</p>}
      </Modal>
    </div>
  );
}
