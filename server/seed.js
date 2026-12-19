import { db } from './db.js';
import { hashPassword } from './auth.js';

// Simple deterministic PRNG so demo data is stable & repeatable
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CROPS = [
  { id: 'bajra', name: 'Bajra', nameMr: 'बाजरी', category: 'Cereal', categoryMr: 'तृणधान्य', base: 2630, trend: 0.009, markets: ['jalgaon', 'pune', 'solapur', 'ahilyanagar'] },
  { id: 'cotton', name: 'Cotton', nameMr: 'कापूस', category: 'Cash crop', categoryMr: 'नगदी पीक', base: 7440, trend: 0.027, markets: ['amravati', 'jalgaon', 'nagpur', 'nanded', 'chh-sambhajinagar'] },
  { id: 'garlic', name: 'Garlic', nameMr: 'लसूण', category: 'Spice', categoryMr: 'मसाला', base: 11450, trend: -0.071, markets: ['pune', 'vashi', 'nashik', 'kolhapur'] },
  { id: 'gram', name: 'Gram (Chana)', nameMr: 'हरभरा', category: 'Pulse', categoryMr: 'कडधान्य', base: 5890, trend: 0.008, markets: ['latur', 'amravati', 'nagpur', 'solapur', 'pune'] },
  { id: 'grapes', name: 'Grapes', nameMr: 'द्राक्षे', category: 'Fruit', categoryMr: 'फळे', base: 6950, trend: 0.015, markets: ['nashik', 'sangli', 'pune', 'solapur'] },
  { id: 'jowar', name: 'Jowar', nameMr: 'ज्वारी', category: 'Cereal', categoryMr: 'तृणधान्य', base: 3320, trend: 0.018, markets: ['solapur', 'latur', 'pune', 'ahilyanagar', 'chh-sambhajinagar'] },
  { id: 'maize', name: 'Maize', nameMr: 'मका', category: 'Cereal', categoryMr: 'तृणधान्य', base: 2340, trend: 0.021, markets: ['chh-sambhajinagar', 'jalgaon', 'nashik', 'nanded', 'sangli'] },
  { id: 'onion', name: 'Onion', nameMr: 'कांदा', category: 'Vegetable', categoryMr: 'भाजीपाला', base: 1860, trend: -0.042, markets: ['lasalgaon', 'nashik', 'pune', 'vashi', 'solapur', 'ahilyanagar', 'kolhapur'] },
  { id: 'pomegranate', name: 'Pomegranate', nameMr: 'डाळिंब', category: 'Fruit', categoryMr: 'फळे', base: 8650, trend: 0.012, markets: ['solapur', 'nashik', 'ahilyanagar', 'pune'] },
  { id: 'potato', name: 'Potato', nameMr: 'बटाटा', category: 'Vegetable', categoryMr: 'भाजीपाला', base: 2150, trend: -0.025, markets: ['pune', 'vashi', 'nashik', 'kolhapur', 'sangli'] },
  { id: 'ragi', name: 'Ragi (Nachni)', nameMr: 'नाचणी', category: 'Cereal', categoryMr: 'तृणधान्य', base: 3800, trend: 0, markets: [] }, // Intentionally no price data yet to demonstrate honest empty state
  { id: 'soybean', name: 'Soybean', nameMr: 'सोयाबीन', category: 'Oilseed', categoryMr: 'तेलबिया', base: 4450, trend: -0.058, markets: ['latur', 'amravati', 'nagpur', 'nanded', 'chh-sambhajinagar', 'sangli'] },
  { id: 'tomato', name: 'Tomato', nameMr: 'टोमॅटो', category: 'Vegetable', categoryMr: 'भाजीपाला', base: 1580, trend: -0.016, markets: ['nashik', 'pune', 'vashi', 'kolhapur', 'sangli', 'chh-sambhajinagar'] },
  { id: 'tur', name: 'Tur (Pigeon Pea)', nameMr: 'तूर', category: 'Pulse', categoryMr: 'कडधान्य', base: 9850, trend: 0.006, markets: ['latur', 'amravati', 'nagpur', 'nanded', 'solapur'] },
  { id: 'turmeric', name: 'Turmeric', nameMr: 'हळद', category: 'Spice', categoryMr: 'मसाला', base: 13950, trend: -0.03, markets: ['sangli', 'nanded', 'latur', 'pune'] },
  { id: 'wheat', name: 'Wheat', nameMr: 'गहू', category: 'Cereal', categoryMr: 'तृणधान्य', base: 2820, trend: 0.004, markets: ['pune', 'nagpur', 'nashik', 'jalgaon', 'ahilyanagar', 'vashi'] },
];

