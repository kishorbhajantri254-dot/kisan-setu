import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function PriceBadge({ value, className = '' }) {
  if (value == null || Number.isNaN(Number(value))) {
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-linen text-moss ${className}`}>
        <Minus className="w-3 h-3" /> —
      </span>
    );
  }
  const num = Number(value);
  const isUp = num > 0;
  const isDown = num < 0;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums ${
        isUp
          ? 'bg-sprout-soft text-sprout'
          : isDown
          ? 'bg-terra-soft text-terra'
          : 'bg-linen text-moss'
      } ${className}`}
    >
      {isUp ? <TrendingUp className="w-3 h-3" /> : isDown ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
      {isUp ? `+${num.toFixed(2)}%` : `${num.toFixed(2)}%`}
    </span>
  );
}
