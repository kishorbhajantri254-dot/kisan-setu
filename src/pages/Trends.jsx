import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { apiFetch } from '../lib/api.js';
import { useI18n } from '../lib/i18n.jsx';
import PriceBadge from '../components/PriceBadge.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';

const PERIODS = [
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
  { id: '90d', label: '90D' },
  { id: '6m', label: '6M' },
  { id: '1y', label: '1Y' },
  { id: 'all', label: 'All' },
];

export default function Trends() {
  const { t, cropName, marketName, districtName, unitLabel, formatINR, formatDate } = useI18n();
  const [params, setParams] = useSearchParams();
  const selectedCrop = params.get('crop') || 'bajra';

  const [period, setPeriod] = useState('30d');
  const [unit, setUnit] = useState('quintal');
  const [market, setMarket] = useState('all');
  const [search, setSearch] = useState('');
  const [moverTab, setMoverTab] = useState('rising');

  const [rankings, setRankings] = useState({ items: [], rising: [], falling: [] });
  const [trend, setTrend] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`/api/prices/rankings?period=${period}&unit=${unit}`)
      .then(setRankings)
      .catch(() => {});
  }, [period, unit]);

  useEffect(() => {
    setMarket('all');
  }, [selectedCrop]);

  useEffect(() => {
    setLoading(true);
    apiFetch(
      `/api/prices/trend?crop=${encodeURIComponent(selectedCrop)}&period=${period}&unit=${unit}&market=${encodeURIComponent(market)}`
    )
      .then(setTrend)
      .catch(() => setTrend(null))
      .finally(() => setLoading(false));
  }, [selectedCrop, period, unit, market]);

  const filteredCrops = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rankings.items;
    return rankings.items.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.nameMr.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [rankings.items, search]);

  const decimals = unit === 'kg' ? 2 : 0;
  const isRising = (trend?.stats?.changePct ?? 0) >= 0;
  const strokeColor = isRising ? '#227446' : '#B64635';
  const fillId = isRising ? 'trendUpGrad' : 'trendDownGrad';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial font-bold text-3xl sm:text-4xl text-soil">{t('trendsTitle')}</h1>
          <p className="text-moss mt-1.5 text-sm sm:text-base">{t('trendsSub')}</p>
        </div>

        <div className="inline-flex rounded-xl bg-linen border border-sand p-1 text-sm font-semibold self-start">
          {['quintal', 'kg'].map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              className={`px-4 py-1.5 rounded-lg transition-all cursor-pointer ${
                unit === u ? 'bg-field text-white shadow-sm' : 'text-moss hover:text-soil'
              }`}
            >
              ₹ / {unitLabel(u)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left searchable crop sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 card-surface overflow-hidden">
          <div className="p-3 border-b border-sand bg-linen/60">
            <div className="relative">
              <Search className="w-4 h-4 text-moss absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('searchCrops')}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-sand text-sm text-soil placeholder:text-moss/70 focus:outline-none focus:ring-2 focus:ring-field/25 focus:border-field"
              />
            </div>
          </div>

          <div className="max-h-[540px] overflow-y-auto soft-scroll divide-y divide-sand/60">
            {filteredCrops.map((crop) => {
              const active = crop.id === selectedCrop;
              return (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => setParams({ crop: crop.id })}
                  className={`w-full px-4 py-3 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                    active ? 'bg-field-soft border-l-4 border-l-field' : 'hover:bg-cream'
                  }`}
                >
                  <div className="min-w-0">
                    <div className={`text-sm font-semibold truncate ${active ? 'text-field' : 'text-soil'}`}>
                      {cropName(crop)}
                    </div>
                    <div className="text-[11px] text-moss truncate">{crop.nameMr}</div>
                  </div>
                  {crop.hasData ? (
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-soil tabular-nums">
                        {formatINR(crop.latestPrice, decimals)}
                      </div>
                      <div
                        className={`text-[11px] font-semibold tabular-nums ${
                          crop.changePct >= 0 ? 'text-sprout' : 'text-terra'
                        }`}
                      >
                        {crop.changePct >= 0 ? `+${crop.changePct.toFixed(2)}%` : `${crop.changePct.toFixed(2)}%`}
                      </div>
                    </div>
                  ) : (
                    <span className="text-[11px] font-medium text-moss/80 bg-linen px-2 py-0.5 rounded-full">
                      {t('noData')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Chart + Top Movers */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-6">
          <div className="card-surface p-5 sm:p-6">
            {/* Top Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-sand">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-soil">
                    {trend?.crop ? cropName(trend.crop) : selectedCrop}
                  </h2>
                  {trend?.stats && <PriceBadge value={trend.stats.changePct} />}
                </div>
                {trend?.stats && (
                  <p className="text-xs text-moss mt-1 tabular-nums">
                    {trend.stats.points} {t('pointsRecorded')} · {t('asOf')} {formatDate(trend.stats.latestDate)}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={market}
                  onChange={(e) => setMarket(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-sand bg-cream text-xs sm:text-sm font-medium text-soil focus:outline-none focus:ring-2 focus:ring-field/25"
                >
                  <option value="all">{t('allMarketsAvg')}</option>
                  {(trend?.availableMarkets || []).map((m) => (
                    <option key={m.id} value={m.id}>
                      {marketName(m)} ({districtName(m.district)})
                    </option>
                  ))}
                </select>

                <div className="inline-flex rounded-xl bg-linen border border-sand p-0.5">
                  {PERIODS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPeriod(p.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        period === p.id ? 'bg-field text-white shadow-sm' : 'text-moss hover:text-soil'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {loading ? (
              <LoadingScreen />
            ) : !trend || trend.series.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-linen text-moss flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-lg text-soil">{t('noPriceDataTitle')}</h3>
                <p className="text-sm text-moss max-w-md mx-auto">{t('noPriceDataDesc')}</p>
              </div>
            ) : (
              <>
                <div className="h-[310px] w-full mt-5">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trend.series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="trendUpGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#227446" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#227446" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="trendDownGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#B64635" stopOpacity={0.24} />
                          <stop offset="95%" stopColor="#B64635" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ECE5D5" vertical={false} />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 11, fill: '#5C665E' }}
                        tickFormatter={(v) => v.slice(5)}
                        axisLine={{ stroke: '#E5DEC9' }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={['auto', 'auto']}
                        tick={{ fontSize: 11, fill: '#5C665E' }}
                        tickFormatter={(v) => `₹${v}`}
                        width={62}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#E5DEC9',
                          borderRadius: '12px',
                          boxShadow: '0 8px 24px rgba(27,77,62,0.12)',
                          fontSize: '12px',
                        }}
                        labelFormatter={(v) => formatDate(v)}
                        formatter={(val) => [formatINR(val, decimals), `Price / ${unitLabel(unit)}`]}
                      />
                      <Area
                        type="monotone"
                        dataKey="price"
                        stroke={strokeColor}
                        strokeWidth={2.5}
                        fill={`url(#${fillId})`}
                        activeDot={{ r: 5, fill: strokeColor, stroke: '#fff', strokeWidth: 2 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-5 border-t border-sand">
                  {[
                    { label: t('latest'), value: formatINR(trend.stats.latestPrice, decimals), sub: formatDate(trend.stats.latestDate) },
                    { label: t('previous'), value: formatINR(trend.stats.previousPrice, decimals), sub: formatDate(trend.stats.previousDate) },
                    {
                      label: t('change'),
                      value: `${trend.stats.changeAbs >= 0 ? '+' : ''}${formatINR(trend.stats.changeAbs, decimals)}`,
                      sub: `${trend.stats.changePct >= 0 ? '+' : ''}${trend.stats.changePct.toFixed(2)}%`,
                      color: trend.stats.changeAbs >= 0 ? 'text-sprout' : 'text-terra',
                    },
                    { label: t('lowest'), value: formatINR(trend.stats.lowest, decimals), sub: `per ${unitLabel(unit)}` },
                    { label: t('highest'), value: formatINR(trend.stats.highest, decimals), sub: `per ${unitLabel(unit)}` },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl bg-cream border border-sand/80 p-3.5">
                      <div className="text-[11px] font-semibold text-moss uppercase">{s.label}</div>
                      <div className={`font-display font-bold text-base mt-1 tabular-nums ${s.color || 'text-soil'}`}>
                        {s.value}
                      </div>
                      <div className="text-[11px] text-moss mt-0.5 tabular-nums">{s.sub}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Top Movers Card */}
          <div className="card-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="font-display font-bold text-lg text-soil">
                {t('topMovers')} ({period.toUpperCase()})
              </h3>
              <div className="inline-flex rounded-xl bg-linen border border-sand p-0.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setMoverTab('rising')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg cursor-pointer ${
                    moverTab === 'rising' ? 'bg-sprout text-white shadow-sm' : 'text-moss'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  {t('rising')}
                </button>
                <button
                  type="button"
                  onClick={() => setMoverTab('falling')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg cursor-pointer ${
                    moverTab === 'falling' ? 'bg-terra text-white shadow-sm' : 'text-moss'
                  }`}
                >
                  <TrendingDown className="w-3.5 h-3.5" />
                  {t('falling')}
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
              {(moverTab === 'rising' ? rankings.rising : rankings.falling).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setParams({ crop: m.id })}
                  className="p-3.5 rounded-xl bg-cream border border-sand hover:border-field/50 flex items-center justify-between gap-2 text-left transition-all cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-soil truncate">{cropName(m)}</div>
                    <div className="text-xs text-moss tabular-nums">{formatINR(m.latestPrice, decimals)}</div>
                  </div>
                  <PriceBadge value={m.changePct} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
