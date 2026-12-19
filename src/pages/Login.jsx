import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, ShieldCheck, Sprout, ArrowLeft } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../lib/auth.jsx';
import { useI18n } from '../lib/i18n.jsx';

export default function Login() {
  const { lang, setLang, t } = useI18n();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(identifier, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (phone, pwd) => {
    setIdentifier(phone);
    setPassword(pwd);
    setError('');
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12">
      {/* Left green branding panel */}
      <div className="hidden lg:flex lg:col-span-5 field-hero-bg text-white p-10 xl:p-14 flex-col justify-between">
        <div>
          <Link to="/" className="inline-block">
            <Logo inverted />
          </Link>
          <div className="mt-14 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 text-harvest-light text-xs font-semibold">
              <Sprout className="w-3.5 h-3.5" />
              Maharashtra APMC Platform
            </div>
            <h1 className="font-display font-extrabold text-4xl leading-tight">{t('authHeadline')}</h1>
            <ul className="space-y-4 pt-2">
              {[t('authBullet1'), t('authBullet2'), t('authBullet3')].map((item) => (
                <li key={item} className="flex items-start gap-3 text-white/85 text-sm leading-relaxed">
                  <CheckCircle2 className="w-5 h-5 text-harvest-light shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex items-start gap-2.5 text-xs text-white/70 pt-8 border-t border-white/15">
          <ShieldCheck className="w-4 h-4 text-harvest-light shrink-0 mt-0.5" />
          <p>{t('authDisclaimer')}</p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="lg:col-span-7 bg-cream flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-moss hover:text-field">
            <ArrowLeft className="w-4 h-4" />
            Home
          </Link>
          <div className="inline-flex items-center rounded-xl bg-linen border border-sand p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1.5 rounded-lg cursor-pointer ${lang === 'en' ? 'bg-field text-white' : 'text-moss'}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('mr')}
              className={`px-2.5 py-1.5 rounded-lg cursor-pointer ${lang === 'mr' ? 'bg-field text-white' : 'text-moss'}`}
            >
              मराठी
            </button>
          </div>
        </div>

        <div className="max-w-md w-full mx-auto my-8">
          <div className="lg:hidden mb-6">
            <Logo size="sm" />
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-soil">{t('loginTitle')}</h2>
          <p className="text-moss text-sm mt-1.5">{t('loginSub')}</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {error && (
              <div className="p-3.5 rounded-xl bg-terra-soft border border-terra/25 text-terra text-sm font-medium">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-soil mb-1.5">{t('identifierLabel')}</label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="98XXXXXXXX or you@example.com"
                className="w-full px-4 py-3 rounded-xl bg-white border border-sand text-sm text-soil focus:outline-none focus:ring-2 focus:ring-field/25 focus:border-field"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-soil mb-1.5">{t('passwordLabel')}</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-4 pr-16 py-3 rounded-xl bg-white border border-sand text-sm text-soil focus:outline-none focus:ring-2 focus:ring-field/25 focus:border-field"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-field flex items-center gap-1 cursor-pointer"
                >
                  {showPwd ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showPwd ? t('hide') : t('show')}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-field hover:bg-field-dark text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Signing in…' : t('signIn')}
            </button>
          </form>

          {/* One-click demo accounts */}
          <div className="mt-7 p-4 rounded-2xl bg-linen border border-sand">
            <div className="text-xs font-bold text-soil uppercase tracking-wide mb-2.5">
              Quick Demo Accounts (click to fill)
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('9876543210', 'Farmer123')}
                className="py-2 px-2 rounded-xl bg-white border border-sand hover:border-sprout text-xs font-semibold text-sprout cursor-pointer"
              >
                Farmer
              </button>
              <button
                type="button"
                onClick={() => fillDemo('9876543211', 'Buyer123')}
                className="py-2 px-2 rounded-xl bg-white border border-sand hover:border-harvest text-xs font-semibold text-harvest-ink cursor-pointer"
              >
                Buyer
              </button>
              <button
                type="button"
                onClick={() => fillDemo('9876543212', 'Admin123')}
                className="py-2 px-2 rounded-xl bg-white border border-sand hover:border-field text-xs font-semibold text-field cursor-pointer"
              >
                Admin
              </button>
            </div>
          </div>

          <p className="text-sm text-moss mt-6 text-center">
            {t('noAccount')}{' '}
            <Link to="/register" className="font-semibold text-field hover:underline">
              {t('createOne')}
            </Link>
          </p>
        </div>

        <div />
      </div>
    </div>
  );
}
