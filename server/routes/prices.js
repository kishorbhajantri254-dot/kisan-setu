import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

const PERIOD_DAYS = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  '6m': 180,
  '1y': 365,
  all: 3650,
};

function convertUnit(valueQtl, unit) {
  if (valueQtl == null) return null;
  if (unit === 'kg') return Number((valueQtl / 100).toFixed(2));
  if (unit === 'tonne') return Number((valueQtl * 10).toFixed(2));
  return Number(valueQtl.toFixed(2));
}

function getCutoffDate(period) {
  const days = PERIOD_DAYS[String(period).toLowerCase()] || 30;
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

// GET /api/prices/rankings?period=30d&unit=quintal
router.get('/rankings', (req, res) => {
  const period = String(req.query.period || '30d').toLowerCase();
  const unit = ['kg', 'quintal', 'tonne'].includes(req.query.unit) ? req.query.unit : 'quintal';
  const cutoff = getCutoffDate(period);

  const crops = db
    .prepare('SELECT id, name, name_mr AS nameMr, category, category_mr AS categoryMr FROM crops ORDER BY name ASC')
    .all();

  const avgSeriesStmt = db.prepare(`
    SELECT price_date AS date, AVG(modal_price) AS avgPrice
    FROM price_records
    WHERE crop_id = ? AND price_date >= ?
    GROUP BY price_date
    ORDER BY price_date ASC
  `);

  const latestAnyStmt = db.prepare(`
    SELECT price_date AS date, AVG(modal_price) AS avgPrice
    FROM price_records
    WHERE crop_id = ?
    GROUP BY price_date
    ORDER BY price_date DESC
    LIMIT 1
  `);

  const items = crops.map((crop) => {
    const series = avgSeriesStmt.all(crop.id, cutoff);
    if (series.length < 2) {
      const latestOnly = latestAnyStmt.get(crop.id);
      if (!latestOnly) {
        return { ...crop, hasData: false, latestPrice: null, previousPrice: null, changePct: null, latestDate: null, points: 0 };
      }
      return {
        ...crop,
        hasData: true,
        latestPrice: convertUnit(latestOnly.avgPrice, unit),
        previousPrice: convertUnit(latestOnly.avgPrice, unit),
        changePct: 0,
        latestDate: latestOnly.date,
        points: 1,
      };
    }
    const first = series[0];
    const last = series[series.length - 1];
    const changePct = first.avgPrice > 0 ? Number((((last.avgPrice - first.avgPrice) / first.avgPrice) * 100).toFixed(2)) : 0;
    return {
      ...crop,
      hasData: true,
      latestPrice: convertUnit(last.avgPrice, unit),
      previousPrice: convertUnit(first.avgPrice, unit),
      changeAbs: convertUnit(last.avgPrice - first.avgPrice, unit),
      changePct,
      latestDate: last.date,
      previousDate: first.date,
      points: series.length,
    };
  });

  const withData = items.filter((i) => i.hasData && i.changePct !== null);
  const rising = [...withData].filter((i) => i.changePct >= 0).sort((a, b) => b.changePct - a.changePct).slice(0, 6);
  const falling = [...withData].filter((i) => i.changePct < 0).sort((a, b) => a.changePct - b.changePct).slice(0, 6);
  const snapshot = [...withData].sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).slice(0, 5);

  res.json({ period, unit, items, rising, falling, snapshot });
});

