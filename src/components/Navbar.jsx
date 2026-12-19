import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import Logo from './Logo.jsx';
import MarketTicker from './MarketTicker.jsx';
import { useI18n } from '../lib/i18n.jsx';
import { useAuth } from '../lib/auth.jsx';

export default function Navbar() {
  const { lang, setLang, t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { to: '/prices', label: t('navPrices') },
    { to: '/trends', label: t('navTrends') },
    { to: '/arrivals', label: t('navArrivals') },
    { to: '/market-info', label: t('navCatalog') },
  ];

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <div className="sticky top-0 z-40">
      <MarketTicker />
      <header
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'bg-cream/95 backdrop-blur-lg border-sand shadow-md shadow-field/5'
            : 'bg-cream/85 backdrop-blur-md border-sand/70'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <Logo size="sm" />
          </Link>

          <nav className="hidden lg:flex items-center gap-1 bg-linen/75 p-1 rounded-2xl border border-sand/80">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-4 py-1.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-field shadow-sm border border-sand/70'
                      : 'text-moss hover:text-soil'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center rounded-xl bg-linen border border-sand p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1.5 rounded-[10px] transition-all cursor-pointer ${
                  lang === 'en' ? 'bg-field text-white shadow-sm' : 'text-moss hover:text-soil'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('mr')}
                className={`px-2.5 py-1.5 rounded-[10px] transition-all cursor-pointer ${
                  lang === 'mr' ? 'bg-field text-white shadow-sm' : 'text-moss hover:text-soil'
                }`}
              >
                मराठी
              </button>
            </div>

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="btn-smooth inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-field text-white text-sm font-semibold shadow-sm"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  {t('navDashboard')}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title={t('signOut')}
                  className="btn-smooth p-2 rounded-xl border border-sand bg-white text-moss hover:text-terra hover:border-terra/30 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold text-field hover:bg-field-soft transition-colors"
                >
                  {t('signIn')}
                </Link>
                <Link
                  to="/register"
                  className="btn-smooth px-4 py-2 rounded-xl bg-harvest hover:bg-[#c87c14] text-white text-sm font-bold shadow-sm shadow-harvest/25"
                >
                  {t('getStarted')}
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl border border-sand bg-white text-soil cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-sand bg-cream px-4 py-3 space-y-1.5 shadow-xl animate-fade-up">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive ? 'bg-field-soft text-field' : 'text-soil hover:bg-linen'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 mt-2 border-t border-sand flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2.5 rounded-xl bg-field text-white text-sm font-semibold"
                  >
                    {t('navDashboard')}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-center px-4 py-2.5 rounded-xl border border-sand bg-white text-terra text-sm font-semibold"
                  >
                    {t('signOut')}
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="text-center px-4 py-2.5 rounded-xl border border-sand bg-white text-field text-sm font-semibold"
                  >
                    {t('signIn')}
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="text-center px-4 py-2.5 rounded-xl bg-harvest text-white text-sm font-bold"
                  >
                    {t('getStarted')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
