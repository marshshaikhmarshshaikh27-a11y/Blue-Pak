import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const TOKEN_SECRET = process.env.BLUEPAK_SECRET || 'bluepak-royal-dairy-2026-hmac-key';

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({ ...payload, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

export function verifyToken(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const [header, body, signature] = parts;
    const expected = crypto
      .createHmac('sha256', TOKEN_SECRET)
      .update(`${header}.${body}`)
      .digest('base64url');
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

const DATA_FILE = '/tmp/bluepak-vercel-store.json';

function butterVariants(base100g) {
  return [
    { label: '50gm', price: Math.round(base100g * 0.55) },
    { label: '100gm', price: base100g },
    { label: '200gm', price: Math.round(base100g * 1.92) },
    { label: 'Half Kg (500gm)', price: Math.round(base100g * 4.55) },
    { label: '1 Kg', price: Math.round(base100g * 8.8) },
  ];
}

function defaultState() {
  const daysAgo = (d) => new Date(Date.now() - d * 86400000).toISOString().slice(0, 19).replace('T', ' ');
  return {
    admin: {
      id: 1,
      email: 'admin@bluepak.com',
      name: 'Blue-Pak Master Admin',
      role: 'admin',
      password_hash: hashPassword('bluepak123'),
    },
    settings: {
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
    },
    products: [
      {
        id: 1,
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
        featured: true,
        rating: 4.9,
        accent_color: '#C48B45',
        nutrition: { fat: '82%', moisture: '15.5%', origin: '100% Pure Cow Milk', salt: '1.8% Sea Salt' },
        variants: butterVariants(250),
      },
      {
        id: 2,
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
        featured: true,
        rating: 4.9,
        accent_color: '#9A6324',
        nutrition: { fat: '82.5%', moisture: '16%', origin: 'Daily Gathered Cream', salt: '0g Unsalted' },
        variants: butterVariants(260),
      },
      {
        id: 3,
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
        featured: true,
        rating: 5.0,
        accent_color: '#2563EB',
        nutrition: { fat: '80%', moisture: '18%', origin: 'Fresh Farm Curd Cream', salt: '0g Natural' },
        variants: butterVariants(240),
      },
      {
        id: 4,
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
        featured: true,
        rating: 4.8,
        accent_color: '#D97706',
        nutrition: { fat: '81%', moisture: '16.5%', origin: 'Double-Churned Cream', salt: '1.1% Mild Salt' },
        variants: butterVariants(270),
      },
      {
        id: 5,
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
        featured: true,
        rating: 4.9,
        accent_color: '#7E22CE',
        nutrition: { overrun: 'Extra High', resistance: 'High Heat-Resistance', storage: 'Keep Frozen -18°', sizes: 'Half & Full Liter' },
        variants: [
          { label: 'Half Liter (500ml)', price: 520 },
          { label: 'Full Liter (1L)', price: 960 },
        ],
      },
      {
        id: 6,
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
        featured: true,
        rating: 5.0,
        accent_color: '#D97706',
        nutrition: { stability: 'Excellent Peaks', resistance: 'High Heat-Resistance', origin: 'Green Valley Dairy', sizes: 'Half & Full Liter' },
        variants: [
          { label: 'Half Liter (500ml)', price: 550 },
          { label: 'Full Liter (1L)', price: 1020 },
        ],
      },
    ],
    hero_slides: [
      {
        id: 1,
        eyebrow: 'GREEN VALLEY GOLD WHIP • NET WT 1KG',
        title: 'Gold Whip High-Stability Cream',
        subtitle:
          'Excellent whipping stability and high heat-resistance crafted for patisserie chefs, cakes, and fresh fruit desserts.',
        cta_text: 'Explore Gold Whip',
        product_id: 6,
        image_url: '/images/hero-gold-whip.jpg',
        theme_accent: '#D97706',
        sort_order: 1,
        active: 1,
      },
      {
        id: 2,
        eyebrow: 'H.R FOODS • 1000GMS UNSALTED BUTTER BLEND',
        title: 'HR Foods Pure Butter Blend',
        subtitle:
          'Made from daily gathered cream and properly pasteurized for flaky croissants, cookies, muffins, and artisan pastries.',
        cta_text: 'Shop Unsalted Butter',
        product_id: 2,
        image_url: '/images/hero-hr-butter-blend.jpg',
        theme_accent: '#C58B46',
        sort_order: 2,
        active: 1,
      },
      {
        id: 3,
        eyebrow: 'H.R FOODS • 50GM TO 1 KG PURE BUTTER',
        title: 'Asli Pure Farm-Churned Butter',
        subtitle:
          'Pasteurized daily from fresh gathered cream into 50gm, 100gm, 200gm, Half Kg & 1 Kg golden blocks for artisan baking and wholesome tables.',
        cta_text: 'Shop Pure Butters',
        product_id: 2,
        image_url: '/images/hero-asli-butter.jpg',
        theme_accent: '#F4B942',
        sort_order: 3,
        active: 1,
      },
      {
        id: 4,
        eyebrow: 'SIGNATURE BREAKFAST RESERVE • SALTED & UNSALTED',
        title: 'Every Morning, A Gift of Pure Taste',
        subtitle:
          'Whether it is crisp golden toast or flaky morning paratha, elevate every breakfast with Blue-Pak Slightly Salted & Unsalted Butter.',
        cta_text: 'Shop Breakfast Butter',
        product_id: 1,
        image_url: '/images/hero-bluepak-butter.jpg',
        theme_accent: '#60A5FA',
        sort_order: 4,
        active: 1,
      },
    ],
    orders: [
      {
        id: 1,
        order_number: 'BP-2026-1041',
        customer_name: 'Ayesha Khan',
        customer_email: 'ayesha.khan@example.com',
        customer_phone: '03004518920',
        shipping_address: 'Bungalow 14-B, Qasimabad Phase 1',
        city: 'Hyderabad',
        payment_method: 'Cash on Delivery',
        payment_channel: 'Doorstep COD',
        payment_reference: '',
        notes: 'Deliver chilled in morning slot',
        total_amount: 1920,
        status: 'Delivered',
        created_at: daysAgo(5),
        items: [
          { id: 1, product_id: 1, product_name: 'Salted Butter', weight: '200gm', quantity: 2, unit_price: 480 },
          { id: 2, product_id: 5, product_name: 'Whipping Cream', weight: 'Full Liter (1L)', quantity: 1, unit_price: 960 },
        ],
      },
      {
        id: 2,
        order_number: 'BP-2026-1042',
        customer_name: 'Chef Hamza Tariq',
        customer_email: 'hamza.bakes@example.com',
        customer_phone: '03218894012',
        shipping_address: 'Studio 8, Clifton Block 4',
        city: 'Karachi',
        payment_method: 'Online Payment',
        payment_channel: 'Meezan Bank Transfer',
        payment_reference: 'MZN-984210',
        notes: 'Bakery wholesale sample order',
        total_amount: 2200,
        status: 'Shipped',
        created_at: daysAgo(2),
        items: [
          { id: 3, product_id: 2, product_name: 'Unsalted Butter', weight: 'Half Kg (500gm)', quantity: 1, unit_price: 1180 },
          { id: 4, product_id: 6, product_name: 'Gold Whip', weight: 'Full Liter (1L)', quantity: 1, unit_price: 1020 },
        ],
      },
      {
        id: 3,
        order_number: 'BP-2026-1043',
        customer_name: 'Zainab Malik',
        customer_email: 'zainab.m@example.com',
        customer_phone: '03335120094',
        shipping_address: 'House 9, Latifabad Unit 7',
        city: 'Hyderabad',
        payment_method: 'Cash on Delivery',
        payment_channel: 'Doorstep COD',
        payment_reference: '',
        notes: 'Call on arrival',
        total_amount: 2110,
        status: 'Processing',
        created_at: daysAgo(1),
        items: [
          { id: 5, product_id: 3, product_name: 'White Butter', weight: 'Half Kg (500gm)', quantity: 1, unit_price: 1090 },
          { id: 6, product_id: 4, product_name: 'Creamy Butter', weight: '200gm', quantity: 2, unit_price: 510 },
        ],
      },
      {
        id: 4,
        order_number: 'BP-2026-1044',
        customer_name: 'Bilal Qureshi',
        customer_email: 'bilal.q@example.com',
        customer_phone: '03459012233',
        shipping_address: 'Block H, Gulberg II',
        city: 'Lahore',
        payment_method: 'Online Payment',
        payment_channel: 'Easypaisa',
        payment_reference: 'EP-773105',
        notes: 'Evening delivery preferred',
        total_amount: 2450,
        status: 'Pending',
        created_at: daysAgo(0),
        items: [
          { id: 7, product_id: 1, product_name: 'Salted Butter', weight: '1 Kg', quantity: 1, unit_price: 2200 },
        ],
      },
    ],
    inquiries: [],
  };
}

let memoryStore = null;

function loadStore() {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(DATA_FILE)) {
      memoryStore = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      return memoryStore;
    }
  } catch {
    // ignore read error and seed fresh
  }
  memoryStore = defaultState();
  saveStore(memoryStore);
  return memoryStore;
}

function saveStore(state) {
  memoryStore = state;
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(state));
  } catch {
    // in-memory fallback remains active
  }
}

export function getStore() {
  return loadStore();
}

export function persistStore(state) {
  saveStore(state);
}
