import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import Logo from './Logo.jsx';
import { useI18n } from '../lib/i18n.jsx';
import { useAuth } from '../lib/auth.jsx';

export default function Navbar() {
  const { lang, setLang, t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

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
    <header className="sticky top-0 z-40 bg-cream/92 backdrop-blur-md border-b border-sand">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0">
          <Logo size="sm" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-field-soft text-field font-semibold'
                    : 'text-moss hover:text-soil hover:bg-linen'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2.5">
          {/* Bilingual EN / मराठी pill */}
          <div className="inline-flex items-center rounded-xl bg-linen border border-sand p-0.5 text-xs font-semibold">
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-field text-white text-sm font-semibold hover:bg-field-dark transition-colors shadow-sm"
              >
                <LayoutDashboard className="w-4 h-4" />
                {t('navDashboard')}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title={t('signOut')}
                className="p-2 rounded-xl border border-sand bg-white text-moss hover:text-terra hover:border-terra/30 transition-colors cursor-pointer"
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
                className="px-4 py-2 rounded-xl bg-harvest text-white text-sm font-semibold hover:bg-[#be7b16] transition-colors shadow-sm"
              >
                {t('getStarted')}
              </Link>
            </div>
          )}

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl border border-sand bg-white text-soil"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-sand bg-cream px-4 py-3 space-y-1.5 shadow-lg">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  isActive ? 'bg-field-soft text-field font-semibold' : 'text-soil hover:bg-linen'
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
                  className="text-center px-4 py-2.5 rounded-xl bg-harvest text-white text-sm font-semibold"
                >
                  {t('getStarted')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
