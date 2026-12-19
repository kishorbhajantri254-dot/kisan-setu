import { Router } from 'express';
import { db } from '../db.js';
import {
  SESSION_COOKIE,
  createSession,
  deleteSession,
  hashPassword,
  verifyPassword,
  sanitizeUser,
  setSessionCookie,
  clearSessionCookie,
  requireAuth,
} from '../auth.js';
import { DISTRICTS, BUSINESS_TYPES } from '../districts.js';

const router = Router();

router.get('/me', (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  res.json({ user: req.user });
});

router.post('/register', (req, res) => {
  const { role, fullName, phone, email, district, password, villageOrCity, businessName, businessType } = req.body || {};
  const cleanRole = role === 'buyer' ? 'buyer' : 'farmer';
  const cleanName = String(fullName || '').trim();
  const cleanPhone = String(phone || '').replace(/\D/g, '');
  const cleanEmail = email ? String(email).trim().toLowerCase() : null;
  const cleanDistrict = String(district || '').trim();
  const rawPassword = String(password || '');

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (cleanPhone.length < 10) {
    return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
  }
  if (!DISTRICTS.includes(cleanDistrict)) {
    return res.status(400).json({ error: 'Please select a valid Maharashtra district.' });
  }
  if (rawPassword.length < 8 || !/[a-zA-Z]/.test(rawPassword) || !/\d/.test(rawPassword)) {
    return res.status(400).json({ error: 'Password must be at least 8 characters and include letters and numbers.' });
  }

  const existingPhone = db.prepare('SELECT id FROM users WHERE phone = ?').get(cleanPhone);
  if (existingPhone) {
    return res.status(409).json({ error: 'An account with this mobile number already exists.' });
  }
  if (cleanEmail) {
    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existingEmail) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
  }

  const result = db
    .prepare(
      `INSERT INTO users (role, full_name, phone, email, password_hash, district, village_or_city, business_name, business_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      cleanRole,
      cleanName,
      cleanPhone,
      cleanEmail,
      hashPassword(rawPassword),
      cleanDistrict,
      String(villageOrCity || '').trim(),
      String(businessName || '').trim(),
      BUSINESS_TYPES.includes(businessType) ? businessType : ''
    );

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  const { token } = createSession(userRow.id);
  setSessionCookie(res, token);
  res.status(201).json({ user: sanitizeUser(userRow) });
});

router.post('/login', (req, res) => {
  const { identifier, password } = req.body || {};
  const idStr = String(identifier || '').trim();
  const rawPassword = String(password || '');

  if (!idStr || !rawPassword) {
    return res.status(400).json({ error: 'Please enter your mobile number/email and password.' });
  }

  const digits = idStr.replace(/\D/g, '');
  const userRow = idStr.includes('@')
    ? db.prepare('SELECT * FROM users WHERE email = ?').get(idStr.toLowerCase())
    : db.prepare('SELECT * FROM users WHERE phone = ?').get(digits || idStr);

  if (!userRow || !verifyPassword(rawPassword, userRow.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials. Please check and try again.' });
  }

  const { token } = createSession(userRow.id);
  setSessionCookie(res, token);
  res.json({ user: sanitizeUser(userRow) });
});

router.post('/logout', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (token) deleteSession(token);
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.patch('/profile', requireAuth, (req, res) => {
  const { fullName, district, villageOrCity, businessName, businessType, preferredLang } = req.body || {};
  const cleanName = String(fullName || req.user.fullName).trim();
  const cleanDistrict = DISTRICTS.includes(district) ? district : req.user.district;
  const cleanLang = preferredLang === 'mr' ? 'mr' : 'en';

  db.prepare(
    `UPDATE users
     SET full_name = ?, district = ?, village_or_city = ?, business_name = ?, business_type = ?, preferred_lang = ?
     WHERE id = ?`
  ).run(
    cleanName,
    cleanDistrict,
    String(villageOrCity ?? req.user.villageOrCity).trim(),
    String(businessName ?? req.user.businessName).trim(),
    BUSINESS_TYPES.includes(businessType) ? businessType : req.user.businessType,
    cleanLang,
    req.user.id
  );

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: sanitizeUser(updated) });
});

export default router;
