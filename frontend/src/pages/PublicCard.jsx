import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, AtSign, Contact, Globe, ImageDown, Mail, MapPin, Phone, QrCode, RotateCw, Share2 } from 'lucide-react';
import SpatialCard from '../components/SpatialCard';
import { Modal, Notice, Spinner } from '../components/ui';
import { ShareContent, saveContact, useCardImage } from '../components/CardActions';
import { useI18n } from '../i18n';
import { api } from '../lib/api';
import { displayWebsite, normalizeCard, publicUrl, socialLinks } from '../lib/card';
import { findShowcase } from '../lib/showcase';
import { useDocumentTitle } from '../lib/hooks';

const safeHref = (url) => (/^https?:\/\//i.test(url || '') ? url : undefined);

function Details({ card, url }) {
  const { t } = useI18n();
  const { profile, contact } = card;
  const links = socialLinks(card);
  const image = useCardImage(card);
  const [share, setShare] = useState(false);
  const [qr, setQr] = useState(false);
  const rows = [
    contact.email && { icon: Mail, label: contact.email, href: `mailto:${contact.email}` },
    contact.phone && { icon: Phone, label: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, '')}` },
    contact.website && { icon: Globe, label: displayWebsite(contact.website), href: safeHref(contact.website) },
    profile.location && { icon: MapPin, label: profile.location },
  ].filter(Boolean);

  return (
    <div className="glass p-6 sm:p-8">
      {image.stage}
      {card.isShowcase && <p className="mb-4 inline-flex rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">{t('common.sample')}</p>}
      <h1 dir="auto" className="h-display text-3xl sm:text-4xl">
        {profile.fullName}
      </h1>
      {(profile.title || profile.company) && (
        <p dir="auto" className="mt-2 text-white/65">
          {[profile.title, profile.company].filter(Boolean).join(' · ')}
        </p>
      )}
      {profile.bio && (
        <p dir="auto" className="mt-5 text-[15px] leading-relaxed text-white/80">
          {profile.bio}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={() => saveContact(card, url)}>
          <Contact aria-hidden className="h-4 w-4" />
          {t('public.saveContact')}
        </button>
        <button type="button" className="btn-glass" onClick={() => setShare(true)}>
          <Share2 aria-hidden className="h-4 w-4" />
          {t('common.share')}
        </button>
        <button type="button" className="btn-glass" onClick={() => setQr(true)}>
          <QrCode aria-hidden className="h-4 w-4" />
          {t('public.showQr')}
        </button>
        <button type="button" className="btn-glass" disabled={image.busy} onClick={image.download}>
          <ImageDown aria-hidden className="h-4 w-4" />
          {t('public.downloadPng')}
        </button>
      </div>

      {rows.length > 0 && (
        <div className="mt-7">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">{t('public.contact')}</h2>
          <ul className="mt-3 divide-y divide-white/[0.07] rounded-2xl border border-white/10 bg-black/10">
            {rows.map(({ icon: Icon, label, href }) => (
              <li key={label}>
                {href ? (
                  <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="flex items-center gap-3 px-4 py-3 text-[15px] text-white/85 hover:bg-white/5">
                    <Icon aria-hidden className="h-4 w-4 shrink-0 text-accent" />
                    <span dir="ltr" className="truncate">
                      {label}
                    </span>
                  </a>
                ) : (
                  <span className="flex items-center gap-3 px-4 py-3 text-[15px] text-white/70">
                    <Icon aria-hidden className="h-4 w-4 shrink-0 text-accent" />
                    <span dir="auto">{label}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {links.length > 0 && (
        <div className="mt-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">{t('public.links')}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {links.map((link) => (
              <a key={link.network} href={link.url} target="_blank" rel="noreferrer" className="chip">
                <AtSign aria-hidden className="h-3.5 w-3.5 text-accent" />
                {link.label} <span className="text-white/45">{link.handle}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {card.isShowcase && <p className="mt-6 text-xs text-white/45">{t('public.sampleNote')}</p>}

      <Modal open={share} onClose={() => setShare(false)} title={t('share.title')} wide>
        <ShareContent card={card} url={url} />
      </Modal>
      <Modal open={qr} onClose={() => setQr(false)} title={t('public.showQr')}>
        <SpatialCard card={card} url={url} flipped interactive={false} shadow={false} />
      </Modal>
    </div>
  );
}

export default function PublicCard() {
  const { t } = useI18n();
  const { slug } = useParams();
  const [state, setState] = useState(() => {
    const local = findShowcase(slug);
    return local ? { status: 'ready', card: local } : { status: 'loading', card: null };
  });
  const [slow, setSlow] = useState(false);
  const [flipped, setFlipped] = useState(false);
  useDocumentTitle(state.card?.profile.fullName || t('public.loadingTitle'));

  useEffect(() => {
    let alive = true;
    const local = findShowcase(slug);
    const timer = setTimeout(() => alive && setSlow(true), 2500);
    api(`/cards/s/${encodeURIComponent(slug)}`, { timeout: 60000 })
      .then((data) => alive && setState({ status: 'ready', card: { ...normalizeCard(data.card), slug: data.card.slug, isShowcase: data.card.isShowcase, views: data.card.views } }))
      .catch((error) => {
        if (!alive || local) return;
        setState({ status: error.status === 404 ? 'missing' : 'offline', card: null });
      })
      .finally(() => clearTimeout(timer));
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [slug]);

  const url = publicUrl(slug);

  if (state.status === 'loading') {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-6 px-5 text-center">
        <Spinner label={t('public.loadingTitle')} />
        {slow && <Notice tone="busy">{t('status.waking')}</Notice>}
      </div>
    );
  }

  if (state.status !== 'ready') {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="h-display text-3xl">{state.status === 'missing' ? t('public.notFoundTitle') : t('errors.network')}</h1>
        {state.status === 'missing' && <p className="lead mt-4">{t('public.notFoundBody')}</p>}
        <div className="mt-8 flex justify-center gap-3">
          {state.status === 'offline' && (
            <button type="button" className="btn-glass" onClick={() => window.location.reload()}>
              {t('common.retry')}
            </button>
          )}
          <Link to="/studio" className="btn-primary">
            {t('public.makeYourOwn')}
          </Link>
        </div>
      </div>
    );
  }

  const card = state.card;
  return (
    <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 pt-10 lg:grid-cols-[1.25fr_1fr] lg:pt-16">
      <div className="lg:sticky lg:top-28">
        <SpatialCard card={card} url={url} flipped={flipped} maxTilt={12} />
        <div className="mt-6 flex items-center justify-center gap-3">
          <button type="button" className="btn-glass btn-sm" aria-pressed={flipped} onClick={() => setFlipped((v) => !v)}>
            <RotateCw aria-hidden className="h-4 w-4" />
            {t('card.flip')}
          </button>
          {card.views != null && <span className="text-xs tabular-nums text-white/45">{t('card.views', { count: card.views })}</span>}
        </div>
      </div>
      <div>
        <Details card={card} url={url} />
        <Link to="/studio" className="group mt-5 flex items-center justify-between rounded-3xl border border-white/10 px-6 py-4 text-sm text-white/70 transition hover:bg-white/5 hover:text-white">
          {t('public.makeYourOwn')}
          <ArrowRight aria-hidden className="h-4 w-4 transition group-hover:translate-x-1 rtl:rotate-180" />
        </Link>
      </div>
    </div>
  );
}
