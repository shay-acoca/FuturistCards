import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Check, Layers, Palette, Share2 } from 'lucide-react';
import SpatialCard from '../components/SpatialCard';
import CardFace from '../components/CardFace';
import Reveal from '../components/Reveal';
import { REPO_URL } from '../components/Footer';
import { useI18n } from '../i18n';
import { showcaseBySlug } from '../lib/showcase';
import { TEMPLATE_LIST } from '../lib/templates';
import { publicUrl } from '../lib/card';
import { useDocumentTitle } from '../lib/hooks';

function Float({ children, delay = 0, distance = 10, className, style }) {
  const reduce = useReducedMotion();
  return (
    <div className={className} style={style}>
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 60 }}
      animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -distance, 0] }}
      transition={
        reduce
          ? { duration: 0.4, delay }
          : { opacity: { duration: 0.9, delay }, y: { duration: 7, delay, repeat: Infinity, ease: 'easeInOut' } }
      }
    >
      {children}
    </motion.div>
    </div>
  );
}

// Three cards at different depths; scrolling tilts the stack backwards.
function CardStack() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 30%', 'end start'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 22]);
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);

  return (
    <div ref={ref} className="relative mx-auto aspect-[1.1/1] w-full max-w-[580px] [perspective:1600px]">
      <motion.div className="absolute inset-0" style={{ rotateX, y, transformStyle: 'preserve-3d' }}>
        <Float delay={0.15} distance={8} className="absolute left-[0%] top-[2%] w-[70%] opacity-60 [filter:saturate(0.8)]" style={{ transform: 'rotate(-9deg) translateZ(-140px)' }}>
          <SpatialCard card={showcaseBySlug('daniel-mor')} interactive={false} shadow={false} />
        </Float>
        <Float delay={0.3} distance={12} className="absolute right-[0%] top-[16%] w-[66%] opacity-80" style={{ transform: 'rotate(7deg) translateZ(-60px)' }}>
          <SpatialCard card={showcaseBySlug('eitan-shalev')} interactive={false} />
        </Float>
        <Float delay={0.45} distance={10} className="absolute bottom-[3%] left-[6%] w-[86%]">
          <SpatialCard card={showcaseBySlug('maya-ronen')} url={publicUrl('maya-ronen')} maxTilt={16} />
        </Float>
      </motion.div>
    </div>
  );
}

export default function Landing() {
  const { t } = useI18n();
  useDocumentTitle('');
  const steps = [
    { icon: Layers, title: t('landing.step1Title'), body: t('landing.step1Body') },
    { icon: Palette, title: t('landing.step2Title'), body: t('landing.step2Body') },
    { icon: Share2, title: t('landing.step3Title'), body: t('landing.step3Body') },
  ];
  const sample = showcaseBySlug('noa-ben-ami');

  return (
    <div className="overflow-x-clip">
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 sm:pt-16 lg:min-h-[calc(100vh-6rem)] lg:grid-cols-[1.02fr_1fr] lg:gap-6 lg:pb-24">
        <div className="max-w-xl">
          <Reveal>
            <p className="eyebrow">{t('landing.eyebrow')}</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="h-display mt-4 text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-[4.2rem]">{t('landing.title')}</h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lead mt-6 max-w-lg">{t('landing.lead')}</p>
          </Reveal>
          <Reveal delay={0.15} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/studio" className="btn-primary h-12 px-6 text-[15px]">
              {t('landing.ctaDemo')}
              <ArrowRight aria-hidden className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link to="/explore" className="btn-glass h-12 px-6 text-[15px]">
              {t('landing.ctaExplore')}
            </Link>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-4 text-xs text-white/45">{t('landing.note')}</p>
          </Reveal>
        </div>
        <CardStack />
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">{t('landing.stepsEyebrow')}</p>
          <h2 className="h-display mt-3 text-3xl sm:text-5xl">{t('landing.stepsTitle')}</h2>
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.08} className="glass p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
                  <step.icon aria-hidden className="h-5 w-5 text-accent" />
                </span>
                <span className="font-mono text-sm text-white/30">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-lg font-semibold text-white">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/60">{step.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">{t('landing.templatesEyebrow')}</p>
          <h2 className="h-display mt-3 text-3xl sm:text-5xl">{t('landing.templatesTitle')}</h2>
        </Reveal>
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATE_LIST.map((tpl, i) => (
            <Reveal key={tpl.id} delay={(i % 3) * 0.06}>
              <Link to={`/studio?template=${tpl.id}`} className="group block rounded-[24px] p-1 outline-offset-4">
                <div className="transition duration-500 ease-out group-hover:[transform:perspective(900px)_rotateX(8deg)_translateY(-8px)]">
                  <CardFace card={{ ...sample, template: tpl.id, theme: { ...sample.theme, accent: tpl.dark ? sample.theme.accent : '#c2410c' } }} />
                </div>
                <p className="mt-3 flex items-center justify-between px-1 text-sm text-white/70 group-hover:text-white">
                  {t('landing.useTemplate', { name: tpl.name })}
                  <ArrowRight aria-hidden className="h-4 w-4 opacity-0 transition group-hover:opacity-100 rtl:rotate-180" />
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
        <Reveal className="glass grid gap-10 p-7 sm:p-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="eyebrow">{t('landing.builtEyebrow')}</p>
            <h2 className="h-display mt-3 text-3xl sm:text-4xl">{t('landing.builtTitle')}</h2>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/about" className="btn-primary">
                {t('landing.caseStudy')}
              </Link>
              <a href={REPO_URL} target="_blank" rel="noreferrer" className="btn-glass">
                {t('landing.github')}
              </a>
            </div>
          </div>
          <ul className="space-y-4">
            {['landing.built1', 'landing.built2', 'landing.built3', 'landing.built4'].map((key) => (
              <li key={key} className="flex gap-3 text-[15px] leading-relaxed text-white/75">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft">
                  <Check aria-hidden className="h-3.5 w-3.5 text-accent" />
                </span>
                {t(key)}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </div>
  );
}
