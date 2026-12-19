import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  TrendingUp,
  Handshake,
  ShieldCheck,
  CalendarClock,
  Scale,
  Languages,
  Smartphone,
  CheckCircle2,
  UserPlus,
  Sprout,
  SearchCheck,
} from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useI18n } from '../lib/i18n.jsx';
import CropIcon from '../components/CropIcon.jsx';

export default function Landing() {
  const { t, cropName, formatINR, unitLabel } = useI18n();
  const [snapshot, setSnapshot] = useState([]);
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    apiFetch('/api/prices/rankings?period=30d')
      .then((d) => setSnapshot(d.snapshot || []))
      .catch(() => {});
    apiFetch('/api/catalog/overview')
      .then(setOverview)
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
        <div className="field-hero-bg rounded-3xl p-6 sm:p-10 lg:p-14 text-white shadow-xl shadow-field/15 overflow-hidden relative">
          <div className="grid lg:grid-cols-12 gap-10 items-center relative z-10">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/20 text-xs font-semibold text-harvest-light backdrop-blur-sm">
                <Sprout className="w-3.5 h-3.5" />
                {t('heroBadge')}
              </div>

              <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] tracking-tight text-white">
                {t('heroTitle')}
              </h1>

              <p className="text-white/82 text-base sm:text-lg max-w-xl leading-relaxed">
                {t('heroDesc')}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-harvest hover:bg-[#c57e15] text-white font-semibold text-sm shadow-lg shadow-black/20 transition-all"
                >
                  {t('heroCtaPrimary')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/prices"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm backdrop-blur-sm transition-all"
                >
                  {t('heroCtaSecondary')}
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs sm:text-sm text-white/80 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-harvest-light" />
                  {t('heroPill1')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Languages className="w-4 h-4 text-harvest-light" />
                  {t('heroPill2')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-harvest-light" />
                  {t('heroPill3')}
                </span>
              </div>
            </div>

            {/* Live Market Snapshot Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white text-soil shadow-2xl shadow-black/25 border border-sand overflow-hidden">
                <div className="px-5 py-4 bg-linen/70 border-b border-sand flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-sprout animate-pulse" />
                    <span className="font-display font-bold text-sm text-soil">{t('snapshotTitle')}</span>
                  </div>
                  <span className="text-xs font-medium text-moss">{t('snapshotPeriod')}</span>
                </div>

                <div className="divide-y divide-sand/70">
                  {snapshot.length === 0 ? (
                    <div className="p-5 space-y-3">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="h-10 rounded-lg bg-linen animate-pulse" />
                      ))}
                    </div>
                  ) : (
                    snapshot.map((item) => {
                      const up = item.changePct >= 0;
                      return (
                        <Link
                          key={item.id}
                          to={`/trends?crop=${item.id}`}
                          className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-cream transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <CropIcon category={item.category} size="sm" />
                            <div className="min-w-0">
                              <div className="font-semibold text-sm text-soil truncate">{cropName(item)}</div>
                              <div className="text-xs text-moss">/ {unitLabel('quintal')}</div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-bold text-sm text-soil tabular-nums">
                              {formatINR(item.latestPrice)}
                            </div>
                            <div
                              className={`text-xs font-semibold tabular-nums ${
                                up ? 'text-sprout' : 'text-terra'
                              }`}
                            >
                              {up ? `+${item.changePct.toFixed(2)}%` : `${item.changePct.toFixed(2)}%`}
                            </div>
                          </div>
                        </Link>
                      );
                    })
                  )}
                </div>

                <Link
                  to="/trends"
                  className="px-5 py-3.5 bg-field-soft/60 hover:bg-field-soft text-field text-sm font-semibold flex items-center justify-center gap-1.5 border-t border-sand transition-colors"
                >
                  {t('openTrends')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle trust metrics strip */}
        {overview && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-5">
            {[
              { label: t('tabCrops'), value: overview.crops, accent: 'text-field' },
              { label: t('tabMarkets'), value: overview.markets, accent: 'text-harvest-ink' },
              { label: 'Verified records', value: overview.priceRecords.toLocaleString('en-IN'), accent: 'text-sprout' },
              { label: 'Active listings', value: overview.activeListings, accent: 'text-river' },
            ].map((stat) => (
              <div key={stat.label} className="card-surface px-4 py-3.5 flex items-center justify-between">
                <span className="text-xs sm:text-sm font-medium text-moss">{stat.label}</span>
                <span className={`font-display font-extrabold text-xl tabular-nums ${stat.accent}`}>{stat.value}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* What you can do */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-soil">{t('whatTitle')}</h2>
          <p className="text-moss mt-2">{t('whatSub')}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: BarChart3,
              color: 'bg-field-soft text-field',
              title: t('card1Title'),
              desc: t('card1Desc'),
              linkText: t('card1Link'),
              to: '/prices',
            },
            {
              icon: TrendingUp,
              color: 'bg-sprout-soft text-sprout',
              title: t('card2Title'),
              desc: t('card2Desc'),
              linkText: t('card2Link'),
              to: '/trends',
            },
            {
              icon: Handshake,
              color: 'bg-harvest-soft text-harvest-ink',
              title: t('card3Title'),
              desc: t('card3Desc'),
              linkText: t('card3Link'),
              to: '/register',
            },
          ].map((c) => (
            <Link key={c.title} to={c.to} className="card-surface card-surface-hover p-6 flex flex-col">
              <div className={`w-12 h-12 rounded-2xl ${c.color} flex items-center justify-center mb-5`}>
                <c.icon className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-soil mb-2">{c.title}</h3>
              <p className="text-sm text-moss leading-relaxed flex-1">{c.desc}</p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-field mt-5">
                {c.linkText}
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="linen-section border-y border-sand py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-soil">{t('howTitle')}</h2>
            <p className="text-moss mt-2">{t('howSub')}</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { n: '01', icon: UserPlus, title: t('step1Title'), desc: t('step1Desc') },
              { n: '02', icon: Sprout, title: t('step2Title'), desc: t('step2Desc') },
              { n: '03', icon: SearchCheck, title: t('step3Title'), desc: t('step3Desc') },
              { n: '04', icon: Handshake, title: t('step4Title'), desc: t('step4Desc') },
            ].map((s) => (
              <div key={s.n} className="card-surface p-5 relative">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-field text-white flex items-center justify-center">
                    <s.icon className="w-5 h-5" />
                  </div>
                  <span className="font-display font-extrabold text-2xl text-sand-dark tabular-nums">{s.n}</span>
                </div>
                <h3 className="font-display font-bold text-base text-soil mb-1.5">{s.title}</h3>
                <p className="text-sm text-moss leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Built on honest data */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-soil">{t('honestTitle')}</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { icon: CalendarClock, bg: 'bg-harvest-soft text-harvest-ink', title: t('honest1Title'), desc: t('honest1Desc') },
            { icon: ShieldCheck, bg: 'bg-field-soft text-field', title: t('honest2Title'), desc: t('honest2Desc') },
            { icon: Scale, bg: 'bg-river-soft text-river', title: t('honest3Title'), desc: t('honest3Desc') },
          ].map((h) => (
            <div key={h.title} className="card-surface p-6">
              <div className={`w-10 h-10 rounded-xl ${h.bg} flex items-center justify-center mb-4`}>
                <h.icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-base text-soil mb-2">{h.title}</h3>
              <p className="text-sm text-moss leading-relaxed">{h.desc}</p>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 field-hero-bg rounded-3xl p-8 sm:p-12 text-center text-white shadow-xl shadow-field/15">
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl max-w-2xl mx-auto">{t('ctaTitle')}</h2>
          <p className="text-white/80 mt-3 max-w-xl mx-auto">{t('ctaDesc')}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-harvest hover:bg-[#c57e15] text-white font-semibold text-sm shadow-lg"
            >
              {t('heroCtaPrimary')}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/prices"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-semibold text-sm"
            >
              {t('heroCtaSecondary')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
