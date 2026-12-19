import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

const PERIOD_DAYS = { '7d': 7, '30d': 30, '90d': 90, '6m': 180 };

function convertQty(qtl, unit) {
  if (unit === 'tonne') return Number((qtl / 10).toFixed(1));
  return Math.round(qtl);
}

function getCutoffDate(period) {
  const days = PERIOD_DAYS[String(period).toLowerCase()] || 30;
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

// GET /api/arrivals/summary?period=30d&unit=quintal
router.get('/summary', (req, res) => {
  const period = String(req.query.period || '30d').toLowerCase();
  const unit = req.query.unit === 'tonne' ? 'tonne' : 'quintal';
  const cutoff = getCutoffDate(period);

  const byCrop = db
    .prepare(
      `SELECT c.id AS cropId, c.name, c.name_mr AS nameMr,
              COUNT(DISTINCT a.market_id) AS marketCount,
              SUM(a.quantity_qtl) AS totalQtl,
              MAX(a.arrival_date) AS latestDate
       FROM arrival_records a
       JOIN crops c ON c.id = a.crop_id
       WHERE a.arrival_date >= ?
       GROUP BY c.id
       ORDER BY totalQtl DESC`
    )
    .all(cutoff)
    .map((r) => ({
      ...r,
      total: convertQty(r.totalQtl, unit),
    }));

  const latestDate = db.prepare('SELECT MAX(arrival_date) AS d FROM arrival_records').get().d;

  res.json({ period, unit, latestDate, crops: byCrop });
});

// GET /api/arrivals/series?crop=onion&period=30d&unit=quintal&market=all
router.get('/series', (req, res) => {
  const cropId = String(req.query.crop || 'onion');
  const period = String(req.query.period || '30d').toLowerCase();
  const unit = req.query.unit === 'tonne' ? 'tonne' : 'quintal';
  const marketId = req.query.market && req.query.market !== 'all' ? String(req.query.market) : null;
  const cutoff = getCutoffDate(period);

  const byMarket = db
    .prepare(
      `SELECT m.id AS marketId, m.name AS marketName, m.name_mr AS marketNameMr, m.district,
              SUM(a.quantity_qtl) AS totalQtl,
              COUNT(a.id) AS daysCount
       FROM arrival_records a
       JOIN markets m ON m.id = a.market_id
       WHERE a.crop_id = ? AND a.arrival_date >= ?
       GROUP BY m.id
       ORDER BY totalQtl DESC`
    )
    .all(cropId, cutoff)
    .map((r) => ({
      ...r,
      total: convertQty(r.totalQtl, unit),
    }));

  let rows;
  if (marketId) {
    rows = db
      .prepare(
        `SELECT arrival_date AS date, quantity_qtl AS qtyQtl
         FROM arrival_records
         WHERE crop_id = ? AND market_id = ? AND arrival_date >= ?
         ORDER BY arrival_date ASC`
      )
      .all(cropId, marketId, cutoff);
  } else {
    rows = db
      .prepare(
        `SELECT arrival_date AS date, SUM(quantity_qtl) AS qtyQtl
         FROM arrival_records
         WHERE crop_id = ? AND arrival_date >= ?
         GROUP BY arrival_date
         ORDER BY arrival_date ASC`
      )
      .all(cropId, cutoff);
  }

  const series = rows.map((r) => ({
    date: r.date,
    quantity: convertQty(r.qtyQtl, unit),
  }));

  res.json({ cropId, period, unit, marketId: marketId || 'all', markets: byMarket, series });
});

export default router;