const MARKETS = [
  { id: 'ahilyanagar', name: 'Ahilyanagar APMC', nameMr: 'अहिल्यानगर कृषी उत्पन्न बाजार', district: 'Ahilyanagar', code: 'MH-AHN' },
  { id: 'amravati', name: 'Amravati APMC', nameMr: 'अमरावती कृषी उत्पन्न बाजार', district: 'Amravati', code: 'MH-AMR' },
  { id: 'chh-sambhajinagar', name: 'Chh. Sambhajinagar APMC', nameMr: 'छ. संभाजीनगर कृषी उत्पन्न बाजार', district: 'Chhatrapati Sambhajinagar', code: 'MH-CSN' },
  { id: 'jalgaon', name: 'Jalgaon APMC', nameMr: 'जळगाव कृषी उत्पन्न बाजार', district: 'Jalgaon', code: 'MH-JAL' },
  { id: 'kolhapur', name: 'Kolhapur APMC', nameMr: 'कोल्हापूर कृषी उत्पन्न बाजार', district: 'Kolhapur', code: 'MH-KOL' },
  { id: 'lasalgaon', name: 'Lasalgaon APMC', nameMr: 'लासलगाव कृषी उत्पन्न बाजार', district: 'Nashik', code: 'MH-LSG' },
  { id: 'latur', name: 'Latur APMC', nameMr: 'लातूर कृषी उत्पन्न बाजार', district: 'Latur', code: 'MH-LAT' },
  { id: 'nagpur', name: 'Nagpur APMC', nameMr: 'नागपूर कृषी उत्पन्न बाजार', district: 'Nagpur', code: 'MH-NGP' },
  { id: 'nanded', name: 'Nanded APMC', nameMr: 'नांदेड कृषी उत्पन्न बाजार', district: 'Nanded', code: 'MH-NAN' },
  { id: 'nashik', name: 'Nashik APMC', nameMr: 'नाशिक कृषी उत्पन्न बाजार', district: 'Nashik', code: 'MH-NSK' },
  { id: 'pune', name: 'Pune APMC', nameMr: 'पुणे कृषी उत्पन्न बाजार', district: 'Pune', code: 'MH-PUN' },
  { id: 'sangli', name: 'Sangli APMC', nameMr: 'सांगली कृषी उत्पन्न बाजार', district: 'Sangli', code: 'MH-SNG' },
  { id: 'solapur', name: 'Solapur APMC', nameMr: 'सोलापूर कृषी उत्पन्न बाजार', district: 'Solapur', code: 'MH-SOL' },
  { id: 'vashi', name: 'Vashi APMC', nameMr: 'वाशी कृषी उत्पन्न बाजार', district: 'Thane', code: 'MH-VSH' },
];

