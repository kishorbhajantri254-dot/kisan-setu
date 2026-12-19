import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, BarChart3, TrendingUp } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useI18n } from '../lib/i18n.jsx';
import CropIcon from '../components/CropIcon.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';

export default function MarketInfo() {
  const { t, lang, cropName, marketName, districtName, formatNumber } = useI18n();
  const [tab, setTab] = useState('crops');
  const [search, setSearch] = useState('');
  const [crops, setCrops] = useState([]);
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiFetch('/api/crops'), apiFetch('/api/markets')])
      .then(([c, m]) => {
        setCrops(c.crops || []);
        setMarkets(m.markets || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const q = search.trim().toLowerCase();

  const filteredCrops = useMemo(
    () =>
      crops.filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.nameMr.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
      ),
    [crops, q]
  );

  const filteredMarkets = useMemo(
    () =>
      markets.filter(
        (m) =>
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.nameMr.toLowerCase().includes(q) ||
          m.district.toLowerCase().includes(q)
      ),
    [markets, q]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 animate-fade-up">
      <div>
        <h1 className="font-editorial font-bold text-3xl sm:text-4xl text-soil">{t('catalogTitle')}</h1>
        <p className="text-moss mt-1.5 text-sm sm:text-base">{t('catalogSub')}</p>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex rounded-xl bg-linen border border-sand p-1 text-sm font-semibold self-start">
          <button
            type="button"
            onClick={() => setTab('crops')}
            className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
              tab === 'crops' ? 'bg-field text-white shadow-sm' : 'text-moss hover:text-soil'
            }`}
          >
            {t('tabCrops')} ({crops.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('markets')}
            className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
              tab === 'markets' ? 'bg-field text-white shadow-sm' : 'text-moss hover:text-soil'
            }`}
          >
            {t('tabMarkets')} ({markets.length})
          </button>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-moss absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchCatalog')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-sand text-sm text-soil placeholder:text-moss/70 focus:outline-none focus:ring-2 focus:ring-field/25 focus:border-field"
          />
        </div>
      </div>

      {loading ? (
        <LoadingScreen />
      ) : tab === 'crops' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredCrops.map((c) => (
            <div key={c.id} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <CropIcon category={c.category} />
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-linen text-moss">
                    {lang === 'mr' ? c.categoryMr : c.category}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-soil mt-3">{cropName(c)}</h3>
                <p className="text-xs text-moss">{lang === 'mr' ? c.name : c.nameMr}</p>

                <div className="mt-3 pt-3 border-t border-sand/80 flex items-center justify-between text-xs">
                  {c.recordCount > 0 ? (
                    <>
                      <span className="text-moss font-medium">
                        {c.marketCount} {c.marketCount === 1 ? t('marketLabel') : t('marketsLabel')}
                      </span>
                      <span className="font-bold text-field tabular-nums">
                        {formatNumber(c.recordCount)} {t('recordsLabel')}
                      </span>
                    </>
                  ) : (
                    <span className="text-harvest-ink bg-harvest-soft px-2 py-0.5 rounded-full font-semibold">
                      {t('noPricesYet')}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Link
                  to={`/prices?crop=${c.id}`}
                  className="inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl bg-field-soft text-field hover:bg-field hover:text-white text-xs font-semibold transition-colors"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  {t('navPrices')}
                </Link>
                <Link
                  to={`/trends?crop=${c.id}`}
                  className="inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl bg-linen text-soil hover:bg-harvest-soft hover:text-harvest-ink text-xs font-semibold transition-colors"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  {t('navTrends')}
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMarkets.map((m) => (
            <div key={m.id} className="card-surface p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-field-soft text-field flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-moss bg-linen px-2.5 py-1 rounded-full">{m.code}</span>
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-soil">{marketName(m)}</h3>
                <p className="text-xs text-moss mt-0.5">{districtName(m.district)}</p>
              </div>
              <div className="pt-3 border-t border-sand/80 flex items-center justify-between text-xs">
                <span className="text-moss font-medium">{m.cropCount} crops tracked</span>
                <span className="font-bold text-field tabular-nums">
                  {formatNumber(m.recordCount)} {t('recordsLabel')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
