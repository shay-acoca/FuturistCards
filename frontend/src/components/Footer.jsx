import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';

export const REPO_URL = 'https://github.com/shay-acoca/FuturistCards';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mx-auto mt-24 max-w-6xl px-5 pb-10">
      <div className="flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
        <p>
          {t('footer.builtBy')} · {t('footer.demoNote')}
        </p>
        <div className="flex gap-4">
          <Link to="/about" className="hover:text-white">
            {t('footer.caseStudy')}
          </Link>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="hover:text-white">
            {t('footer.code')}
          </a>
        </div>
      </div>
    </footer>
  );
}
