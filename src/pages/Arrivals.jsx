import { useEffect, useState } from 'react';
import { Info, Truck, CalendarDays } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { apiFetch } from '../lib/api.js';
import { useI18n } from '../lib/i18n.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';

const PERIODS = ['7d', '30d', '90d', '6m'];

export default function Arrivals() {
  const { t, cropName, marketName, unitLabel, formatNumber, formatDate } = useI18n();
  const [period, setPeriod] = useState('30d');
  const [unit, setUnit] = useState('quintal');
  const [selectedCrop, setSelectedCrop] = useState('onion');
  const [market, setMarket] = useState('all');

  const [summary, setSummary] = useState({ crops: [], latestDate: null });
  const [detail, setDetail] = useState({ markets: [], series: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/arrivals/summary?period=${period}&unit=${unit}`)
      .then((d) => {
        setSummary(d);
        if (d.crops?.length && !d.crops.some((c) => c.cropId === selectedCrop)) {
          setSelectedCrop(d.crops[0].cropId);
        }
      })
      .finally(() => setLoading(false));
  }, [period, unit]);

  useEffect(() => {
    setMarket('all');
  }, [selectedCrop]);

  useEffect(() => {
    apiFetch(
      `/api/arrivals/series?crop=${encodeURIComponent(selectedCrop)}&period=${period}&unit=${unit}&market=${encodeURIComponent(market)}`
    )
      .then(setDetail)
      .catch(() => {});
  }, [selectedCrop, period, unit, market]);

  const maxCropQty = summary.crops[0]?.total || 1;
  const maxMarketQty = detail.markets[0]?.total || 1;
  const activeCropObj = summary.crops.find((c) => c.cropId === selectedCrop);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial font-bold text-3xl sm:text-4xl text-soil">{t('arrivalsTitle')}</h1>
          <p className="text-moss mt-1.5 text-sm sm:text-base">{t('arrivalsSub')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-linen border border-sand p-1 text-xs font-bold">
            {PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                  period === p ? 'bg-field text-white shadow-sm' : 'text-moss hover:text-soil'
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl bg-linen border border-sand p-1 text-xs font-bold">
            {['quintal', 'tonne'].map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                  unit === u ? 'bg-harvest text-white shadow-sm' : 'text-moss hover:text-soil'
                }`}
              >
                {unitLabel(u)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Honest Data Notice Banner */}
      <div className="rounded-2xl bg-river-soft border border-river/20 px-5 py-3.5 flex items-start gap-3 text-river">
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <p className="text-sm font-medium leading-relaxed">{t('arrivalsNotice')}</p>
      </div>

      {loading ? (
        <LoadingScreen />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Crops by arrival quantity */}
          <div className="lg:col-span-6 card-surface p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <Truck className="w-5 h-5 text-field" />
              <h2 className="font-display font-bold text-lg text-soil">{t('cropsByQty')}</h2>
            </div>

            <div className="space-y-3">
              {summary.crops.map((c) => {
                const active = c.cropId === selectedCrop;
                const pct = Math.max(6, Math.round((c.total / maxCropQty) * 100));
                return (
                  <button
                    key={c.cropId}
                    type="button"
                    onClick={() => setSelectedCrop(c.cropId)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-field-soft/70 border-field shadow-sm'
                        : 'bg-cream/60 border-sand hover:border-field/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-sm mb-2">
                      <div>
                        <span className="font-semibold text-soil">{cropName(c)}</span>
                        <span className="text-xs text-moss ml-2">
                          ({c.marketCount} {c.marketCount === 1 ? t('marketLabel') : t('marketsLabel')})
                        </span>
                      </div>
                      <span className="font-bold text-field tabular-nums">
                        {formatNumber(c.total)} {unitLabel(unit)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-linen overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          active ? 'bg-field' : 'bg-harvest/80'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Markets breakdown for selected crop */}
          <div className="lg:col-span-6 space-y-6">
            <div className="card-surface p-5 sm:p-6">
              <h2 className="font-display font-bold text-lg text-soil mb-4">
                {t('marketsFor')} {activeCropObj ? cropName(activeCropObj) : selectedCrop}
              </h2>
              <div className="space-y-3">
                {detail.markets.map((m) => {
                  const pct = Math.max(6, Math.round((m.total / maxMarketQty) * 100));
                  return (
                    <div key={m.marketId} className="p-3 rounded-xl bg-cream border border-sand">
                      <div className="flex items-center justify-between gap-2 text-sm mb-2">
                        <span className="font-semibold text-soil">{marketName(m)}</span>
                        <span className="font-bold text-soil tabular-nums">
                          {formatNumber(m.total)} {unitLabel(unit)}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-linen overflow-hidden">
                        <div className="h-full rounded-full bg-sprout" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Daily arrivals bar chart */}
            <div className="card-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-display font-bold text-lg text-soil">{t('dailyArrivals')}</h2>
                  {summary.latestDate && (
                    <p className="text-xs text-moss flex items-center gap-1 mt-0.5">
                      <CalendarDays className="w-3.5 h-3.5" />
                      {t('latestRecord')}: {formatDate(summary.latestDate)}
                    </p>
                  )}
                </div>
                <select
                  value={market}
                  onChange={(e) => setMarket(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-sand bg-cream text-xs font-semibold text-soil"
                >
                  <option value="all">{t('allMarketsAvg')}</option>
                  {detail.markets.map((m) => (
                    <option key={m.marketId} value={m.marketId}>
                      {marketName(m)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={detail.series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ECE5D5" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 10, fill: '#5C665E' }}
                      tickFormatter={(v) => v.slice(5)}
                      axisLine={{ stroke: '#E5DEC9' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#5C665E' }}
                      width={52}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E5DEC9',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                      labelFormatter={(v) => formatDate(v)}
                      formatter={(val) => [`${formatNumber(val)} ${unitLabel(unit)}`, t('arrivalsTitle')]}
                    />
                    <Bar dataKey="quantity" fill="#1B4D3E" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
