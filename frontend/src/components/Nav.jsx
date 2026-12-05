import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import Logo from './Logo';
import { LANGUAGES, useI18n } from '../i18n';
import { useSession } from '../store/session';

const LINKS = [
  { to: '/explore', key: 'nav.explore' },
  { to: '/studio', key: 'nav.studio' },
  { to: '/cards', key: 'nav.myCards' },
  { to: '/about', key: 'nav.about' },
];

function LanguageSwitch({ className = '' }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t('nav.language')} className={`flex rounded-full border border-white/10 bg-white/[0.04] p-0.5 ${className}`}>
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          title={l.label}
          aria-pressed={lang === l.code}
          onClick={() => setLang(l.code)}
          className="h-8 min-w-9 rounded-full px-2 text-xs font-semibold text-white/60 transition hover:text-white aria-pressed:bg-white aria-pressed:text-space-900"
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}

export default function Nav() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = useSession((s) => s.user);
  const signOut = useSession((s) => s.signOut);

  useEffect(() => setOpen(false), [location.pathname]);

  const linkClass = ({ isActive }) =>
    `rounded-full px-3.5 py-2 text-sm transition ${isActive ? 'bg-white/[0.12] text-white' : 'text-white/65 hover:text-white'}`;

  const account = user ? (
    <button
      type="button"
      className="btn-quiet btn-sm"
      onClick={() => {
        signOut();
        navigate('/');
      }}
    >
      <LogOut aria-hidden className="h-4 w-4" />
      {t('nav.signOut')}
    </button>
  ) : (
    <Link to="/login" className="btn-glass btn-sm">
      {t('nav.signIn')}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-space-900">
        {t('nav.skip')}
      </a>
      <nav className="glass mx-auto flex h-14 max-w-6xl items-center gap-2 rounded-full bg-space-900/50 px-2.5 sm:h-16 sm:px-3">
        <Link to="/" aria-label={t('nav.home')} className="flex items-center gap-2.5 rounded-full pe-3 ps-1">
          <Logo />
          <span className="text-[15px] font-semibold tracking-tight text-white">FuturistCards</span>
        </Link>
        <div className="ms-auto hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {t(link.key)}
            </NavLink>
          ))}
        </div>
        <div className="ms-auto flex items-center gap-2 md:ms-3">
          <LanguageSwitch className="hidden sm:flex" />
          <div className="hidden md:block">{account}</div>
          <button
            type="button"
            className="btn-quiet btn-sm w-10 px-0 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t('nav.close') : t('nav.menu')}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
          </button>
        </div>
      </nav>
      {open && (
        <div id="mobile-menu" className="glass mx-auto mt-2 max-w-6xl bg-space-900/80 p-3 md:hidden">
          <div className="flex flex-col">
            {LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={({ isActive }) => `rounded-2xl px-4 py-3 text-base ${isActive ? 'bg-white/10 text-white' : 'text-white/75'}`}>
                {t(link.key)}
              </NavLink>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 px-1 pt-3">
            <LanguageSwitch />
            {account}
          </div>
        </div>
      )}
    </header>
  );
}
