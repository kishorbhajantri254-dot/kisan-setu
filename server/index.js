import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import './db.js';
import { seedIfEmpty } from './seed.js';
import { attachUser } from './auth.js';

import metaRoutes from './routes/meta.js';
import priceRoutes from './routes/prices.js';
import arrivalRoutes from './routes/arrivals.js';
import authRoutes from './routes/auth.js';
import listingRoutes from './routes/listings.js';
import requirementRoutes from './routes/requirements.js';
import inquiryRoutes from './routes/inquiries.js';
import adminRoutes from './routes/admin.js';

seedIfEmpty();

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT || 4000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, '..', 'dist');

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(attachUser);

app.use('/api', metaRoutes);
app.use('/api/prices', priceRoutes);
app.use('/api/arrivals', arrivalRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/requirements', requirementRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'kisansetu-api' });
});

// Serve built frontend in production
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API route not found' });
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, (err) => {
  if (err) {
    console.error(`Failed to start KisanSetu API on port ${PORT}:`, err.message);
    process.exit(1);
  }
  console.log(`KisanSetu API listening on http://localhost:${PORT}`);
});
