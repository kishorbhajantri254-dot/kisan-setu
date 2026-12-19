import { Router } from 'express';
import { db } from '../db.js';
import { DISTRICTS, DISTRICTS_MR, UNITS, GRADES, BUSINESS_TYPES, STALE_DAYS } from '../districts.js';

const router = Router();

router.get('/meta', (_req, res) => {
  res.json({
    districts: DISTRICTS,
    districtsMr: DISTRICTS_MR,
    units: UNITS,
    grades: GRADES,
    businessTypes: BUSINESS_TYPES,
    staleDays: STALE_DAYS,
  });
});

router.get('/crops', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT c.id, c.name, c.name_mr AS nameMr, c.category, c.category_mr AS categoryMr,
              COUNT(DISTINCT p.market_id) AS marketCount,
              COUNT(p.id) AS recordCount,
              MAX(p.price_date) AS latestDate
       FROM crops c
       LEFT JOIN price_records p ON p.crop_id = c.id
       GROUP BY c.id
       ORDER BY c.name ASC`
    )
    .all();
  res.json({ crops: rows });
});

router.get('/markets', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT m.id, m.name, m.name_mr AS nameMr, m.district, m.code, m.has_arrivals AS hasArrivals,
              COUNT(DISTINCT p.crop_id) AS cropCount,
              COUNT(p.id) AS recordCount,
              MAX(p.price_date) AS latestDate
       FROM markets m
       LEFT JOIN price_records p ON p.market_id = m.id
       GROUP BY m.id
       ORDER BY m.name ASC`
    )
    .all();
  res.json({ markets: rows });
});

router.get('/catalog/overview', (_req, res) => {
  const crops = db.prepare('SELECT COUNT(*) AS count FROM crops').get().count;
  const markets = db.prepare('SELECT COUNT(*) AS count FROM markets').get().count;
  const priceRecords = db.prepare('SELECT COUNT(*) AS count FROM price_records').get().count;
  const arrivalRecords = db.prepare('SELECT COUNT(*) AS count FROM arrival_records').get().count;
  const latestDate = db.prepare('SELECT MAX(price_date) AS d FROM price_records').get().d;
  const activeListings = db.prepare("SELECT COUNT(*) AS count FROM listings WHERE status = 'active'").get().count;
  const openRequirements = db.prepare("SELECT COUNT(*) AS count FROM requirements WHERE status = 'open'").get().count;

  res.json({
    crops,
    markets,
    priceRecords,
    arrivalRecords,
    latestDate,
    activeListings,
    openRequirements,
  });
});

export default router;
