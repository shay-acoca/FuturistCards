import { Link } from 'react-router-dom';
import { Database, Monitor, Server } from 'lucide-react';
import Reveal from '../components/Reveal';
import { REPO_URL } from '../components/Footer';
import { useI18n } from '../i18n';
import { useDocumentTitle } from '../lib/hooks';

export default function About() {
  const { t } = useI18n();
  useDocumentTitle(t('about.eyebrow'));
  const blocks = [
    ['about.problemTitle', 'about.problemBody'],
    ['about.v1Title', 'about.v1Body'],
    ['about.v2Title', 'about.v2Body'],
  ];
  const layers = [
    { icon: Monitor, key: 'about.archWeb' },
    { icon: Server, key: 'about.archApi' },
    { icon: Database, key: 'about.archDb' },
  ];
  return (
    <div className="mx-auto max-w-4xl px-5 pt-12">
      <Reveal>
        <p className="eyebrow">{t('about.eyebrow')}</p>
        <h1 className="h-display mt-3 text-4xl sm:text-6xl">{t('about.title')}</h1>
        <p className="lead mt-5 max-w-2xl">{t('about.lead')}</p>
      </Reveal>

      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {blocks.map(([title, body], i) => (
          <Reveal key={title} delay={i * 0.06} className="glass p-6">
            <h2 className="text-lg font-semibold text-white">{t(title)}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-white/65">{t(body)}</p>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-14">
        <h2 className="text-2xl font-semibold tracking-tight text-white">{t('about.archTitle')}</h2>
        <ol className="mt-6 space-y-3">
          {layers.map(({ icon: Icon, key }, i) => (
            <li key={key} className="glass-soft flex items-center gap-4 px-5 py-4" style={{ marginInlineStart: `${i * 1.5}rem` }}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                <Icon aria-hidden className="h-5 w-5 text-accent" />
              </span>
              <span className="text-[15px] text-white/80">{t(key)}</span>
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal className="mt-14">
        <h2 className="text-2xl font-semibold tracking-tight text-white">{t('about.decisionsTitle')}</h2>
        <ul className="mt-6 space-y-4">
          {['about.decision1', 'about.decision2', 'about.decision3'].map((key, i) => (
            <li key={key} className="flex gap-4 text-[15px] leading-relaxed text-white/75">
              <span className="font-mono text-sm text-accent">0{i + 1}</span>
              {t(key)}
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal className="glass mt-14 p-7">
        <h2 className="text-2xl font-semibold tracking-tight text-white">{t('about.testsTitle')}</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-white/70">{t('about.testsBody')}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/studio" className="btn-primary">
            {t('about.cta')}
          </Link>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="btn-glass">
            {t('landing.github')}
          </a>
        </div>
      </Reveal>
    </div>
  );
}
