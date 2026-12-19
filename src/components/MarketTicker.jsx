import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useI18n } from '../lib/i18n.jsx';

export default function MarketTicker() {
  const { cropName, formatINR } = useI18n();
  const [items, setItems] = useState([]);

  useEffect(() => {
    apiFetch('/api/prices/rankings?period=30d&unit=quintal')
      .then((d) => {
        const valid = (d.items || []).filter((i) => i.hasData);
        setItems(valid);
      })
      .catch(() => {});
  }, []);

  if (items.length === 0) return null;
  const loop = [...items, ...items];

  return (
    <div className="ticker-wrap bg-field text-white/95 border-b border-field-dark overflow-hidden select-none">
      <div className="ticker-track py-2">
        {loop.map((item, idx) => {
          const up = (item.changePct ?? 0) >= 0;
          return (
            <Link
              key={`${item.id}-${idx}`}
              to={`/trends?crop=${item.id}`}
              className="inline-flex items-center gap-2.5 px-5 border-r border-white/15 hover:bg-white/8 transition-colors text-xs whitespace-nowrap"
            >
              <span className="font-semibold text-white">{cropName(item)}</span>
              <span className="font-bold text-harvest-light tabular-nums">{formatINR(item.latestPrice)}</span>
              <span
                className={`inline-flex items-center gap-0.5 font-semibold tabular-nums ${
                  up ? 'text-[#7FE0A9]' : 'text-[#FFAD99]'
                }`}
              >
                {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {up ? `+${item.changePct.toFixed(1)}%` : `${item.changePct.toFixed(1)}%`}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
