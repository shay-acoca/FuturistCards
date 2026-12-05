import { useRef, useState } from 'react';
import { Check, Contact, Copy, Download, ExternalLink, ImageDown, Share2 } from 'lucide-react';
import CardFace from './CardFace';
import { useI18n } from '../i18n';
import { buildVCard, downloadBlob } from '../lib/vcard';
import { fileBase } from '../lib/card';
import { copyText, dataUrlToBlob, nodeToPng } from '../lib/exportImage';
import { useQrSvg } from '../lib/hooks';

// Off-screen copy of the card at a fixed size, used for the PNG export.
export function useCardImage(card) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const stage = (
    <div aria-hidden className="pointer-events-none fixed top-0" style={{ left: '-12000px', width: 1050 }}>
      <div ref={ref} style={{ width: 1050 }}>
        <CardFace card={card} />
      </div>
    </div>
  );
  const download = async () => {
    if (!ref.current) return;
    setBusy(true);
    try {
      const png = await nodeToPng(ref.current);
      downloadBlob(await dataUrlToBlob(png), `${fileBase(card)}.png`);
    } finally {
      setBusy(false);
    }
  };
  return { stage, download, busy };
}

export function CopyButton({ text, className = 'btn-glass' }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        if (await copyText(text)) {
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        }
      }}
    >
      {done ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}
      <span aria-live="polite">{done ? t('common.copied') : t('common.copy')}</span>
    </button>
  );
}

export function saveContact(card, url) {
  downloadBlob(new Blob([buildVCard(card, url)], { type: 'text/vcard;charset=utf-8' }), `${fileBase(card)}.vcf`);
}

// Link, QR code and downloads for a published card.
export function ShareContent({ card, url }) {
  const { t } = useI18n();
  const qr = useQrSvg(url);
  const image = useCardImage(card);
  const canShare = typeof navigator !== 'undefined' && !!navigator.share;

  return (
    <div className="grid gap-6 sm:grid-cols-[200px_1fr]">
      {image.stage}
      <div className="mx-auto w-48 rounded-3xl bg-white p-3 sm:w-full">
        {qr ? <div role="img" aria-label={t('share.qrAlt', { url })} className="[&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} /> : <div className="aspect-square" />}
      </div>
      <div className="min-w-0 space-y-4">
        <p className="text-sm text-white/65">{t('share.lead')}</p>
        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/20 p-1.5 ps-3.5">
          <span dir="ltr" className="min-w-0 flex-1 truncate text-sm text-white/85" data-testid="share-url">
            {url}
          </span>
          <CopyButton text={url} className="btn-primary btn-sm" />
        </div>
        <div className="flex flex-wrap gap-2">
          {canShare && (
            <button type="button" className="btn-glass btn-sm" onClick={() => navigator.share({ title: card.profile.fullName, url }).catch(() => {})}>
              <Share2 aria-hidden className="h-4 w-4" />
              {t('share.native')}
            </button>
          )}
          <button type="button" className="btn-glass btn-sm" onClick={() => saveContact(card, url)}>
            <Contact aria-hidden className="h-4 w-4" />
            {t('public.saveContact')}
          </button>
          <button type="button" className="btn-glass btn-sm" disabled={image.busy} onClick={image.download}>
            <ImageDown aria-hidden className="h-4 w-4" />
            {t('public.downloadPng')}
          </button>
          <button
            type="button"
            className="btn-glass btn-sm"
            disabled={!qr}
            onClick={() => downloadBlob(new Blob([qr], { type: 'image/svg+xml' }), `${fileBase(card)}-qr.svg`)}
          >
            <Download aria-hidden className="h-4 w-4" />
            {t('share.downloadQr')}
          </button>
          <a className="btn-quiet btn-sm" href={url} target="_blank" rel="noreferrer">
            <ExternalLink aria-hidden className="h-4 w-4" />
            {t('share.open')}
          </a>
        </div>
      </div>
    </div>
  );
}
