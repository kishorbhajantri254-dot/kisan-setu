import { Link } from 'react-router-dom';
import { ShieldCheck, MapPin, Sprout } from 'lucide-react';
import Logo from './Logo.jsx';
import { useI18n } from '../lib/i18n.jsx';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="field-hero-bg text-white/85 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid md:grid-cols-12 gap-10 pb-10 border-b border-white/15">
          <div className="md:col-span-5 space-y-4">
            <Logo inverted />
            <p className="text-sm text-white/75 max-w-sm leading-relaxed">
              Empowering Maharashtra’s farmers with transparent, dated APMC price benchmarks and a direct bridge to verified traders, processors, and exporters.
            </p>
            <div className="flex items-center gap-2 text-xs text-harvest-light font-semibold">
              <MapPin className="w-3.5 h-3.5" />
              36 Districts · 14 APMC Market Yards · English & मराठी
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-harvest-light">Markets</h4>
            <nav className="flex flex-col gap-2 text-sm">
              <Link to="/prices" className="text-white/80 hover:text-white transition-colors">{t('navPrices')}</Link>
              <Link to="/trends" className="text-white/80 hover:text-white transition-colors">{t('navTrends')}</Link>
              <Link to="/arrivals" className="text-white/80 hover:text-white transition-colors">{t('navArrivals')}</Link>
              <Link to="/market-info" className="text-white/80 hover:text-white transition-colors">{t('navCatalog')}</Link>
            </nav>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-harvest-light">Join the Bridge</h4>
            <p className="text-sm text-white/75 leading-relaxed">
              Free for every grower. List your harvest or connect with verified buyers across Maharashtra.
            </p>
            <div className="flex gap-2.5 pt-1">
              <Link
                to="/register"
                className="btn-smooth inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-harvest text-white text-xs font-bold"
              >
                <Sprout className="w-3.5 h-3.5" />
                {t('getStarted')}
              </Link>
              <Link
                to="/login"
                className="btn-smooth px-4 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-white text-xs font-semibold border border-white/20"
              >
                {t('signIn')}
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-white/65">
          <div className="flex items-start gap-2 max-w-2xl">
            <ShieldCheck className="w-4 h-4 text-harvest-light shrink-0 mt-0.5" />
            <p>{t('footerDisclaimer')}</p>
          </div>
          <p className="shrink-0">© {new Date().getFullYear()} KisanSetu · किसानसेतू</p>
        </div>
      </div>
    </footer>
  );
}