// GET /api/prices/compare?crop=onion&unit=quintal
router.get('/compare', (req, res) => {
  const cropId = String(req.query.crop || 'onion');
  const unit = ['kg', 'quintal', 'tonne'].includes(req.query.unit) ? req.query.unit : 'quintal';

  const crop = db
    .prepare('SELECT id, name, name_mr AS nameMr, category, category_mr AS categoryMr FROM crops WHERE id = ?')
    .get(cropId);
  if (!crop) return res.status(404).json({ error: 'Crop not found' });

  const marketRows = db
    .prepare(
      `SELECT DISTINCT m.id, m.name, m.name_mr AS nameMr, m.district
       FROM price_records p
       JOIN markets m ON m.id = p.market_id
       WHERE p.crop_id = ?
       ORDER BY m.name ASC`
    )
    .all(cropId);

  const latestTwoStmt = db.prepare(`
    SELECT price_date AS date, min_price AS minPrice, modal_price AS modalPrice, max_price AS maxPrice, source, verified
    FROM price_records
    WHERE crop_id = ? AND market_id = ?
    ORDER BY price_date DESC
    LIMIT 2
  `);

  const comparisons = marketRows
    .map((m) => {
      const pair = latestTwoStmt.all(cropId, m.id);
      if (pair.length === 0) return null;
      const latest = pair[0];
      const prev = pair[1] || pair[0];
      const changePct = prev.modalPrice > 0 ? Number((((latest.modalPrice - prev.modalPrice) / prev.modalPrice) * 100).toFixed(2)) : 0;
      return {
        marketId: m.id,
        marketName: m.name,
        marketNameMr: m.nameMr,
        district: m.district,
        date: latest.date,
        minPrice: convertUnit(latest.minPrice, unit),
        modalPrice: convertUnit(latest.modalPrice, unit),
        maxPrice: convertUnit(latest.maxPrice, unit),
        changePct,
        source: latest.source,
        verified: Boolean(latest.verified),
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.modalPrice - a.modalPrice);

  if (comparisons.length === 0) {
    return res.json({ crop, unit, summary: null, markets: [] });
  }

  const highest = comparisons[0];
  const lowest = comparisons[comparisons.length - 1];
  const summary = {
    highestPrice: highest.modalPrice,
    highestMarket: highest.marketName,
    highestMarketMr: highest.marketNameMr,
    lowestPrice: lowest.modalPrice,
    lowestMarket: lowest.marketName,
    lowestMarketMr: lowest.marketNameMr,
    difference: Number((highest.modalPrice - lowest.modalPrice).toFixed(2)),
    marketCount: comparisons.length,
    latestDate: comparisons.map((c) => c.date).sort().at(-1),
  };

  res.json({ crop, unit, summary, markets: comparisons });
});

// GET /api/prices/trend?crop=bajra&period=30d&unit=quintal&market=all
router.get('/trend', (req, res) => {
  const cropId = String(req.query.crop || 'bajra');
  const period = String(req.query.period || '30d').toLowerCase();
  const unit = ['kg', 'quintal', 'tonne'].includes(req.query.unit) ? req.query.unit : 'quintal';
  const marketId = req.query.market && req.query.market !== 'all' ? String(req.query.market) : null;
  const cutoff = getCutoffDate(period);

  const crop = db
    .prepare('SELECT id, name, name_mr AS nameMr, category, category_mr AS categoryMr FROM crops WHERE id = ?')
    .get(cropId);
  if (!crop) return res.status(404).json({ error: 'Crop not found' });

  const availableMarkets = db
    .prepare(
      `SELECT DISTINCT m.id, m.name, m.name_mr AS nameMr, m.district
       FROM price_records p
       JOIN markets m ON m.id = p.market_id
       WHERE p.crop_id = ?
       ORDER BY m.name ASC`
    )
    .all(cropId);

  let rows;
  if (marketId) {
    rows = db
      .prepare(
        `SELECT price_date AS date, min_price AS minPrice, modal_price AS modalPrice, max_price AS maxPrice
         FROM price_records
         WHERE crop_id = ? AND market_id = ? AND price_date >= ?
         ORDER BY price_date ASC`
      )
      .all(cropId, marketId, cutoff);
  } else {
    rows = db
      .prepare(
        `SELECT price_date AS date, AVG(min_price) AS minPrice, AVG(modal_price) AS modalPrice, AVG(max_price) AS maxPrice
         FROM price_records
         WHERE crop_id = ? AND price_date >= ?
         GROUP BY price_date
         ORDER BY price_date ASC`
      )
      .all(cropId, cutoff);
  }

  const series = rows.map((r) => ({
    date: r.date,
    minPrice: convertUnit(r.minPrice, unit),
    price: convertUnit(r.modalPrice, unit),
    maxPrice: convertUnit(r.maxPrice, unit),
  }));

  let stats = null;
  if (series.length > 0) {
    const first = series[0];
    const last = series[series.length - 1];
    const prices = series.map((s) => s.price);
    const changeAbs = Number((last.price - first.price).toFixed(2));
    const changePct = first.price > 0 ? Number((((last.price - first.price) / first.price) * 100).toFixed(2)) : 0;
    stats = {
      latestPrice: last.price,
      latestDate: last.date,
      previousPrice: first.price,
      previousDate: first.date,
      changeAbs,
      changePct,
      lowest: Math.min(...prices),
      highest: Math.max(...prices),
      points: series.length,
    };
  }

  res.json({ crop, period, unit, marketId: marketId || 'all', availableMarkets, stats, series });
});

export default router;
