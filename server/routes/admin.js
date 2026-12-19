import { Router } from 'express';
import { db } from '../db.js';
import { requireRole, sanitizeUser } from '../auth.js';

const router = Router();
router.use(requireRole('admin'));

// GET /api/admin/overview
router.get('/overview', (_req, res) => {
  const usersCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  const farmersCount = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'farmer'").get().count;
  const buyersCount = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'buyer'").get().count;
  const listingsCount = db.prepare('SELECT COUNT(*) AS count FROM listings').get().count;
  const requirementsCount = db.prepare('SELECT COUNT(*) AS count FROM requirements').get().count;
  const priceRecords = db.prepare('SELECT COUNT(*) AS count FROM price_records').get().count;
  const arrivalRecords = db.prepare('SELECT COUNT(*) AS count FROM arrival_records').get().count;
  const inquiriesCount = db.prepare('SELECT COUNT(*) AS count FROM inquiries').get().count;

  const recentPrices = db
    .prepare(
      `SELECT p.id, p.price_date AS date, p.min_price AS minPrice, p.modal_price AS modalPrice, p.max_price AS maxPrice,
              p.source, p.verified, c.name AS cropName, m.name AS marketName
       FROM price_records p
       JOIN crops c ON c.id = p.crop_id
       JOIN markets m ON m.id = p.market_id
       ORDER BY p.created_at DESC, p.price_date DESC
       LIMIT 12`
    )
    .all();

  const users = db
    .prepare('SELECT * FROM users ORDER BY created_at DESC LIMIT 30')
    .all()
    .map(sanitizeUser);

  res.json({
    stats: {
      usersCount,
      farmersCount,
      buyersCount,
      listingsCount,
      requirementsCount,
      priceRecords,
      arrivalRecords,
      inquiriesCount,
    },
    recentPrices,
    users,
  });
});

// POST /api/admin/prices — upsert a verified mandi price record
router.post('/prices', (req, res) => {
  const { cropId, marketId, priceDate, minPrice, modalPrice, maxPrice, source } = req.body || {};
  const crop = db.prepare('SELECT id FROM crops WHERE id = ?').get(String(cropId || ''));
  const market = db.prepare('SELECT id FROM markets WHERE id = ?').get(String(marketId || ''));
  if (!crop || !market) {
    return res.status(400).json({ error: 'Valid crop and market are required.' });
  }
  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(String(priceDate || ''))
    ? String(priceDate)
    : new Date().toISOString().slice(0, 10);

  const modal = Number(modalPrice);
  const min = Number(minPrice || Math.round(modal * 0.92));
  const max = Number(maxPrice || Math.round(modal * 1.08));
  if (!Number.isFinite(modal) || modal <= 0) {
    return res.status(400).json({ error: 'Modal price must be a positive number.' });
  }

  db.prepare(
    `INSERT INTO price_records (crop_id, market_id, price_date, min_price, modal_price, max_price, source, verified, entered_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
     ON CONFLICT(crop_id, market_id, price_date)
     DO UPDATE SET min_price = excluded.min_price, modal_price = excluded.modal_price, max_price = excluded.max_price,
                   source = excluded.source, verified = 1, entered_by = excluded.entered_by, created_at = datetime('now')`
  ).run(crop.id, market.id, dateStr, min, modal, max, String(source || 'Admin verified APMC entry'), req.user.id);

  res.status(201).json({ ok: true });
});

// POST /api/admin/arrivals — upsert a verified arrival record
router.post('/arrivals', (req, res) => {
  const { cropId, marketId, arrivalDate, quantityQtl, source } = req.body || {};
  const crop = db.prepare('SELECT id FROM crops WHERE id = ?').get(String(cropId || ''));
  const market = db.prepare('SELECT id FROM markets WHERE id = ?').get(String(marketId || ''));
  if (!crop || !market) {
    return res.status(400).json({ error: 'Valid crop and market are required.' });
  }
  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(String(arrivalDate || ''))
    ? String(arrivalDate)
    : new Date().toISOString().slice(0, 10);
  const qty = Number(quantityQtl);
  if (!Number.isFinite(qty) || qty < 0) {
    return res.status(400).json({ error: 'Quantity must be zero or positive.' });
  }

  db.prepare(
    `INSERT INTO arrival_records (crop_id, market_id, arrival_date, quantity_qtl, source, verified, entered_by)
     VALUES (?, ?, ?, ?, ?, 1, ?)
     ON CONFLICT(crop_id, market_id, arrival_date)
     DO UPDATE SET quantity_qtl = excluded.quantity_qtl, source = excluded.source, verified = 1, entered_by = excluded.entered_by, created_at = datetime('now')`
  ).run(crop.id, market.id, dateStr, qty, String(source || 'Admin verified APMC entry'), req.user.id);

  res.status(201).json({ ok: true });
});

// PATCH /api/admin/users/:id/verify
router.patch('/users/:id/verify', (req, res) => {
  const id = Number(req.params.id);
  const verified = req.body?.verified ? 1 : 0;
  db.prepare('UPDATE users SET verified = ? WHERE id = ?').run(verified, id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!updated) return res.status(404).json({ error: 'User not found.' });
  res.json({ user: sanitizeUser(updated) });
});

export default router;
