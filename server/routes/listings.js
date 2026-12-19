import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';
import { DISTRICTS, GRADES } from '../districts.js';

const router = Router();

// GET /api/listings — role-scoped listings view (buyers & admins see active marketplace; farmers see own)
router.get('/', requireAuth, (req, res) => {
  const scope = req.query.scope;
  if (req.user.role === 'farmer' && scope !== 'all') {
    const rows = db
      .prepare(
        `SELECT l.*, c.name AS cropName, c.name_mr AS cropNameMr,
                u.full_name AS farmerName, u.phone AS farmerPhone, u.village_or_city AS village
         FROM listings l
         JOIN crops c ON c.id = l.crop_id
         JOIN users u ON u.id = l.farmer_id
         WHERE l.farmer_id = ?
         ORDER BY l.created_at DESC`
      )
      .all(req.user.id);
    return res.json({ listings: rows });
  }

  const cropFilter = req.query.crop ? String(req.query.crop) : null;
  const districtFilter = req.query.district ? String(req.query.district) : null;
  const where = ["l.status = 'active'"];
  const params = [];

  if (cropFilter) {
    where.push('l.crop_id = ?');
    params.push(cropFilter);
  }
  if (districtFilter) {
    where.push('l.district = ?');
    params.push(districtFilter);
  }

  const rows = db
    .prepare(
      `SELECT l.*, c.name AS cropName, c.name_mr AS cropNameMr,
              u.full_name AS farmerName, u.phone AS farmerPhone, u.village_or_city AS village, u.verified AS farmerVerified
       FROM listings l
       JOIN crops c ON c.id = l.crop_id
       JOIN users u ON u.id = l.farmer_id
       WHERE ${where.join(' AND ')}
       ORDER BY l.created_at DESC`
    )
    .all(...params);

  res.json({ listings: rows });
});

// POST /api/listings — farmer creates a crop listing
router.post('/', requireAuth, (req, res) => {
  if (req.user.role !== 'farmer' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only farmers can create crop listings.' });
  }

  const { cropId, quantityQtl, grade, expectedPriceQtl, district, harvestDate, notes } = req.body || {};
  const crop = db.prepare('SELECT id FROM crops WHERE id = ?').get(String(cropId || ''));
  if (!crop) return res.status(400).json({ error: 'Please select a valid crop.' });

  const qty = Number(quantityQtl);
  const price = Number(expectedPriceQtl);
  if (!Number.isFinite(qty) || qty <= 0) return res.status(400).json({ error: 'Quantity must be greater than zero.' });
  if (!Number.isFinite(price) || price <= 0) return res.status(400).json({ error: 'Expected price must be greater than zero.' });

  const cleanGrade = GRADES.includes(grade) ? grade : 'A';
  const cleanDistrict = DISTRICTS.includes(district) ? district : req.user.district;

  const result = db
    .prepare(
      `INSERT INTO listings (farmer_id, crop_id, quantity_qtl, grade, expected_price_qtl, district, harvest_date, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(req.user.id, crop.id, qty, cleanGrade, price, cleanDistrict, String(harvestDate || ''), String(notes || '').trim());

  const created = db
    .prepare(
      `SELECT l.*, c.name AS cropName, c.name_mr AS cropNameMr
       FROM listings l JOIN crops c ON c.id = l.crop_id
       WHERE l.id = ?`
    )
    .get(result.lastInsertRowid);

  res.status(201).json({ listing: created });
});

// PATCH /api/listings/:id
router.patch('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Listing not found.' });
  if (existing.farmer_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not allowed to update this listing.' });
  }

  const allowedStatuses = ['active', 'matched', 'sold', 'paused'];
  const status = allowedStatuses.includes(req.body?.status) ? req.body.status : existing.status;
  const price = req.body?.expectedPriceQtl ? Number(req.body.expectedPriceQtl) : existing.expected_price_qtl;
  const qty = req.body?.quantityQtl ? Number(req.body.quantityQtl) : existing.quantity_qtl;

  db.prepare('UPDATE listings SET status = ?, expected_price_qtl = ?, quantity_qtl = ? WHERE id = ?').run(
    status,
    price,
    qty,
    id
  );

  const updated = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  res.json({ listing: updated });
});

// DELETE /api/listings/:id
router.delete('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Listing not found.' });
  if (existing.farmer_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not allowed to delete this listing.' });
  }
  db.prepare('DELETE FROM listings WHERE id = ?').run(id);
  res.json({ ok: true });
});

export default router;
