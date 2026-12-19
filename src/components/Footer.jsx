import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Logo from './Logo.jsx';
import { useI18n } from '../lib/i18n.jsx';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="bg-field-dark text-white/85 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-white/15">
          <Logo inverted />
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
            <Link to="/prices" className="hover:text-harvest-light transition-colors">{t('navPrices')}</Link>
            <Link to="/trends" className="hover:text-harvest-light transition-colors">{t('navTrends')}</Link>
            <Link to="/arrivals" className="hover:text-harvest-light transition-colors">{t('navArrivals')}</Link>
            <Link to="/market-info" className="hover:text-harvest-light transition-colors">{t('navCatalog')}</Link>
            <Link to="/login" className="hover:text-harvest-light transition-colors">{t('signIn')}</Link>
          </nav>
        </div>
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-white/70">
          <div className="flex items-start gap-2 max-w-2xl">
            <ShieldCheck className="w-4 h-4 text-harvest-light shrink-0 mt-0.5" />
            <p>{t('footerDisclaimer')}</p>
          </div>
          <p className="shrink-0">© {new Date().getFullYear()} KisanSetu · Maharashtra APMC Linkages</p>
        </div>
      </div>
    </footer>
  );
}
