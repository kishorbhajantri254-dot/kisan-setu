import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Award, TrendingUp, CalendarDays, Store, AlertCircle, Calculator } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useI18n } from '../lib/i18n.jsx';
import PriceBadge from '../components/PriceBadge.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';

export default function Prices() {
  const { t, cropName, marketName, districtName, unitLabel, formatINR, formatDate } = useI18n();
  const [params, setParams] = useSearchParams();
  const selectedCrop = params.get('crop') || 'onion';
  const [unit, setUnit] = useState('quintal');
  const [qty, setQty] = useState(40);
  const [crops, setCrops] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/crops').then((d) => setCrops(d.crops || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/prices/compare?crop=${encodeURIComponent(selectedCrop)}&unit=${unit}`)
      .then((d) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [selectedCrop, unit]);

  const maxModal = data?.markets?.[0]?.modalPrice || 1;
  const decimals = unit === 'kg' ? 2 : 0;
  const spreadQtl = data?.summary ? (unit === 'kg' ? data.summary.difference * 100 : data.summary.difference) : 0;
  const estExtra = Math.round(spreadQtl * qty);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial font-bold text-3xl sm:text-4xl text-soil">{t('pricesTitle')}</h1>
          <p className="text-moss mt-1.5 text-sm sm:text-base">{t('pricesSub')}</p>
        </div>

        <div className="inline-flex rounded-2xl bg-linen border border-sand p-1 text-sm font-bold self-start">
          {['quintal', 'kg'].map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              className={`px-4 py-1.5 rounded-xl transition-all cursor-pointer ${
                unit === u ? 'bg-field text-white shadow-sm' : 'text-moss hover:text-soil'
              }`}
            >
              ₹ / {unitLabel(u)}
            </button>
          ))}
        </div>
      </div>

      {/* Crop selector pills */}
      <div className="card-surface p-3.5 sm:p-4">
        <div className="flex flex-wrap gap-2">
          {crops.map((crop) => {
            const active = crop.id === selectedCrop;
            return (
              <button
                key={crop.id}
                type="button"
                onClick={() => setParams({ crop: crop.id })}
                className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
                  active
                    ? 'bg-field text-white border-field shadow-sm'
                    : 'bg-cream text-soil border-sand hover:border-field/40 hover:bg-field-soft/60'
                }`}
              >
                {cropName(crop)}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <LoadingScreen />
      ) : !data || data.markets.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-linen text-moss flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="font-editorial font-bold text-xl text-soil">{t('noPriceDataTitle')}</h3>
          <p className="text-sm text-moss max-w-md mx-auto">{t('noPriceDataDesc')}</p>
        </div>
      ) : (
        <>
          {/* 4 KPI cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card-surface p-5 border-t-4 border-t-sprout">
              <div className="text-[11px] font-bold text-moss uppercase tracking-wider">{t('highestPrice')}</div>
              <div className="font-display font-extrabold text-2xl text-soil mt-1.5 tabular-nums">
                {formatINR(data.summary.highestPrice, decimals)}
              </div>
              <div className="text-xs font-semibold text-sprout mt-1 truncate">
                {marketName({ name: data.summary.highestMarket, nameMr: data.summary.highestMarketMr })}
              </div>
            </div>

            <div className="card-surface p-5 border-t-4 border-t-terra">
              <div className="text-[11px] font-bold text-moss uppercase tracking-wider">{t('lowestPrice')}</div>
              <div className="font-display font-extrabold text-2xl text-soil mt-1.5 tabular-nums">
                {formatINR(data.summary.lowestPrice, decimals)}
              </div>
              <div className="text-xs font-medium text-moss mt-1 truncate">
                {marketName({ name: data.summary.lowestMarket, nameMr: data.summary.lowestMarketMr })}
              </div>
            </div>

            <div className="card-surface p-5 border-t-4 border-t-harvest">
              <div className="text-[11px] font-bold text-moss uppercase tracking-wider">{t('priceSpread')}</div>
              <div className="font-display font-extrabold text-2xl text-harvest-ink mt-1.5 tabular-nums">
                {formatINR(data.summary.difference, decimals)}
              </div>
              <div className="text-xs text-moss mt-1">per {unitLabel(unit)}</div>
            </div>

            <div className="card-surface p-5 border-t-4 border-t-field">
              <div className="text-[11px] font-bold text-moss uppercase tracking-wider">{t('marketsReporting')}</div>
              <div className="font-display font-extrabold text-2xl text-field mt-1.5 tabular-nums">
                {data.summary.marketCount}
              </div>
              <div className="text-xs text-moss mt-1">
                {t('asOf')} {formatDate(data.summary.latestDate)}
              </div>
            </div>
          </div>

          {/* Interactive Extra Earnings Strip */}
          {spreadQtl > 0 && (
            <div className="harvest-card-bg border border-harvest/30 rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex-1 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-harvest-ink uppercase tracking-wider">
                  <Calculator className="w-4 h-4" />
                  {t('calcTitle')} ({cropName(data.crop)})
                </div>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="5"
                    max="200"
                    step="5"
                    value={qty}
                    onChange={(e) => setQty(Number(e.target.value))}
                    className="harvest-slider max-w-sm"
                  />
                  <span className="font-display font-extrabold text-soil text-sm sm:text-base whitespace-nowrap tabular-nums">
                    {qty} {unitLabel('quintal')}
                  </span>
                </div>
              </div>
              <div className="bg-field text-white rounded-2xl px-6 py-3.5 text-center sm:text-right shrink-0 shadow-md">
                <div className="text-[11px] text-harvest-light font-semibold uppercase tracking-wide">
                  {t('calcExtraLabel')}
                </div>
                <div className="font-display font-extrabold text-2xl tabular-nums">+{formatINR(estExtra)}</div>
              </div>
            </div>
          )}

          {/* Ranked APMC List */}
          <div className="card-surface overflow-hidden">
            <div className="px-6 py-4 bg-linen/70 border-b border-sand flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-field" />
                <h2 className="font-display font-bold text-base text-soil">
                  {cropName(data.crop)} — Ranked APMC Yards (₹ / {unitLabel(unit)})
                </h2>
              </div>
              <Link
                to={`/trends?crop=${data.crop.id}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-field hover:underline"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                {t('viewTrend')}
              </Link>
            </div>

            <div className="divide-y divide-sand/80">
              {data.markets.map((m, idx) => {
                const isBest = idx === 0;
                const widthPct = Math.max(14, Math.round((m.modalPrice / maxModal) * 100));
                return (
                  <div
                    key={m.marketId}
                    className={`p-5 sm:p-6 transition-colors hover:bg-cream/80 ${
                      isBest ? 'bg-harvest-soft/35' : ''
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-extrabold text-sm shrink-0 ${
                            isBest
                              ? 'bg-harvest text-white shadow-sm'
                              : idx === 1
                              ? 'bg-field text-white'
                              : 'bg-linen text-moss'
                          }`}
                        >
                          #{idx + 1}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display font-bold text-base text-soil">{marketName(m)}</span>
                            {isBest && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-harvest-soft text-harvest-ink border border-harvest/30">
                                <Award className="w-3.5 h-3.5" />
                                {t('bestPrice')}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-moss mt-1">
                            <span>{districtName(m.district)}</span>
                            <span className="tabular-nums">
                              {t('dayRange')}: {formatINR(m.minPrice, decimals)} – {formatINR(m.maxPrice, decimals)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="w-3.5 h-3.5" />
                              {t('asOf')} {formatDate(m.date)}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-linen text-moss font-medium">{m.source}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pl-12 md:pl-0">
                        <div className="text-right">
                          <div className={`font-display font-extrabold text-xl tabular-nums ${isBest ? 'text-field' : 'text-soil'}`}>
                            {formatINR(m.modalPrice, decimals)}
                          </div>
                          <div className="text-[11px] text-moss">/ {unitLabel(unit)}</div>
                        </div>
                        <PriceBadge value={m.changePct} />
                      </div>
                    </div>

                    <div className="mt-3.5 pl-0 md:pl-12">
                      <div className="h-2.5 rounded-full bg-linen overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            isBest ? 'bg-gradient-to-r from-field to-harvest' : 'bg-field/65'
                          }`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
