import { useState } from 'react';
import { Globe, Mail, MapPin, Phone, QrCode } from 'lucide-react';
import { displayWebsite, initials, normalizeCard } from '../lib/card';
import { templateOf } from '../lib/templates';
import { useQrSvg } from '../lib/hooks';

const FONT = { sans: 'font-sans', serif: 'font-serif', mono: 'font-mono' };
// Rounded corners in % of width / height so they scale with the card (1.6 : 1).
export const CARD_RADIUS = '5.5% / 8.8%';

function Surface({ tpl, children, className = '' }) {
  return (
    <div className={`fc-card absolute inset-0 overflow-hidden ${className}`} style={{ borderRadius: CARD_RADIUS, background: tpl.surface, color: tpl.ink }}>
      {tpl.decor === 'sheen' && (
        <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.14) 45%, transparent 60%)' }} />
      )}
      {tpl.decor === 'prism' && (
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            borderRadius: CARD_RADIUS,
            padding: '1.5px',
            background: 'conic-gradient(from 120deg, #f472b6, #818cf8, #5eead4, #facc15, #f472b6)',
            WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            opacity: 0.7,
          }}
        />
      )}
      <div aria-hidden className="absolute inset-0" style={{ borderRadius: CARD_RADIUS, boxShadow: `inset 0 1px 0 ${tpl.dark ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.9)'}, inset 0 0 0 1px ${tpl.line}` }} />
      {children}
    </div>
  );
}

function Avatar({ profile, accent, tpl }) {
  const [failed, setFailed] = useState(false);
  const size = { width: '13cqw', height: '13cqw' };
  const ring = { boxShadow: `0 0 0 0.45cqw ${accent}, 0 1cqw 3cqw -1cqw rgba(0,0,0,0.5)` };
  if (profile.avatarUrl && !failed) {
    return (
      <img
        src={profile.avatarUrl}
        alt=""
        referrerPolicy="no-referrer"
        crossOrigin="anonymous"
        onError={() => setFailed(true)}
        className="shrink-0 rounded-full object-cover"
        style={{ ...size, ...ring }}
      />
    );
  }
  return (
    <div
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-full font-semibold"
      style={{ ...size, ...ring, fontSize: '4.6cqw', background: tpl.dark ? 'rgba(255,255,255,0.12)' : 'rgba(29,27,22,0.06)', color: tpl.ink }}
    >
      {initials(profile.fullName)}
    </div>
  );
}

// The flat card artwork. Sizes use container units so the same component works
// as a thumbnail, in the studio and in the exported PNG.
export default function CardFace({ card, placeholderName = 'Your Name', children }) {
  const c = normalizeCard(card);
  const tpl = templateOf(c.template);
  const { profile, contact, theme } = c;
  const center = theme.layout === 'center';
  const contacts = [
    contact.email && { icon: Mail, text: contact.email },
    contact.phone && { icon: Phone, text: contact.phone },
    contact.website && { icon: Globe, text: displayWebsite(contact.website) },
  ].filter(Boolean);
  const nameSize = theme.font === 'serif' ? '8cqw' : '6.4cqw';

  return (
    <div className={`relative aspect-[1.6/1] w-full ${FONT[theme.font]}`} style={{ containerType: 'inline-size' }}>
      <Surface tpl={tpl}>
        <div
          className={`absolute inset-0 flex flex-col ${center ? 'items-center text-center' : ''}`}
          style={{ padding: '6.5cqw 7cqw' }}
        >
          <div className={`flex w-full items-start ${center ? 'flex-col items-center gap-[2.4cqw]' : 'justify-between'}`}>
            <Avatar profile={profile} accent={theme.accent} tpl={tpl} />
            {(profile.company || profile.location) && (
              <div className={center ? '' : 'text-end'} style={{ maxWidth: center ? '100%' : '55%' }}>
                {profile.company && (
                  <p dir="auto" className="truncate font-semibold uppercase" style={{ fontSize: '2.7cqw', letterSpacing: '0.14em' }}>
                    {profile.company}
                  </p>
                )}
                {profile.location && !center && (
                  <p dir="auto" className="mt-[0.8cqw] inline-flex items-center gap-[0.8cqw] truncate" style={{ fontSize: '2.5cqw', color: tpl.muted }}>
                    <MapPin style={{ width: '2.6cqw', height: '2.6cqw' }} aria-hidden />
                    {profile.location}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-auto w-full">
            <span aria-hidden className={`block rounded-full ${center ? 'mx-auto' : ''}`} style={{ width: '7cqw', height: '0.7cqw', background: theme.accent, marginBottom: '2cqw' }} />
            <p dir="auto" className="truncate leading-[1.05]" style={{ fontSize: nameSize, fontWeight: theme.font === 'serif' ? 400 : 650, letterSpacing: theme.font === 'serif' ? '0' : '-0.02em' }}>
              {profile.fullName || placeholderName}
            </p>
            {profile.title && (
              <p dir="auto" className="truncate" style={{ fontSize: '3.3cqw', color: tpl.muted, marginTop: '1cqw' }}>
                {profile.title}
              </p>
            )}
            {contacts.length > 0 && (
              <div
                className={`flex flex-wrap ${center ? 'justify-center' : ''}`}
                style={{ gap: '1cqw 3.2cqw', marginTop: '3.2cqw', paddingTop: '2.4cqw', borderTop: `1px solid ${tpl.line}` }}
              >
                {contacts.map(({ icon: Icon, text }) => (
                  <span key={text} dir="ltr" className="inline-flex min-w-0 items-center" style={{ gap: '1cqw', fontSize: '2.6cqw', color: tpl.muted }}>
                    <Icon aria-hidden style={{ width: '2.8cqw', height: '2.8cqw', color: theme.accent, flexShrink: 0 }} />
                    <span className="truncate">{text}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        {children}
      </Surface>
    </div>
  );
}

// Back of the card: the QR code that opens the public page.
export function CardBack({ card, url, scanLabel, publishLabel }) {
  const c = normalizeCard(card);
  const tpl = templateOf(c.template);
  const svg = useQrSvg(url);
  return (
    <div className={`relative aspect-[1.6/1] w-full ${FONT[c.theme.font]}`} style={{ containerType: 'inline-size' }}>
      <Surface tpl={tpl}>
        <div className="absolute inset-0 flex items-center" style={{ padding: '7cqw', gap: '6cqw' }}>
          <div className="flex shrink-0 items-center justify-center bg-white" style={{ width: '40cqw', height: '40cqw', borderRadius: '4cqw', padding: '2.6cqw' }}>
            {svg ? (
              <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
            ) : (
              <QrCode aria-hidden className="h-1/2 w-1/2 text-black/25" />
            )}
          </div>
          <div className="min-w-0">
            <span aria-hidden className="block rounded-full" style={{ width: '7cqw', height: '0.7cqw', background: c.theme.accent, marginBottom: '2.4cqw' }} />
            <p className="font-semibold leading-tight" style={{ fontSize: '4.2cqw' }}>
              {url ? scanLabel : publishLabel}
            </p>
            {url && (
              <p dir="ltr" className="break-all" style={{ fontSize: '2.5cqw', color: tpl.muted, marginTop: '2cqw' }}>
                {url.replace(/^https?:\/\//, '')}
              </p>
            )}
            <p dir="auto" className="truncate" style={{ fontSize: '3cqw', color: tpl.muted, marginTop: '3cqw' }}>
              {c.profile.fullName}
            </p>
          </div>
        </div>
      </Surface>
    </div>
  );
}
