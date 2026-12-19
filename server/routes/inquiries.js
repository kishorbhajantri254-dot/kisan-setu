import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();

// GET /api/inquiries — user's sent & received inquiries
router.get('/', requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT i.*, c.name AS cropName, c.name_mr AS cropNameMr,
              s.full_name AS senderName, s.role AS senderRole, s.business_name AS senderBusiness, s.phone AS senderPhone, s.district AS senderDistrict,
              r.full_name AS receiverName, r.role AS receiverRole, r.business_name AS receiverBusiness, r.phone AS receiverPhone, r.district AS receiverDistrict
       FROM inquiries i
       JOIN crops c ON c.id = i.crop_id
       JOIN users s ON s.id = i.sender_id
       JOIN users r ON r.id = i.receiver_id
       WHERE i.sender_id = ? OR i.receiver_id = ?
       ORDER BY i.created_at DESC`
    )
    .all(req.user.id, req.user.id);

  res.json({ inquiries: rows });
});

// POST /api/inquiries — send an inquiry / offer
router.post('/', requireAuth, (req, res) => {
  const { receiverId, listingId, requirementId, cropId, offeredPriceQtl, quantityQtl, message } = req.body || {};
  const rId = Number(receiverId);
  if (!rId || rId === req.user.id) {
    return res.status(400).json({ error: 'Invalid recipient.' });
  }
  const receiver = db.prepare('SELECT id FROM users WHERE id = ?').get(rId);
  if (!receiver) return res.status(404).json({ error: 'Recipient not found.' });

  const crop = db.prepare('SELECT id FROM crops WHERE id = ?').get(String(cropId || ''));
  if (!crop) return res.status(400).json({ error: 'Invalid crop.' });

  const cleanMsg = String(message || '').trim();
  if (!cleanMsg) return res.status(400).json({ error: 'Please add a short message.' });

  const result = db
    .prepare(
      `INSERT INTO inquiries (sender_id, receiver_id, listing_id, requirement_id, crop_id, offered_price_qtl, quantity_qtl, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.user.id,
      rId,
      listingId ? Number(listingId) : null,
      requirementId ? Number(requirementId) : null,
      crop.id,
      offeredPriceQtl ? Number(offeredPriceQtl) : null,
      quantityQtl ? Number(quantityQtl) : null,
      cleanMsg
    );

  const created = db
    .prepare(
      `SELECT i.*, c.name AS cropName, c.name_mr AS cropNameMr
       FROM inquiries i JOIN crops c ON c.id = i.crop_id
       WHERE i.id = ?`
    )
    .get(result.lastInsertRowid);

  res.status(201).json({ inquiry: created });
});

// PATCH /api/inquiries/:id — accept or decline received inquiry
router.patch('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Inquiry not found.' });
  if (existing.receiver_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only the recipient can respond.' });
  }
  const status = req.body?.status === 'accepted' ? 'accepted' : 'declined';
  db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, id);
  res.json({ inquiry: db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id) });
});

export default router;
