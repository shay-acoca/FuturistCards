import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Environment from './components/Environment';
import Nav from './components/Nav';
import Footer from './components/Footer';
import DemoBanner from './components/DemoBanner';
import { Spinner } from './components/ui';
import Landing from './pages/Landing';
import { useApiStatus } from './lib/hooks';
import { useI18n } from './i18n';
import { useSession } from './store/session';

const Explore = lazy(() => import('./pages/Explore'));
const Studio = lazy(() => import('./pages/Studio'));
const PublicCard = lazy(() => import('./pages/PublicCard'));
const MyCards = lazy(() => import('./pages/MyCards'));
const Auth = lazy(() => import('./pages/Auth'));
const About = lazy(() => import('./pages/About'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const check = useApiStatus((s) => s.check);
  const isExpired = useSession((s) => s.isExpired);
  const clear = useSession((s) => s.clear);

  useEffect(() => {
    // Starts waking the free API server as soon as someone lands on the site.
    check();
    if (isExpired()) clear();
  }, [check, isExpired, clear]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Environment />
      <Nav />
      <DemoBanner />
      <main id="main" className="relative">
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center">
              <Spinner label={t('common.loading')} />
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/studio" element={<Studio />} />
            <Route path="/studio/:id" element={<Studio />} />
            <Route path="/c/:slug" element={<PublicCard />} />
            <Route path="/cards" element={<MyCards />} />
            <Route path="/login" element={<Auth mode="login" />} />
            <Route path="/register" element={<Auth mode="register" />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
