import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';
import { DISTRICTS, GRADES } from '../districts.js';

const router = Router();

// GET /api/requirements — buyers see own unless scope=all; farmers see all open buyer requirements
router.get('/', requireAuth, (req, res) => {
  const scope = req.query.scope;
  if (req.user.role === 'buyer' && scope !== 'all') {
    const rows = db
      .prepare(
        `SELECT r.*, c.name AS cropName, c.name_mr AS cropNameMr,
                u.full_name AS buyerName, u.business_name AS businessName, u.business_type AS businessType
         FROM requirements r
         JOIN crops c ON c.id = r.crop_id
         JOIN users u ON u.id = r.buyer_id
         WHERE r.buyer_id = ?
         ORDER BY r.created_at DESC`
      )
      .all(req.user.id);
    return res.json({ requirements: rows });
  }

  const cropFilter = req.query.crop ? String(req.query.crop) : null;
  const where = ["r.status = 'open'"];
  const params = [];
  if (cropFilter) {
    where.push('r.crop_id = ?');
    params.push(cropFilter);
  }

  const rows = db
    .prepare(
      `SELECT r.*, c.name AS cropName, c.name_mr AS cropNameMr,
              u.full_name AS buyerName, u.business_name AS businessName, u.business_type AS businessType,
              u.phone AS buyerPhone, u.verified AS buyerVerified
       FROM requirements r
       JOIN crops c ON c.id = r.crop_id
       JOIN users u ON u.id = r.buyer_id
       WHERE ${where.join(' AND ')}
       ORDER BY r.created_at DESC`
    )
    .all(...params);

  res.json({ requirements: rows });
});

// POST /api/requirements
router.post('/', requireAuth, (req, res) => {
  if (req.user.role !== 'buyer' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only buyers can post procurement requirements.' });
  }

  const { cropId, quantityQtl, gradeMin, maxPriceQtl, district, neededBy, notes } = req.body || {};
  const crop = db.prepare('SELECT id FROM crops WHERE id = ?').get(String(cropId || ''));
  if (!crop) return res.status(400).json({ error: 'Please select a valid crop.' });

  const qty = Number(quantityQtl);
  const price = Number(maxPriceQtl);
  if (!Number.isFinite(qty) || qty <= 0) return res.status(400).json({ error: 'Quantity must be greater than zero.' });
  if (!Number.isFinite(price) || price <= 0) return res.status(400).json({ error: 'Target price must be greater than zero.' });

  const cleanGrade = GRADES.includes(gradeMin) ? gradeMin : 'B';
  const cleanDistrict = DISTRICTS.includes(district) ? district : req.user.district;

  const result = db
    .prepare(
      `INSERT INTO requirements (buyer_id, crop_id, quantity_qtl, grade_min, max_price_qtl, district, needed_by, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(req.user.id, crop.id, qty, cleanGrade, price, cleanDistrict, String(neededBy || ''), String(notes || '').trim());

  const created = db
    .prepare(
      `SELECT r.*, c.name AS cropName, c.name_mr AS cropNameMr
       FROM requirements r JOIN crops c ON c.id = r.crop_id
       WHERE r.id = ?`
    )
    .get(result.lastInsertRowid);

  res.status(201).json({ requirement: created });
});

// PATCH /api/requirements/:id
router.patch('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM requirements WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Requirement not found.' });
  if (existing.buyer_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not allowed.' });
  }
  const allowed = ['open', 'fulfilled', 'paused'];
  const status = allowed.includes(req.body?.status) ? req.body.status : existing.status;
  db.prepare('UPDATE requirements SET status = ? WHERE id = ?').run(status, id);
  res.json({ requirement: db.prepare('SELECT * FROM requirements WHERE id = ?').get(id) });
});

// DELETE /api/requirements/:id
router.delete('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM requirements WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Requirement not found.' });
  if (existing.buyer_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not allowed.' });
  }
  db.prepare('DELETE FROM requirements WHERE id = ?').run(id);
  res.json({ ok: true });
});

export default router;
