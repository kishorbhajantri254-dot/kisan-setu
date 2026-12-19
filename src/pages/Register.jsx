import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Sprout, Briefcase, ArrowLeft, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { useI18n } from '../lib/i18n.jsx';

export default function Register() {
  const { lang, setLang, t, districtName } = useI18n();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [districts, setDistricts] = useState([]);
  const [form, setForm] = useState({
    role: 'farmer',
    fullName: '',
    phone: '',
    district: 'Nashik',
    email: '',
    password: '',
    businessName: '',
    businessType: 'trader',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch('/api/meta')
      .then((d) => setDistricts(d.districts || []))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const update = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <div className="min-h-screen grid lg:grid-cols-12">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:col-span-5 field-hero-bg text-white p-10 xl:p-14 flex-col justify-between">
        <div>
          <Link to="/" className="inline-block">
            <Logo inverted />
          </Link>
          <div className="mt-14 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 text-harvest-light text-xs font-semibold">
              <Sprout className="w-3.5 h-3.5" />
              Free for Maharashtra Farmers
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

        <div className="max-w-lg w-full mx-auto my-6">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-soil">{t('registerTitle')}</h2>
          <p className="text-moss text-sm mt-1">{t('registerSub')}</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="p-3.5 rounded-xl bg-terra-soft border border-terra/25 text-terra text-sm font-medium">
                {error}
              </div>
            )}

            {/* Role selection radio cards */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'farmer', icon: Sprout, title: t('roleFarmer'), desc: t('roleFarmerDesc') },
                { id: 'buyer', icon: Briefcase, title: t('roleBuyer'), desc: t('roleBuyerDesc') },
              ].map((r) => {
                const active = form.role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => update('role', r.id)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-field-soft border-field shadow-sm'
                        : 'bg-white border-sand hover:border-field/40'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${
                        active ? 'bg-field text-white' : 'bg-linen text-moss'
                      }`}
                    >
                      <r.icon className="w-5 h-5" />
                    </div>
                    <div className="font-display font-bold text-sm text-soil">{r.title}</div>
                    <div className="text-[11px] text-moss mt-0.5 leading-snug">{r.desc}</div>
                  </button>
                );
              })}
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-soil mb-1.5">{t('fullNameLabel')}</label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => update('fullName', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sand text-sm focus:outline-none focus:ring-2 focus:ring-field/25 focus:border-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-soil mb-1.5">{t('mobileLabel')}</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sand text-sm focus:outline-none focus:ring-2 focus:ring-field/25 focus:border-field"
                />
              </div>
            </div>

            {form.role === 'buyer' && (
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1.5">Business name</label>
                  <input
                    type="text"
                    value={form.businessName}
                    onChange={(e) => update('businessName', e.target.value)}
                    placeholder="e.g. Sahyadri Agro Traders"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sand text-sm focus:outline-none focus:ring-2 focus:ring-field/25 focus:border-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-soil mb-1.5">Business type</label>
                  <select
                    value={form.businessType}
                    onChange={(e) => update('businessType', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sand text-sm focus:outline-none focus:ring-2 focus:ring-field/25 focus:border-field capitalize"
                  >
                    {['trader', 'processor', 'retailer', 'exporter', 'other'].map((bt) => (
                      <option key={bt} value={bt} className="capitalize">
                        {bt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-soil mb-1.5">{t('districtLabel')}</label>
                <select
                  value={form.district}
                  onChange={(e) => update('district', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sand text-sm focus:outline-none focus:ring-2 focus:ring-field/25 focus:border-field"
                >
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {districtName(d)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-soil mb-1.5">{t('emailOptLabel')}</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sand text-sm focus:outline-none focus:ring-2 focus:ring-field/25 focus:border-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-soil mb-1.5">{t('passwordLabel')}</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  className="w-full pl-3.5 pr-16 py-2.5 rounded-xl bg-white border border-sand text-sm focus:outline-none focus:ring-2 focus:ring-field/25 focus:border-field"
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
              <p className="text-[11px] text-moss mt-1">{t('passwordHint')}</p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-harvest hover:bg-[#be7b16] text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Creating account…' : t('getStarted')}
            </button>
          </form>

          <p className="text-sm text-moss mt-5 text-center">
            {t('haveAccount')}{' '}
            <Link to="/login" className="font-semibold text-field hover:underline">
              {t('signIn')}
            </Link>
          </p>
        </div>

        <div />
      </div>
    </div>
  );
}
