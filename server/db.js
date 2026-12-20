import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');
const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');

fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });

const dbPath = path.join(dataDir, 'bluepak.db');
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    subtitle TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL,
    price REAL NOT NULL,
    weight TEXT NOT NULL,
    badge TEXT NOT NULL DEFAULT '',
    image_url TEXT NOT NULL,
    stock INTEGER NOT NULL DEFAULT 100,
    featured INTEGER NOT NULL DEFAULT 1,
    rating REAL NOT NULL DEFAULT 4.9,
    accent_color TEXT NOT NULL DEFAULT '#C58B46',
    nutrition_json TEXT NOT NULL DEFAULT '{}',
    variants_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS hero_slides (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    eyebrow TEXT NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    cta_text TEXT NOT NULL DEFAULT 'Explore Collection',
    product_id INTEGER,
    image_url TEXT NOT NULL,
    theme_accent TEXT NOT NULL DEFAULT '#C58B46',
    sort_order INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    shipping_address TEXT NOT NULL,
    city TEXT NOT NULL,
    payment_method TEXT NOT NULL DEFAULT 'Cash on Delivery',
    payment_channel TEXT NOT NULL DEFAULT '',
    payment_reference TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    total_amount REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER,
    product_name TEXT NOT NULL,
    weight TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    business_name TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'New',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

const orderCols = db.prepare('PRAGMA table_info(orders)').all().map((c) => c.name);
if (!orderCols.includes('payment_method')) {
  db.exec("ALTER TABLE orders ADD COLUMN payment_method TEXT NOT NULL DEFAULT 'Cash on Delivery'");
}
if (!orderCols.includes('payment_channel')) {
  db.exec("ALTER TABLE orders ADD COLUMN payment_channel TEXT NOT NULL DEFAULT ''");
}
if (!orderCols.includes('payment_reference')) {
  db.exec("ALTER TABLE orders ADD COLUMN payment_reference TEXT NOT NULL DEFAULT ''");
}

const prodCols = db.prepare('PRAGMA table_info(products)').all().map((c) => c.name);
if (!prodCols.includes('variants_json')) {
  db.exec("ALTER TABLE products ADD COLUMN variants_json TEXT NOT NULL DEFAULT '[]'");
}

const BUTTER_VARIANTS = (base100g) => [
  { label: '50gm', price: Math.round(base100g * 0.55) },
  { label: '100gm', price: base100g },
  { label: '200gm', price: Math.round(base100g * 1.92) },
  { label: 'Half Kg (500gm)', price: Math.round(base100g * 4.55) },
  { label: '1 Kg', price: Math.round(base100g * 8.8) },
];

const CREAM_VARIANTS = (halfLiterPrice, fullLiterPrice) => [
  { label: 'Half Liter (500ml)', price: halfLiterPrice },
  { label: 'Full Liter (1L)', price: fullLiterPrice },
];

export function seedDatabase() {
  const adminUser = db.prepare("SELECT * FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1").get();
  if (!adminUser) {
    db.prepare(
      'INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)'
    ).run('admin@bluepak.com', 'Blue-Pak Master Admin', hashPassword('bluepak123'), 'admin');
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('admin_easy_pw_v1', '1')").run();
  } else {
    const migratedPw = db.prepare("SELECT value FROM settings WHERE key = 'admin_easy_pw_v1'").get();
    if (!migratedPw) {
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
        hashPassword('bluepak123'),
        adminUser.id
      );
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('admin_easy_pw_v1', '1')").run();
    }
  }

  const defaultSettings = {
    brand_name: 'BLUE-PAK',
    tagline: 'Pure Dairy & Royal Creamery • H.R Foods',
    whatsapp_number: '03332820530',
    support_email: 'orders@bluepak.com',
    hyderabad_address: 'Auto Bahn Road, Latifabad Unit 6, Hyderabad',
    delivery_fee_other: '250',
    delivery_fee_hyderabad: '0',
    bank_title: 'H.R Foods / Blue-Pak Dairy — Meezan Bank (PK42 MEZN 0002 8101 0458 2911)',
    easypaisa_number: '0333-2820530 (Blue-Pak Official)',
    jazzcash_number: '0333-2820530 (H.R Foods)',
    slider_interval_ms: '4500',
  };

  const insertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, v);
  }

  // Ensure Shaks Cream & old Shaks Cream hero slides are completely removed
  db.prepare("DELETE FROM products WHERE slug = 'shaks-cream' OR LOWER(name) LIKE '%shaks%'").run();
  db.prepare("DELETE FROM order_items WHERE LOWER(product_name) LIKE '%shaks%'").run();
  db.prepare("DELETE FROM hero_slides WHERE image_url = '/images/hero-cream.jpg' OR LOWER(title) LIKE '%shaks%'").run();

  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (productCount === 0) {
    const initialProducts = [
      {
        name: 'Salted Butter',
        slug: 'salted-butter',
        category: 'Butter',
        subtitle: 'Golden Cultured Table Butter with Sea Salt',
        description:
          'Slow-churned from fresh grass-fed cream and delicately seasoned with pure mineral sea salt crystals. Available in 50gm, 100gm, 200gm, Half Kg & 1 Kg packs.',
        price: 480,
        weight: '200gm Foil Block',
        badge: 'Best Seller',
        image_url: '/images/card-butter-curl.jpg',
        stock: 140,
        featured: 1,
        rating: 4.9,
        accent_color: '#C48B45',
        nutrition_json: JSON.stringify({ fat: '82%', moisture: '15.5%', origin: '100% Pure Cow Milk', salt: '1.8% Sea Salt' }),
        variants_json: JSON.stringify(BUTTER_VARIANTS(250)),
      },
      {
        name: 'Unsalted Butter',
        slug: 'unsalted-butter',
        category: 'Butter',
        subtitle: 'HR Foods Pure Butter Blend — Unsalted',
        description:
          'Made from daily gathered cream and properly pasteurized for flaky croissants, cookies, muffins, and pastries. Available in 50gm, 100gm, 200gm, Half Kg & 1 Kg.',
        price: 500,
        weight: '200gm Foil Block',
        badge: "Chef's Choice",
        image_url: '/images/hero-hr-butter-blend.jpg',
        stock: 115,
        featured: 1,
        rating: 4.9,
        accent_color: '#9A6324',
        nutrition_json: JSON.stringify({ fat: '82.5%', moisture: '16%', origin: 'Daily Gathered Cream', salt: '0g Unsalted' }),
        variants_json: JSON.stringify(BUTTER_VARIANTS(260)),
      },
      {
        name: 'White Butter',
        slug: 'white-butter',
        category: 'Butter',
        subtitle: 'Farm-Fresh Traditional Pure Makhan',
        description:
          'Light, airy, and snow-white traditional makhan churned daily at low temperatures without artificial color or preservatives. Available in 50gm, 100gm, 200gm, Half Kg & 1 Kg.',
        price: 1090,
        weight: 'Half Kg (500gm)',
        badge: 'Pure Makhan',
        image_url: '/images/card-white-butter.jpg',
        stock: 85,
        featured: 1,
        rating: 5.0,
        accent_color: '#2563EB',
        nutrition_json: JSON.stringify({ fat: '80%', moisture: '18%', origin: 'Fresh Farm Curd Cream', salt: '0g Natural' }),
        variants_json: JSON.stringify(BUTTER_VARIANTS(240)),
      },
      {
        name: 'Creamy Butter',
        slug: 'creamy-butter',
        category: 'Butter',
        subtitle: 'Ultra-Silky Spreadable Dairy Reserve',
        description:
          'Double-whipped for effortless spreadability straight from the fridge. Velvety caramelized dairy notes in 50gm, 100gm, 200gm, Half Kg & 1 Kg packs.',
        price: 520,
        weight: '200gm Gold Pack',
        badge: 'Ultra Silky',
        image_url: '/images/card-creamy-butter.jpg',
        stock: 96,
        featured: 1,
        rating: 4.8,
        accent_color: '#D97706',
        nutrition_json: JSON.stringify({ fat: '81%', moisture: '16.5%', origin: 'Double-Churned Cream', salt: '1.1% Mild Salt' }),
        variants_json: JSON.stringify(BUTTER_VARIANTS(270)),
      },
      {
        name: 'Whipping Cream',
        slug: 'whipping-cream',
        category: 'Cream',
        subtitle: 'Golden Prime Whip — High Heat-Resistance',
        description:
          'Extra over-run professional whip topping cream with high heat-resistance and zero milk fat separation. Choose Half Liter (500ml) or Full Liter (1L).',
        price: 520,
        weight: 'Half Liter (500ml)',
        badge: 'Extra Over-Run',
        image_url: '/images/whipping-cream-prime.jpg',
        stock: 130,
        featured: 1,
        rating: 4.9,
        accent_color: '#7E22CE',
        nutrition_json: JSON.stringify({ overrun: 'Extra High', resistance: 'High Heat-Resistance', storage: 'Keep Frozen -18°', sizes: 'Half & Full Liter' }),
        variants_json: JSON.stringify(CREAM_VARIANTS(520, 960)),
      },
      {
        name: 'Gold Whip',
        slug: 'gold-whip',
        category: 'Cream',
        subtitle: 'Green Valley Gold Whip — Excellent Stability Cream',
        description:
          'Green Valley Dairy Product & Foods Gold Whip crafted for patisserie stability, high heat-resistance, and rich velvety peaks. Available in Half Liter (500ml) & Full Liter (1L).',
        price: 550,
        weight: 'Full Liter (1L)',
        badge: 'Gold Reserve',
        image_url: '/images/hero-gold-whip.jpg',
        stock: 120,
        featured: 1,
        rating: 5.0,
        accent_color: '#D97706',
        nutrition_json: JSON.stringify({ stability: 'Excellent Peaks', resistance: 'High Heat-Resistance', origin: 'Green Valley Dairy', sizes: 'Half & Full Liter' }),
        variants_json: JSON.stringify(CREAM_VARIANTS(550, 1020)),
      },
    ];

    const insertProduct = db.prepare(`
      INSERT INTO products (
        name, slug, category, subtitle, description, price, weight,
        badge, image_url, stock, featured, rating, accent_color, nutrition_json, variants_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertedIds = {};
    for (const p of initialProducts) {
      const info = insertProduct.run(
        p.name,
        p.slug,
        p.category,
        p.subtitle,
        p.description,
        p.price,
        p.weight,
        p.badge,
        p.image_url,
        p.stock,
        p.featured,
        p.rating,
        p.accent_color,
        p.nutrition_json,
        p.variants_json
      );
      insertedIds[p.slug] = info.lastInsertRowid;
    }

    const insertSlide = db.prepare(`
      INSERT INTO hero_slides (eyebrow, title, subtitle, cta_text, product_id, image_url, theme_accent, sort_order, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    insertSlide.run(
      'GREEN VALLEY GOLD WHIP • NET WT 1KG',
      'Gold Whip High-Stability Cream',
      'Excellent whipping stability and high heat-resistance crafted for patisserie chefs, cakes, and fresh fruit desserts.',
      'Explore Gold Whip',
      insertedIds['gold-whip'],
      '/images/hero-gold-whip.jpg',
      '#D97706',
      1
    );
    insertSlide.run(
      'GOLDEN PRIME WHIP • EXTRA OVER-RUN',
      'Prime Whipping Topping Cream',
      'For the professionals — extra over-run, high heat-resistance whipping cream for bakery cakes and desserts.',
      'Explore Whipping Cream',
      insertedIds['whipping-cream'],
      '/images/whipping-cream-prime.jpg',
      '#9333EA',
      2
    );
    insertSlide.run(
      'H.R FOODS • 1000GMS UNSALTED BUTTER BLEND',
      'HR Foods Pure Butter Blend',
      'Made from daily gathered cream and properly pasteurized for flaky croissants, cookies, muffins, and artisan pastries.',
      'Shop Unsalted Butter',
      insertedIds['unsalted-butter'],
      '/images/hero-hr-butter-blend.jpg',
      '#C58B46',
      3
    );
    insertSlide.run(
      'H.R FOODS • 50GM TO 1 KG PURE BUTTER',
      'Asli Pure Farm-Churned Butter',
      'Pasteurized daily from fresh gathered cream into 50gm, 100gm, 200gm, Half Kg & 1 Kg golden blocks for artisan baking and wholesome tables.',
      'Shop Pure Butters',
      insertedIds['unsalted-butter'],
      '/images/hero-asli-butter.jpg',
      '#F4B942',
      4
    );
    insertSlide.run(
      'SIGNATURE BREAKFAST RESERVE • SALTED & UNSALTED',
      'Every Morning, A Gift of Pure Taste',
      'Whether it is crisp golden toast or flaky morning paratha, elevate every breakfast with Blue-Pak Slightly Salted & Unsalted Butter.',
      'Shop Breakfast Butter',
      insertedIds['salted-butter'],
      '/images/hero-bluepak-butter.jpg',
      '#60A5FA',
      5
    );

    const daysAgo = (days) =>
      new Date(Date.now() - days * 86400000).toISOString().slice(0, 19).replace('T', ' ');

    const orderCount = db.prepare('SELECT COUNT(*) AS count FROM orders').get().count;
    if (orderCount === 0) {
      const insertOrder = db.prepare(`
        INSERT INTO orders (order_number, customer_name, customer_email, customer_phone, shipping_address, city, payment_method, payment_channel, payment_reference, notes, total_amount, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, product_name, weight, quantity, unit_price)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      const o1 = insertOrder.run(
        'BP-2026-1041',
        'Ayesha Khan',
        'ayesha.khan@example.com',
        '03004518920',
        'Bungalow 14-B, Qasimabad Phase 1',
        'Hyderabad',
        'Cash on Delivery',
        'Doorstep COD',
        '',
        'Deliver chilled in morning slot',
        1920,
        'Delivered',
        daysAgo(5)
      );
      insertItem.run(o1.lastInsertRowid, insertedIds['salted-butter'], 'Salted Butter', '200gm', 2, 480);
      insertItem.run(o1.lastInsertRowid, insertedIds['whipping-cream'], 'Whipping Cream', 'Full Liter (1L)', 1, 960);

      const o2 = insertOrder.run(
        'BP-2026-1042',
        'Chef Hamza Tariq',
        'hamza.bakes@example.com',
        '03218894012',
        'Studio 8, Clifton Block 4',
        'Karachi',
        'Online Payment',
        'Meezan Bank Transfer',
        'MZN-984210',
        'Bakery wholesale sample order',
        2200,
        'Shipped',
        daysAgo(2)
      );
      insertItem.run(o2.lastInsertRowid, insertedIds['unsalted-butter'], 'Unsalted Butter', 'Half Kg (500gm)', 1, 1180);
      insertItem.run(o2.lastInsertRowid, insertedIds['gold-whip'], 'Gold Whip', 'Full Liter (1L)', 1, 1020);

      const o3 = insertOrder.run(
        'BP-2026-1043',
        'Zainab Malik',
        'zainab.m@example.com',
        '03335120094',
        'House 9, Latifabad Unit 7',
        'Hyderabad',
        'Cash on Delivery',
        'Doorstep COD',
        '',
        'Call on arrival',
        2110,
        'Processing',
        daysAgo(1)
      );
      insertItem.run(o3.lastInsertRowid, insertedIds['white-butter'], 'White Butter', 'Half Kg (500gm)', 1, 1090);
      insertItem.run(o3.lastInsertRowid, insertedIds['creamy-butter'], 'Creamy Butter', '200gm', 2, 510);

      const o4 = insertOrder.run(
        'BP-2026-1044',
        'Bilal Qureshi',
        'bilal.q@example.com',
        '03459012233',
        'Block H, Gulberg II',
        'Lahore',
        'Online Payment',
        'Easypaisa',
        'EP-773105',
        'Evening delivery preferred',
        2450,
        'Pending',
        daysAgo(0)
      );
      insertItem.run(o4.lastInsertRowid, insertedIds['salted-butter'], 'Salted Butter', '1 Kg', 1, 2200);
    }
  } else {
    // Sync existing DB with updated images and Gold Whip product
    db.prepare("UPDATE products SET image_url = '/images/hero-hr-butter-blend.jpg' WHERE slug = 'unsalted-butter'").run();
    db.prepare("UPDATE products SET image_url = '/images/whipping-cream-prime.jpg' WHERE slug = 'whipping-cream'").run();

    const goldWhipExists = db.prepare("SELECT id FROM products WHERE slug = 'gold-whip'").get();
    let goldWhipId = goldWhipExists?.id;
    if (!goldWhipExists) {
      const info = db
        .prepare(
          `INSERT INTO products (
            name, slug, category, subtitle, description, price, weight,
            badge, image_url, stock, featured, rating, accent_color, nutrition_json, variants_json
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          'Gold Whip',
          'gold-whip',
          'Cream',
          'Green Valley Gold Whip — Excellent Stability Cream',
          'Green Valley Dairy Product & Foods Gold Whip crafted for patisserie stability, high heat-resistance, and rich velvety peaks. Available in Half Liter (500ml) & Full Liter (1L).',
          550,
          'Full Liter (1L)',
          'Gold Reserve',
          '/images/hero-gold-whip.jpg',
          120,
          1,
          5.0,
          '#D97706',
          JSON.stringify({ stability: 'Excellent Peaks', resistance: 'High Heat-Resistance', origin: 'Green Valley Dairy', sizes: 'Half & Full Liter' }),
          JSON.stringify(CREAM_VARIANTS(550, 1020))
        );
      goldWhipId = info.lastInsertRowid;
    }

    const primeSlide = db.prepare("SELECT id FROM hero_slides WHERE image_url = '/images/whipping-cream-prime.jpg'").get();
    if (!primeSlide) {
      const whipProd = db.prepare("SELECT id FROM products WHERE slug = 'whipping-cream'").get();
      db.prepare(
        `INSERT INTO hero_slides (eyebrow, title, subtitle, cta_text, product_id, image_url, theme_accent, sort_order, active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
      ).run(
        'GOLDEN PRIME WHIP • EXTRA OVER-RUN',
        'Prime Whipping Topping Cream',
        'For the professionals — extra over-run, high heat-resistance whipping cream for bakery cakes and desserts.',
        'Explore Whipping Cream',
        whipProd?.id || goldWhipId,
        '/images/whipping-cream-prime.jpg',
        '#9333EA',
        2
      );
    }

    const existing = db.prepare('SELECT id, category, price, variants_json FROM products').all();
    const upd = db.prepare('UPDATE products SET variants_json = ? WHERE id = ?');
    for (const row of existing) {
      let parsed = [];
      try {
        parsed = JSON.parse(row.variants_json || '[]');
      } catch {
        parsed = [];
      }
      if (!Array.isArray(parsed) || parsed.length === 0) {
        const fallback =
          row.category === 'Cream'
            ? CREAM_VARIANTS(Math.round(row.price), Math.round(row.price * 1.85))
            : BUTTER_VARIANTS(250);
        upd.run(JSON.stringify(fallback), row.id);
      }
    }
  }
}
