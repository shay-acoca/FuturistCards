import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CopyPlus, Eye, HardDrive, Lock, Pencil, Plus, Share2, Trash2 } from 'lucide-react';
import CardFace from '../components/CardFace';
import { ShareContent } from '../components/CardActions';
import { Modal, Notice, Spinner } from '../components/ui';
import { useI18n } from '../i18n';
import { normalizeCard, publicUrl } from '../lib/card';
import { useDocumentTitle } from '../lib/hooks';
import { authed, useSession } from '../store/session';
import { useDrafts } from '../store/drafts';

function NoSession() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const startDemo = useSession((s) => s.startDemo);
  const [state, setState] = useState('idle');
  return (
    <div className="glass mx-auto mt-10 max-w-xl p-8 text-center">
      <h2 className="text-2xl font-semibold text-white">{t('myCards.noSessionTitle')}</h2>
      <p className="lead mt-3">{t('myCards.noSessionBody')}</p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <button
          type="button"
          className="btn-primary"
          disabled={state === 'busy'}
          onClick={async () => {
            setState('busy');
            try {
              const demo = await startDemo();
              navigate(`/studio/${demo.starterCardId}`);
            } catch {
              setState('failed');
            }
          }}
        >
          {state === 'busy' ? <Spinner label={t('demo.starting')} /> : t('demo.start')}
        </button>
        <Link to="/login" className="btn-glass">
          {t('nav.signIn')}
        </Link>
      </div>
      {state === 'failed' && (
        <div className="mt-5 text-start">
          <Notice tone="warn">{t('demo.failed')}</Notice>
        </div>
      )}
    </div>
  );
}

export default function MyCards() {
  const { t, locale } = useI18n();
  useDocumentTitle(t('myCards.title'));
  const token = useSession((s) => s.token);
  const { local, removeLocal } = useDrafts();
  const [data, setData] = useState({ status: 'idle', cards: [], limit: 0 });
  const [sharing, setSharing] = useState(null);
  const drafts = Object.values(local);

  const load = useCallback(() => {
    if (!token) return;
    setData((d) => ({ ...d, status: 'loading' }));
    authed('/cards/mine', { timeout: 60000 })
      .then((res) => setData({ status: 'ready', cards: res.cards.map((c) => ({ ...normalizeCard(c), ...c })), limit: res.limit }))
      .catch((error) => setData({ status: error.status === 401 ? 'idle' : 'error', cards: [], limit: 0 }));
  }, [token]);

  useEffect(load, [load]);

  const duplicate = async (card) => {
    try {
      await authed(`/cards/${card.id}/duplicate`, { method: 'POST' });
      load();
    } catch (error) {
      window.alert(error.status === 429 ? error.message : t('errors.generic'));
    }
  };
  const remove = async (card) => {
    if (!window.confirm(t('myCards.confirmDelete', { name: card.profile.fullName }))) return;
    await authed(`/cards/${card.id}`, { method: 'DELETE' }).catch(() => {});
    load();
  };
  const date = (iso) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(iso));

  return (
    <div className="mx-auto max-w-6xl px-5 pt-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">{t('myCards.eyebrow')}</p>
          <h1 className="h-display mt-3 text-4xl sm:text-5xl">{t('myCards.title')}</h1>
          {data.status === 'ready' && <p className="mt-3 text-sm text-white/55">{t('myCards.count', { count: data.cards.length, limit: data.limit })}</p>}
        </div>
        {token && (
          <Link to="/studio" className="btn-primary self-start sm:self-auto">
            <Plus aria-hidden className="h-4 w-4" />
            {t('myCards.new')}
          </Link>
        )}
      </div>

      {!token && <NoSession />}
      {token && data.status === 'loading' && (
        <div className="mt-16 flex justify-center">
          <Spinner label={t('common.loading')} />
        </div>
      )}
      {token && data.status === 'error' && (
        <div className="mt-10">
          <Notice tone="warn" action={<button type="button" className="btn-glass btn-sm" onClick={load}>{t('common.retry')}</button>}>
            {t('errors.network')}
          </Notice>
        </div>
      )}
      {token && data.status === 'ready' && data.cards.length === 0 && <p className="mt-16 text-center text-white/55">{t('myCards.empty')}</p>}

      {data.cards.length > 0 && (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="my-cards">
          {data.cards.map((card) => (
            <li key={card.id} className="glass-soft p-3">
              <Link to={`/studio/${card.id}`} aria-label={`${t('common.edit')}: ${card.profile.fullName}`} className="block rounded-[18px]">
                <CardFace card={card} />
              </Link>
              <div className="px-2 pb-1 pt-4">
                <p className="truncate font-medium text-white">{card.profile.fullName}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/50">
                  <span className="inline-flex items-center gap-1">
                    {card.visibility === 'link' ? <Eye aria-hidden className="h-3.5 w-3.5" /> : <Lock aria-hidden className="h-3.5 w-3.5" />}
                    {card.visibility === 'link' ? t('myCards.byLink') : t('myCards.private')}
                  </span>
                  <span className="tabular-nums">{t('card.views', { count: card.views })}</span>
                  <span>{t('myCards.updated', { date: date(card.updatedAt) })}</span>
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <Link to={`/studio/${card.id}`} className="btn-glass btn-sm">
                    <Pencil aria-hidden className="h-3.5 w-3.5" />
                    {t('common.edit')}
                  </Link>
                  {card.visibility === 'link' && (
                    <button type="button" className="btn-quiet btn-sm" onClick={() => setSharing(card)}>
                      <Share2 aria-hidden className="h-3.5 w-3.5" />
                      {t('common.share')}
                    </button>
                  )}
                  <button type="button" className="btn-quiet btn-sm" onClick={() => duplicate(card)}>
                    <CopyPlus aria-hidden className="h-3.5 w-3.5" />
                    {t('myCards.duplicate')}
                  </button>
                  <button type="button" className="btn-quiet btn-sm text-rose-200/80 hover:text-rose-100" onClick={() => remove(card)}>
                    <Trash2 aria-hidden className="h-3.5 w-3.5" />
                    {t('common.delete')}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {drafts.length > 0 && (
        <section className="mt-16">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <HardDrive aria-hidden className="h-4 w-4 text-accent" />
            {t('myCards.drafts')}
          </h2>
          <p className="mt-1 text-sm text-white/50">{t('myCards.draftNote')}</p>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {drafts.map((draft) => (
              <li key={draft.localId} className="glass-soft p-3">
                <Link to={`/studio/${draft.localId}`} className="block rounded-[18px]">
                  <CardFace card={draft} />
                </Link>
                <div className="flex gap-1.5 px-2 pb-1 pt-4">
                  <Link to={`/studio/${draft.localId}`} className="btn-glass btn-sm">
                    <Pencil aria-hidden className="h-3.5 w-3.5" />
                    {t('common.edit')}
                  </Link>
                  <button type="button" className="btn-quiet btn-sm" onClick={() => removeLocal(draft.localId)}>
                    <Trash2 aria-hidden className="h-3.5 w-3.5" />
                    {t('common.delete')}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Modal open={!!sharing} onClose={() => setSharing(null)} title={t('share.title')} wide>
        {sharing && <ShareContent card={sharing} url={publicUrl(sharing.slug)} />}
      </Modal>
    </div>
  );
}