const ARRIVAL_CONFIG = {
  onion: [
    { market: 'lasalgaon', dailyAvg: 9165 },
    { market: 'solapur', dailyAvg: 6575 },
    { market: 'pune', dailyAvg: 4082 },
    { market: 'vashi', dailyAvg: 3572 },
  ],
  soybean: [
    { market: 'latur', dailyAvg: 6850 },
    { market: 'amravati', dailyAvg: 4920 },
    { market: 'nagpur', dailyAvg: 3483 },
  ],
  tomato: [
    { market: 'nashik', dailyAvg: 4120 },
    { market: 'pune', dailyAvg: 3180 },
    { market: 'vashi', dailyAvg: 2125 },
  ],
  cotton: [
    { market: 'amravati', dailyAvg: 4410 },
    { market: 'jalgaon', dailyAvg: 3216 },
  ],
  potato: [{ market: 'pune', dailyAvg: 3905 }],
  wheat: [
    { market: 'nagpur', dailyAvg: 2180 },
    { market: 'pune', dailyAvg: 1690 },
  ],
  tur: [{ market: 'latur', dailyAvg: 2285 }],
  gram: [{ market: 'amravati', dailyAvg: 2025 }],
};

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

export function seedIfEmpty() {
  const cropCount = db.prepare('SELECT COUNT(*) AS count FROM crops').get().count;
  if (cropCount > 0) return false;

  console.log('Seeding KisanSetu SQLite database...');
  const rand = mulberry32(20261219);

  // 1. Seed Users (demo farmer, buyers, admin)
  const insertUser = db.prepare(`
    INSERT INTO users (role, full_name, phone, email, password_hash, district, village_or_city, business_name, business_type, preferred_lang, verified)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const farmer1 = insertUser.run(
    'farmer',
    'Ramesh Patil',
    '9876543210',
    'ramesh.patil@kisansetu.demo',
    hashPassword('Farmer123'),
    'Nashik',
    'Niphad',
    '',
    '',
    'en',
    1
  ).lastInsertRowid;

  const farmer2 = insertUser.run(
    'farmer',
    'Sunita Deshmukh',
    '9822011223',
    'sunita.d@kisansetu.demo',
    hashPassword('Farmer123'),
    'Latur',
    'Ausa',
    '',
    '',
    'mr',
    1
  ).lastInsertRowid;

  const farmer3 = insertUser.run(
    'farmer',
    'Prakash Shinde',
    '9765412345',
    'prakash.shinde@kisansetu.demo',
    hashPassword('Farmer123'),
    'Sangli',
    'Miraj',
    '',
    '',
    'mr',
    1
  ).lastInsertRowid;

  const buyer1 = insertUser.run(
    'buyer',
    'Vikram Kulkarni',
    '9876543211',
    'vikram@sahyadriagro.demo',
    hashPassword('Buyer123'),
    'Pune',
    'Market Yard, Pune',
    'Sahyadri Agro Traders',
    'trader',
    'en',
    1
  ).lastInsertRowid;

  const buyer2 = insertUser.run(
    'buyer',
    'Ananya Joshi',
    '9811122233',
    'procurement@deccanfoods.demo',
    hashPassword('Buyer123'),
    'Thane',
    'Vashi, Navi Mumbai',
    'Deccan Harvest Exports',
    'exporter',
    'en',
    1
  ).lastInsertRowid;

  const adminId = insertUser.run(
    'admin',
    'Mandi Administrator',
    '9876543212',
    'admin@kisansetu.demo',
    hashPassword('Admin123'),
    'Pune',
    'MSAMB Demo Cell',
    'KisanSetu Market Desk',
    'other',
    'en',
    1
  ).lastInsertRowid;

  // 2. Seed Crops & Markets
  const insertCrop = db.prepare(`
    INSERT INTO crops (id, name, name_mr, category, category_mr, base_price_qtl, unit_default)
    VALUES (?, ?, ?, ?, ?, ?, 'quintal')
  `);
  for (const c of CROPS) {
    insertCrop.run(c.id, c.name, c.nameMr, c.category, c.categoryMr, c.base);
  }

  const insertMarket = db.prepare(`
    INSERT INTO markets (id, name, name_mr, district, code, has_arrivals)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const arrivalMarketSet = new Set(
    Object.values(ARRIVAL_CONFIG).flat().map((x) => x.market)
  );
  for (const m of MARKETS) {
    insertMarket.run(m.id, m.name, m.nameMr, m.district, m.code, arrivalMarketSet.has(m.id) ? 1 : 0);
  }

  // 3. Seed 180 days of daily price records ending yesterday
  const insertPrice = db.prepare(`
    INSERT OR IGNORE INTO price_records (crop_id, market_id, price_date, min_price, modal_price, max_price, source, verified, entered_by)
    VALUES (?, ?, ?, ?, ?, ?, 'Sample data (demonstration)', 1, ?)
  `);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const TOTAL_DAYS = 180;

  db.exec('BEGIN TRANSACTION;');
  for (const crop of CROPS) {
    if (crop.markets.length === 0) continue;

    // Give each market a realistic regional price offset
    crop.markets.forEach((marketId, mIdx) => {
      const marketPremium =
        marketId === 'vashi'
          ? 1.09
          : marketId === 'jalgaon' && crop.id === 'bajra'
          ? 1.06
          : marketId === 'sangli' && crop.id === 'turmeric'
          ? 1.05
          : marketId === 'lasalgaon' && crop.id === 'onion'
          ? 0.99
          : marketId === 'ahilyanagar'
          ? 0.93
          : 0.95 + ((mIdx * 0.032) % 0.12);

      // Start price 180 days ago adjusted for recent 30d slope
      let walk = crop.base * marketPremium * (1 - crop.trend * 1.4);

      for (let d = TOTAL_DAYS; d >= 1; d--) {
        const dt = new Date(today.getTime() - d * 86400 * 1000);
        // Skip occasional Sundays for realistic APMC market days
        if (dt.getDay() === 0 && crop.id !== 'onion' && d > 2) continue;
        // Shorter history for pomegranate to match varied catalog depth
        if (crop.id === 'pomegranate' && d > 35) continue;

        const targetSlope = d <= 30 ? (crop.trend / 30) : (crop.trend / 180);
        const noise = (rand() - 0.49) * 0.022;
        const seasonal = Math.sin((TOTAL_DAYS - d) / 14) * 0.004;
        walk = walk * (1 + targetSlope + noise + seasonal);
        walk = Math.max(crop.base * 0.65, Math.min(crop.base * 1.38, walk));

        const modal = Math.round(walk / 5) * 5;
        const spread = Math.max(40, Math.round((modal * (0.06 + rand() * 0.05)) / 5) * 5);
        const minP = Math.max(100, modal - spread);
        const maxP = modal + spread;

        insertPrice.run(crop.id, marketId, formatDate(dt), minP, modal, maxP, adminId);
      }
    });
  }

  // 4. Seed 180 days of daily arrivals (strictly separate from price!)
  const insertArrival = db.prepare(`
    INSERT OR IGNORE INTO arrival_records (crop_id, market_id, arrival_date, quantity_qtl, source, verified, entered_by)
    VALUES (?, ?, ?, ?, 'Sample data (demonstration)', 1, ?)
  `);

  for (const [cropId, configs] of Object.entries(ARRIVAL_CONFIG)) {
    for (const cfg of configs) {
      for (let d = TOTAL_DAYS; d >= 1; d--) {
        const dt = new Date(today.getTime() - d * 86400 * 1000);
        if (dt.getDay() === 0 && d > 2) continue;
        const weekdayBoost = dt.getDay() === 1 || dt.getDay() === 5 ? 1.18 : 0.94;
        const variation = 0.72 + rand() * 0.56;
        const qty = Math.round(cfg.dailyAvg * weekdayBoost * variation);
        insertArrival.run(cropId, cfg.market, formatDate(dt), qty, adminId);
      }
    }
  }

  // 5. Seed Farmer Listings
  const insertListing = db.prepare(`
    INSERT INTO listings (farmer_id, crop_id, quantity_qtl, grade, expected_price_qtl, district, harvest_date, notes, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')
  `);
  const l1 = insertListing.run(
    farmer1,
    'onion',
    120,
    'A',
    1950,
    'Nashik',
    formatDate(new Date(today.getTime() - 5 * 86400 * 1000)),
    'Well-cured red Nashik onions, dry storage, ready for loading in 50kg mesh bags.'
  ).lastInsertRowid;
  insertListing.run(
    farmer1,
    'grapes',
    45,
    'A',
    7100,
    'Nashik',
    formatDate(new Date(today.getTime() + 4 * 86400 * 1000)),
    'Export-quality Thompson Seedless, Brix 18+.'
  );
  const l3 = insertListing.run(
    farmer2,
    'soybean',
    85,
    'A',
    4550,
    'Latur',
    formatDate(new Date(today.getTime() - 12 * 86400 * 1000)),
    'Cleaned yellow soybean, moisture under 10%.'
  ).lastInsertRowid;
  insertListing.run(
    farmer2,
    'tur',
    30,
    'B',
    9700,
    'Latur',
    formatDate(new Date(today.getTime() - 15 * 86400 * 1000)),
    'Fresh harvested red tur, farm-gate pickup available.'
  );
  insertListing.run(
    farmer3,
    'turmeric',
    28,
    'A',
    14200,
    'Sangli',
    formatDate(new Date(today.getTime() - 8 * 86400 * 1000)),
    'Rajapuri polished turmeric fingers, bright golden colour.'
  );

  // 6. Seed Buyer Requirements
  const insertReq = db.prepare(`
    INSERT INTO requirements (buyer_id, crop_id, quantity_qtl, grade_min, max_price_qtl, district, needed_by, notes, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open')
  `);
  const r1 = insertReq.run(
    buyer1,
    'onion',
    200,
    'A',
    2050,
    'Pune',
    formatDate(new Date(today.getTime() + 10 * 86400 * 1000)),
    'Looking for Nashik or Pune belt cured red onion. Immediate payment on weighment.'
  ).lastInsertRowid;
  insertReq.run(
    buyer1,
    'soybean',
    150,
    'B',
    4650,
    'Latur',
    formatDate(new Date(today.getTime() + 14 * 86400 * 1000)),
    'Bulk procurement for oil mill delivery; moisture ≤ 11%.'
  );
  insertReq.run(
    buyer2,
    'grapes',
    60,
    'A',
    7300,
    'Nashik',
    formatDate(new Date(today.getTime() + 7 * 86400 * 1000)),
    'Cold-chain pickup arranged from packhouse for export consignment.'
  );
  insertReq.run(
    buyer2,
    'turmeric',
    40,
    'A',
    14500,
    'Sangli',
    formatDate(new Date(today.getTime() + 20 * 86400 * 1000)),
    'High-curcumin Rajapuri fingers preferred.'
  );

  // 7. Seed Sample Inquiries
  const insertInquiry = db.prepare(`
    INSERT INTO inquiries (sender_id, receiver_id, listing_id, requirement_id, crop_id, offered_price_qtl, quantity_qtl, message, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertInquiry.run(
    buyer1,
    farmer1,
    l1,
    r1,
    'onion',
    1980,
    100,
    'Namaskar Ramesh ji, we can pick up 100 quintal Grade A onion from Niphad this week at ₹1,980/qtl with same-day bank transfer.',
    'pending'
  );
  insertInquiry.run(
    buyer1,
    farmer2,
    l3,
    null,
    'soybean',
    4520,
    85,
    'Interested in your entire 85 quintal Latur soybean lot. Please share moisture test confirmation.',
    'accepted'
  );

  db.exec('COMMIT;');
  console.log('Seed completed successfully.');
  return true;
}

// Run directly via `npm run seed`
const isMain = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isMain) {
  seedIfEmpty();
}
