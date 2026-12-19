import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calculator,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Sprout,
  TrendingUp,
  Handshake,
  BarChart3,
  FilePlus2,
} from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useI18n } from '../lib/i18n.jsx';
import { useReveal } from '../lib/useReveal.js';
import CropIcon from '../components/CropIcon.jsx';
import PriceBadge from '../components/PriceBadge.jsx';

function RevealSection({ children, className = '' }) {
  const [ref, visible] = useReveal(0.1);
  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`}>
      {children}
    </div>
  );
}

const BELTS = [
  { id: 'onion', region: 'Nashik & Lasalgaon', title: 'Onion & Grape Belt', mr: 'नाशिक कांदा व द्राक्ष पट्टा', tone: 'from-sprout-soft to-white' },
  { id: 'soybean', region: 'Latur & Marathwada', title: 'Soybean & Pulse Belt', mr: 'लातूर सोयाबीन व डाळ पट्टा', tone: 'from-harvest-soft to-white' },
  { id: 'turmeric', region: 'Sangli & Nanded', title: 'Golden Turmeric Belt', mr: 'सांगली हळद पट्टा', tone: 'from-[#FBF0D9] to-white' },
  { id: 'cotton', region: 'Amravati & Vidarbha', title: 'White Gold Cotton Belt', mr: 'विदर्भ कापूस पट्टा', tone: 'from-field-soft to-white' },
];

export default function Landing() {
  const { t, lang, cropName, marketName, formatINR, formatNumber, unitLabel } = useI18n();

  const [rankings, setRankings] = useState([]);
  const [overview, setOverview] = useState(null);

  // Quick hero rate check widget
  const [quickCrop, setQuickCrop] = useState('onion');
  const [quickData, setQuickData] = useState(null);

  // Category explorer
  const [selectedCat, setSelectedCat] = useState('All');

  // Extra income estimator widget
  const [calcCrop, setCalcCrop] = useState('onion');
  const [calcQty, setCalcQty] = useState(50);
  const [calcData, setCalcData] = useState(null);

  // Interactive 4-step selling journey
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    apiFetch('/api/prices/rankings?period=30d')
      .then((d) => setRankings((d.items || []).filter((i) => i.hasData)))
      .catch(() => {});
    apiFetch('/api/catalog/overview').then(setOverview).catch(() => {});
  }, []);

  useEffect(() => {
    apiFetch(`/api/prices/compare?crop=${encodeURIComponent(quickCrop)}&unit=quintal`)
      .then(setQuickData)
      .catch(() => setQuickData(null));
  }, [quickCrop]);

  useEffect(() => {
    apiFetch(`/api/prices/compare?crop=${encodeURIComponent(calcCrop)}&unit=quintal`)
      .then(setCalcData)
      .catch(() => setCalcData(null));
  }, [calcCrop]);

  const categories = useMemo(() => {
    const set = new Set(rankings.map((r) => r.category));
    return ['All', ...Array.from(set)];
  }, [rankings]);

  const displayedCrops = useMemo(() => {
    if (selectedCat === 'All') return rankings.slice(0, 8);
    return rankings.filter((r) => r.category === selectedCat);
  }, [rankings, selectedCat]);

  const spreadPerQtl = calcData?.summary?.difference || 0;
  const extraEarnings = Math.round(spreadPerQtl * calcQty);

  const steps = [
    {
      num: '01',
      short: t('step1Short'),
      title: t('step1Title'),
      desc: t('step1Desc'),
      icon: BarChart3,
      cta: t('navPrices'),
      to: '/prices',
    },
    {
      num: '02',
      short: t('step2Short'),
      title: t('step2Title'),
      desc: t('step2Desc'),
      icon: FilePlus2,
      cta: t('getStarted'),
      to: '/register',
    },
    {
      num: '03',
      short: t('step3Short'),
      title: t('step3Title'),
      desc: t('step3Desc'),
      icon: TrendingUp,
      cta: t('navTrends'),
      to: '/trends',
    },
    {
      num: '04',
      short: t('step4Short'),
      title: t('step4Title'),
      desc: t('step4Desc'),
      icon: Handshake,
      cta: t('signIn'),
      to: '/login',
    },
  ];

  return (
    <div className="overflow-x-clip">
      {/* 1. SUNLIT EDITORIAL SPLIT HERO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-12 sm:pb-16">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left editorial copy + live quick rate check */}
          <div className="lg:col-span-6 space-y-6">
            <div className="animate-fade-up inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-field-soft border border-field/15 text-field text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-harvest" />
              {t('heroEyebrow')}
            </div>

            <div className="animate-fade-up delay-1 space-y-2">
              <h1 className="font-editorial font-bold text-4xl sm:text-5xl xl:text-[3.7rem] leading-[1.06] text-soil">
                {t('heroTitle')}
                <br />
                <span className="text-field italic">{t('heroTitleAccent')}</span>
              </h1>
              <p className="text-sm sm:text-base font-semibold text-harvest-ink pt-1">
                {t('heroSubtitle')}
              </p>
            </div>

            <p className="animate-fade-up delay-2 text-moss text-base sm:text-lg leading-relaxed max-w-xl">
              {t('heroDesc')}
            </p>

            {/* Quick Rate Check Widget */}
            <div className="animate-fade-up delay-3 card-surface p-4 sm:p-5 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-field flex items-center gap-1.5">
                  <Sprout className="w-3.5 h-3.5 text-harvest" />
                  {t('quickCheckLabel')}
                </span>
                <select
                  value={quickCrop}
                  onChange={(e) => setQuickCrop(e.target.value)}
                  aria-label="Select crop"
                  className="px-3 py-1.5 rounded-xl bg-linen border border-sand text-xs sm:text-sm font-bold text-soil focus:outline-none focus:ring-2 focus:ring-field/20 cursor-pointer"
                >
                  {rankings.map((c) => (
                    <option key={c.id} value={c.id}>
                      {cropName(c)}
                    </option>
                  ))}
                </select>
              </div>

              {quickData?.summary ? (
                <div className="grid grid-cols-2 gap-3 mb-3.5">
                  <div className="rounded-xl bg-sprout-soft/75 border border-sprout/15 p-3">
                    <div className="text-[11px] font-semibold text-moss">{t('quickCheckBest')}</div>
                    <div className="font-display font-extrabold text-xl text-field tabular-nums mt-0.5">
                      {formatINR(quickData.summary.highestPrice)}
                      <span className="text-xs font-medium text-moss"> /{unitLabel('quintal')}</span>
                    </div>
                    <div className="text-xs font-semibold text-sprout truncate mt-0.5">
                      {marketName({ name: quickData.summary.highestMarket, nameMr: quickData.summary.highestMarketMr })}
                    </div>
                  </div>
                  <div className="rounded-xl bg-harvest-soft/80 border border-harvest/20 p-3">
                    <div className="text-[11px] font-semibold text-moss">{t('quickCheckDiff')}</div>
                    <div className="font-display font-extrabold text-xl text-harvest-ink tabular-nums mt-0.5">
                      +{formatINR(quickData.summary.difference)}
                    </div>
                    <div className="text-xs font-medium text-harvest-ink/80 truncate mt-0.5">
                      {quickData.summary.marketCount} {t('marketsLabel')}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-20 rounded-xl bg-linen animate-pulse mb-3.5" />
              )}

              <div className="flex flex-wrap gap-2.5">
                <Link
                  to={`/prices?crop=${quickCrop}`}
                  className="btn-smooth flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-field text-white font-semibold text-sm shadow-md shadow-field/15"
                >
                  {t('quickCheckBtn')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register"
                  className="btn-smooth inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-harvest text-white font-bold text-sm shadow-md shadow-harvest/20"
                >
                  {t('heroCtaSecondary')}
                </Link>
              </div>
            </div>
          </div>

          {/* Right Bespoke Farmland Visual with Floating Glass Badges */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl shadow-field/20 border border-white">
              <img
                src="/images/hero-farmland.jpg"
                alt="Sunlit terraced farmland in Maharashtra Sahyadri hills at sunrise"
                className="w-full h-[380px] sm:h-[490px] object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-field-dark/55 via-transparent to-transparent" />

              {/* Floating bottom caption inside visual */}
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                <div className="glass-pill rounded-2xl px-4 py-3 animate-float">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-sprout uppercase tracking-wider">
                    <Award className="w-3.5 h-3.5" />
                    Live Benchmark
                  </div>
                  <div className="font-display font-extrabold text-soil text-base mt-0.5 tabular-nums">
                    {quickData?.crop ? cropName(quickData.crop) : 'Onion'} ·{' '}
                    {quickData?.summary ? formatINR(quickData.summary.highestPrice) : '—'}
                  </div>
                  <div className="text-[11px] text-moss font-medium">
                    {quickData?.summary
                      ? marketName({ name: quickData.summary.highestMarket, nameMr: quickData.summary.highestMarketMr })
                      : 'Maharashtra APMC'}
                  </div>
                </div>

                {overview && (
                  <div className="glass-pill rounded-2xl px-4 py-3 animate-float-slow">
                    <div className="text-[11px] font-bold text-harvest-ink uppercase tracking-wider">
                      Verified Archive
                    </div>
                    <div className="font-display font-extrabold text-field text-lg tabular-nums leading-tight">
                      {formatNumber(overview.priceRecords)}+
                    </div>
                    <div className="text-[11px] text-moss font-medium">Dated APMC entries</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE CATEGORY CROP EXPLORER */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7">
          <div>
            <h2 className="font-editorial font-bold text-3xl sm:text-4xl text-soil">{t('exploreTitle')}</h2>
            <p className="text-moss mt-2 text-sm sm:text-base max-w-xl">{t('exploreSub')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                    active
                      ? 'bg-field text-white border-field shadow-sm'
                      : 'bg-white text-moss border-sand hover:border-field/40 hover:text-soil'
                  }`}
                >
                  {cat === 'All' ? t('catAll') : cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {displayedCrops.map((crop) => (
            <Link
              key={crop.id}
              to={`/prices?crop=${crop.id}`}
              className="card-surface card-surface-hover p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-2">
                <CropIcon category={crop.category} />
                <PriceBadge value={crop.changePct} />
              </div>
              <div>
                <div className="font-display font-bold text-base text-soil">{cropName(crop)}</div>
                <div className="text-xs text-moss">{lang === 'mr' ? crop.name : crop.nameMr}</div>
                <div className="font-display font-extrabold text-xl text-field mt-2 tabular-nums">
                  {formatINR(crop.latestPrice)}
                  <span className="text-xs font-medium text-moss"> /qtl</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </RevealSection>

      {/* 3. ASYMMETRIC BENTO GRID WITH EXTRA INCOME ESTIMATOR */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-2xl mb-8">
          <h2 className="font-editorial font-bold text-3xl sm:text-4xl text-soil">{t('bentoTitle')}</h2>
          <p className="text-moss mt-2">{t('bentoSub')}</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Interactive Golden Extra Income Estimator */}
          <div className="lg:col-span-7 harvest-card-bg border border-harvest/30 rounded-3xl p-6 sm:p-8 shadow-lg shadow-harvest/10 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 text-harvest-ink text-xs font-bold mb-4">
                <Calculator className="w-3.5 h-3.5" />
                Interactive Tool
              </div>
              <h3 className="font-editorial font-bold text-2xl sm:text-3xl text-soil">{t('calcTitle')}</h3>
              <p className="text-soil/75 text-sm mt-1.5 max-w-lg">{t('calcSub')}</p>

              <div className="grid sm:grid-cols-2 gap-4 mt-6">
                <div className="bg-white/85 rounded-2xl p-4 border border-harvest/20">
                  <label className="block text-xs font-bold text-moss uppercase tracking-wide mb-2">
                    Select Crop
                  </label>
                  <select
                    value={calcCrop}
                    onChange={(e) => setCalcCrop(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-cream border border-sand text-sm font-bold text-soil focus:outline-none cursor-pointer"
                  >
                    {rankings.map((c) => (
                      <option key={c.id} value={c.id}>
                        {cropName(c)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-white/85 rounded-2xl p-4 border border-harvest/20">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-moss uppercase tracking-wide">{t('calcQtyLabel')}</label>
                    <span className="font-display font-extrabold text-field text-base tabular-nums">
                      {calcQty} {unitLabel('quintal')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="200"
                    step="5"
                    value={calcQty}
                    onChange={(e) => setCalcQty(Number(e.target.value))}
                    className="harvest-slider mt-2"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 bg-field text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
              <div>
                <div className="text-xs font-semibold text-harvest-light uppercase tracking-wider">
                  {t('calcExtraLabel')}
                </div>
                <div className="font-display font-extrabold text-3xl sm:text-4xl tabular-nums mt-1">
                  +{formatINR(extraEarnings)}
                </div>
                <div className="text-xs text-white/75 mt-1">{t('calcFormula')}</div>
              </div>
              <Link
                to={`/prices?crop=${calcCrop}`}
                className="btn-smooth shrink-0 inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-harvest text-white font-bold text-sm"
              >
                See {calcCrop} yards
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Dignified Farmer Portrait Story Card */}
          <div className="lg:col-span-5 relative rounded-3xl overflow-hidden shadow-xl border border-sand min-h-[380px] group">
            <img
              src="/images/farmer-smartphone.jpg"
              alt="Smiling Maharashtra farmer checking market prices on smartphone in sunlit green field"
              className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-field-dark/90 via-field-dark/30 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-6 sm:p-7 text-white">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-[11px] font-bold text-harvest-light mb-2.5">
                <MapPin className="w-3.5 h-3.5" />
                36 Districts Covered
              </div>
              <h3 className="font-editorial font-bold text-2xl leading-snug">{t('bentoStoryTitle')}</h3>
              <p className="text-white/82 text-sm mt-2 leading-relaxed">{t('bentoStoryDesc')}</p>
            </div>
          </div>

          {/* Bottom Bento Row: Ranked Preview + Zero Guesswork Pledge */}
          <div className="lg:col-span-7 card-surface p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h3 className="font-display font-extrabold text-xl text-soil">{t('bentoCompareTitle')}</h3>
                <p className="text-sm text-moss mt-1">{t('bentoCompareDesc')}</p>
              </div>
              <Link to="/prices" className="text-xs font-bold text-field hover:underline shrink-0">
                View all →
              </Link>
            </div>
            <div className="space-y-3">
              {(quickData?.markets || []).slice(0, 3).map((m, idx) => {
                const top = quickData.markets[0]?.modalPrice || 1;
                const w = Math.max(20, Math.round((m.modalPrice / top) * 100));
                return (
                  <div key={m.marketId} className="p-3 rounded-2xl bg-cream border border-sand/80">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-bold text-soil">
                        <span className="text-harvest-ink mr-2">#{idx + 1}</span>
                        {marketName(m)}
                      </span>
                      <span className="font-extrabold text-field tabular-nums">{formatINR(m.modalPrice)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-linen overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          idx === 0 ? 'bg-gradient-to-r from-field to-harvest' : 'bg-field/60'
                        }`}
                        style={{ width: `${w}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 field-hero-bg rounded-3xl p-6 sm:p-7 text-white flex flex-col justify-between shadow-lg">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-white/12 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6 text-harvest-light" />
              </div>
              <h3 className="font-editorial font-bold text-2xl">{t('bentoTrustTitle')}</h3>
              <ul className="space-y-3 mt-4">
                {[t('bentoTrust1'), t('bentoTrust2'), t('bentoTrust3')].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-white/85 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-harvest-light shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              to="/arrivals"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-harvest-light hover:underline"
            >
              Inspect market arrival volumes <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </RevealSection>

      {/* 4. INTERACTIVE 4-STEP SELLING JOURNEY */}
      <RevealSection className="linen-section border-y border-sand py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-editorial font-bold text-3xl sm:text-4xl text-soil">{t('journeyTitle')}</h2>
            <p className="text-moss mt-2">{t('journeySub')}</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {steps.map((s, idx) => {
              const active = idx === activeStep;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-field text-white border-field shadow-lg shadow-field/15'
                      : 'bg-white text-soil border-sand hover:border-field/40'
                  }`}
                >
                  <div className={`text-xs font-extrabold tabular-nums ${active ? 'text-harvest-light' : 'text-moss'}`}>
                    STEP {s.num}
                  </div>
                  <div className="font-display font-bold text-sm sm:text-base mt-1">{s.short}</div>
                </button>
              );
            })}
          </div>

          <div className="card-surface p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-5 max-w-2xl">
              <div className="w-14 h-14 rounded-2xl bg-harvest-soft text-harvest-ink flex items-center justify-center shrink-0">
                {(() => {
                  const Icon = steps[activeStep].icon;
                  return <Icon className="w-7 h-7" />;
                })()}
              </div>
              <div>
                <h3 className="font-editorial font-bold text-2xl text-soil">{steps[activeStep].title}</h3>
                <p className="text-moss text-sm sm:text-base leading-relaxed mt-2">{steps[activeStep].desc}</p>
              </div>
            </div>
            <Link
              to={steps[activeStep].to}
              className="btn-smooth shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-field text-white font-semibold text-sm shadow-md"
            >
              {steps[activeStep].cta}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </RevealSection>

      {/* 5. MAHARASHTRA FARMING BELTS */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-8">
          <h2 className="font-editorial font-bold text-3xl sm:text-4xl text-soil">{t('beltsTitle')}</h2>
          <p className="text-moss mt-2">{t('beltsSub')}</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BELTS.map((b) => (
            <Link
              key={b.id}
              to={`/prices?crop=${b.id}`}
              className={`rounded-3xl p-6 bg-gradient-to-br ${b.tone} border border-sand card-surface-hover flex flex-col justify-between min-h-[175px]`}
            >
              <div>
                <div className="text-xs font-bold text-field uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {b.region}
                </div>
                <h3 className="font-display font-extrabold text-lg text-soil mt-2">{b.title}</h3>
                <p className="text-xs text-moss mt-1">{b.mr}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-field mt-4">
                Check live rates <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>

        {/* 6. WARM CLOSING CTA */}
        <div className="mt-16 rounded-[2rem] harvest-card-bg border border-harvest/30 p-8 sm:p-14 text-center shadow-xl shadow-harvest/10">
          <h2 className="font-editorial font-bold text-3xl sm:text-5xl text-soil max-w-2xl mx-auto leading-tight">
            {t('ctaTitle')}
          </h2>
          <p className="text-soil/75 mt-4 max-w-xl mx-auto text-sm sm:text-base">{t('ctaDesc')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="btn-smooth inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-field text-white font-bold text-sm shadow-lg shadow-field/20"
            >
              {t('heroCtaSecondary')}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/prices"
              className="btn-smooth inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white border border-sand text-field font-bold text-sm"
            >
              {t('heroCtaPrimary')}
            </Link>
          </div>
        </div>
      </RevealSection>
    </div>
  );
}
