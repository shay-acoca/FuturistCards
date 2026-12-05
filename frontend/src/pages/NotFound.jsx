import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useDocumentTitle } from '../lib/hooks';

export default function NotFound() {
  const { t } = useI18n();
  useDocumentTitle(t('notFound.title'));
  return (
    <div className="mx-auto max-w-xl px-5 py-28 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="h-display mt-3 text-4xl">{t('notFound.title')}</h1>
      <p className="lead mt-4">{t('notFound.body')}</p>
      <Link to="/" className="btn-primary mt-8">
        {t('notFound.home')}
      </Link>
    </div>
  );
}
