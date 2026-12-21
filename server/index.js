import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { db, seedDatabase } from './db.js';
import { createToken, hashPassword, requireAdmin, verifyPassword, verifyToken } from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const distDir = path.join(rootDir, 'dist');
const uploadsDir = path.join(publicDir, 'uploads');

seedDatabase();

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json({ limit: '5mb' }));
app.use('/images', express.static(path.join(publicDir, 'images')));
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    const base = path.basename(file.originalname, ext).replace(/[^a-z0-9-_]/gi, '-').toLowerCase();
    cb(null, `${base}-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function hydrateProduct(row) {
  if (!row) return null;
  let nutrition = {};
  let variants = [];
  try {
    nutrition = JSON.parse(row.nutrition_json || '{}');
  } catch {
    nutrition = {};
  }
  try {
    variants = JSON.parse(row.variants_json || '[]');
  } catch {
    variants = [];
  }
  return {
    ...row,
    featured: Boolean(row.featured),
    nutrition,
    variants: Array.isArray(variants) ? variants : [],
  };
}

function getSettingsMap() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', brand: 'Blue-Pak Dairy', timestamp: new Date().toISOString() });
});

// Public Store Settings
app.get('/api/settings', (_req, res) => {
  res.json({ settings: getSettingsMap() });
});

// Auth routes (supports password-only login or email+password)
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!password) {
    return res.status(400).json({ error: 'Password is required.' });
  }
  const user = email
    ? db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).trim().toLowerCase())
    : db.prepare("SELECT * FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1").get();

  const rawPw = String(password);
  const valid = user && (verifyPassword(rawPw, user.password_hash) || verifyPassword(rawPw.trim(), user.password_hash));
  if (!valid) {
    return res.status(401).json({ error: 'Incorrect admin password.' });
  }
  const token = createToken({ id: user.id, email: user.email, name: user.name, role: user.role });
  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
});

app.get('/api/auth/me', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const user = verifyToken(token);
  if (!user) return res.status(401).json({ error: 'Not authenticated' });
  res.json({ user });
});

// Public Products
app.get('/api/products', (req, res) => {
  const { category, search, featured } = req.query;
  let sql = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (featured === 'true') {
    sql += ' AND featured = 1';
  }
  if (search) {
    sql += ' AND (LOWER(name) LIKE ? OR LOWER(subtitle) LIKE ? OR LOWER(description) LIKE ?)';
    const term = `%${String(search).toLowerCase()}%`;
    params.push(term, term, term);
  }
  sql += ' ORDER BY featured DESC, id ASC';

  const rows = db.prepare(sql).all(...params).map(hydrateProduct);
  res.json({ products: rows });
});

app.get('/api/products/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ? OR slug = ?').get(req.params.id, req.params.id);
  if (!row) return res.status(404).json({ error: 'Product not found' });
  res.json({ product: hydrateProduct(row) });
});

// Public Hero Slides
app.get('/api/hero-slides', (_req, res) => {
  const slides = db
    .prepare(
      `SELECT hs.*, p.name AS product_name, p.price AS product_price, p.weight AS product_weight, p.category AS product_category
       FROM hero_slides hs
       LEFT JOIN products p ON hs.product_id = p.id
       WHERE hs.active = 1
       ORDER BY hs.sort_order ASC, hs.id ASC`
    )
    .all();
  res.json({ slides });
});

// Public Order Creation with Hyderabad COD-only & Other Cities Online Payment rule
app.post('/api/orders', (req, res) => {
  const {
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    city,
    payment_method,
    payment_channel,
    payment_reference,
    notes,
    items,
  } = req.body || {};

  if (!customer_name || !customer_email || !customer_phone || !shipping_address || !city) {
    return res.status(400).json({ error: 'Please complete all required delivery details.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your basket is empty.' });
  }

  const normalizedCity = String(city).trim().toLowerCase();
  const isHyderabad = normalizedCity === 'hyderabad';
  const settings = getSettingsMap();
  const deliveryFee = isHyderabad
    ? Number(settings.delivery_fee_hyderabad || 0)
    : Number(settings.delivery_fee_other || 250);

  const wantsOnline =
    !isHyderabad ||
    String(payment_method || '').toLowerCase() === 'online payment' ||
    ['easypaisa', 'jazzcash', 'bank transfer', 'meezan bank transfer'].includes(
      String(payment_channel || '').trim().toLowerCase()
    );

  const paymentMethod = wantsOnline ? 'Online Payment' : 'Cash on Delivery';
  const resolvedChannel = wantsOnline ? (payment_channel || '').trim() : 'Doorstep COD';
  const resolvedRef = wantsOnline ? (payment_reference || '').trim() : '';

  if (wantsOnline && (!resolvedChannel || !resolvedRef)) {
    return res.status(400).json({
      error: 'Please select Easypaisa, JazzCash, or Bank Transfer and enter your Transaction Reference ID.',
    });
  }

  let itemsTotal = 0;
  const resolvedItems = [];

  for (const item of items) {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.product_id);
    if (!product) {
      return res.status(400).json({ error: `Product ID ${item.product_id} no longer exists.` });
    }
    const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
    if (product.stock < qty) {
      return res.status(400).json({ error: `Insufficient stock for ${product.name}.` });
    }
    let variants = [];
    try {
      variants = JSON.parse(product.variants_json || '[]');
    } catch {
      variants = [];
    }
    const matchedVariant = item.weight
      ? variants.find((v) => v.label === item.weight)
      : null;
    const unitPrice = matchedVariant ? Number(matchedVariant.price) : Number(product.price);
    const chosenWeight = matchedVariant ? matchedVariant.label : product.weight;
    itemsTotal += unitPrice * qty;
    resolvedItems.push({ product, qty, unitPrice, chosenWeight });
  }

  const totalAmount = itemsTotal + deliveryFee;
  const orderNumber = `BP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  db.exec('BEGIN');
  try {
    const orderRes = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_name, customer_email, customer_phone,
          shipping_address, city, payment_method, payment_channel, payment_reference,
          notes, total_amount, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`
      )
      .run(
        orderNumber,
        customer_name.trim(),
        customer_email.trim(),
        customer_phone.trim(),
        shipping_address.trim(),
        city.trim(),
        paymentMethod,
        resolvedChannel,
        resolvedRef,
        (notes || '').trim(),
        totalAmount
      );

    const insertItem = db.prepare(
      `INSERT INTO order_items (order_id, product_id, product_name, weight, quantity, unit_price)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    const decrementStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

    for (const { product, qty, unitPrice, chosenWeight } of resolvedItems) {
      insertItem.run(orderRes.lastInsertRowid, product.id, product.name, chosenWeight, qty, unitPrice);
      decrementStock.run(qty, product.id);
    }
    db.exec('COMMIT');

    const created = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderRes.lastInsertRowid);
    const createdItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderRes.lastInsertRowid);
    res.status(201).json({ order: { ...created, items: createdItems, delivery_fee: deliveryFee } });
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(500).json({ error: 'Could not place order.', detail: err.message });
  }
});

// Public Order Tracking (by Order Number or Customer Phone)
app.get('/api/orders/track', (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    return res.status(400).json({ error: 'Please enter an Order Number (e.g. BP-2026-1041) or Phone number.' });
  }
  const cleanPhone = q.replace(/[\s-]/g, '');
  const orders = db
    .prepare(
      `SELECT id, order_number, customer_name, city, payment_method, payment_channel, total_amount, status, created_at
       FROM orders
       WHERE UPPER(order_number) = UPPER(?)
          OR REPLACE(REPLACE(customer_phone, ' ', ''), '-', '') LIKE ?
          OR LOWER(customer_email) = LOWER(?)
       ORDER BY id DESC
       LIMIT 5`
    )
    .all(q, `%${cleanPhone}%`, q);

  if (orders.length === 0) {
    return res.status(404).json({ error: `No Blue-Pak order found matching "${q}".` });
  }

  const getItems = db.prepare('SELECT product_name, weight, quantity, unit_price FROM order_items WHERE order_id = ?');
  const enriched = orders.map((o) => ({ ...o, items: getItems.all(o.id) }));
  res.json({ orders: enriched });
});

// Public Inquiry
app.post('/api/inquiries', (req, res) => {
  const { name, email, phone, business_name, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  const info = db
    .prepare('INSERT INTO inquiries (name, email, phone, business_name, message) VALUES (?, ?, ?, ?, ?)')
    .run(name.trim(), email.trim(), (phone || '').trim(), (business_name || '').trim(), message.trim());
  res.status(201).json({ id: info.lastInsertRowid, message: 'Inquiry received by Blue-Pak team.' });
});

// ================= ADMIN ROUTES =================

app.get('/api/admin/stats', requireAdmin, (_req, res) => {
  const productStats = db
    .prepare('SELECT COUNT(*) AS total, COALESCE(SUM(stock),0) AS totalStock, SUM(CASE WHEN stock < 20 THEN 1 ELSE 0 END) AS lowStock FROM products')
    .get();
  const orderStats = db
    .prepare(
      `SELECT COUNT(*) AS totalOrders,
              COALESCE(SUM(total_amount), 0) AS totalRevenue,
              COALESCE(AVG(total_amount), 0) AS avgOrderValue,
              SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingOrders,
              SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END) AS deliveredOrders
       FROM orders`
    )
    .get();
  const inquiryCount = db.prepare('SELECT COUNT(*) AS total FROM inquiries').get().total;
  const byCategory = db
    .prepare(
      `SELECT p.category,
              COUNT(DISTINCT p.id) AS count,
              COALESCE(SUM(p.stock),0) AS stock,
              COALESCE((SELECT SUM(oi.quantity * oi.unit_price)
                        FROM order_items oi
                        JOIN products p2 ON oi.product_id = p2.id
                        WHERE p2.category = p.category), 0) AS revenue
       FROM products p
       GROUP BY p.category`
    )
    .all();

  const byCity = db
    .prepare('SELECT city, COUNT(*) AS orders, SUM(total_amount) AS revenue FROM orders GROUP BY city ORDER BY revenue DESC')
    .all();

  const byStatus = db
    .prepare('SELECT status, COUNT(*) AS count FROM orders GROUP BY status')
    .all();

  const recentTrend = db
    .prepare(
      `SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS orders, SUM(total_amount) AS revenue
       FROM orders
       GROUP BY substr(created_at, 1, 10)
       ORDER BY day ASC
       LIMIT 14`
    )
    .all();

  res.json({
    products: productStats,
    orders: orderStats,
    inquiries: inquiryCount,
    categories: byCategory,
    cities: byCity,
    statuses: byStatus,
    trend: recentTrend,
  });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const updates = req.body || {};
  const upsert = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );
  for (const [k, v] of Object.entries(updates)) {
    if (v !== undefined && v !== null) {
      upsert.run(k, String(v));
    }
  }
  res.json({ settings: getSettingsMap() });
});

app.post('/api/admin/change-password', requireAdmin, (req, res) => {
  const { current_password, new_password } = req.body || {};
  if (!current_password || !new_password || String(new_password).length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user || !verifyPassword(current_password, user.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(new_password), req.user.id);
  res.json({ updated: true });
});

app.post('/api/admin/upload', requireAdmin, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image file provided.' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const {
    name,
    category,
    subtitle,
    description,
    price,
    weight,
    badge,
    image_url,
    stock,
    featured,
    accent_color,
    nutrition,
    variants,
  } = req.body || {};

  if (!name || !category || !description || price === undefined || !weight) {
    return res.status(400).json({ error: 'Name, category, description, price, and weight are required.' });
  }

  let baseSlug = slugify(name);
  if (!baseSlug) baseSlug = `product-${Date.now()}`;
  let slug = baseSlug;
  let counter = 1;
  while (db.prepare('SELECT id FROM products WHERE slug = ?').get(slug)) {
    slug = `${baseSlug}-${counter++}`;
  }

  const defaultVariants =
    Array.isArray(variants) && variants.length > 0
      ? variants
      : category.trim() === 'Cream'
        ? [
            { label: 'Half Liter (500ml)', price: Number(price) },
            { label: 'Full Liter (1L)', price: Math.round(Number(price) * 1.85) },
          ]
        : [
            { label: '50gm', price: Math.round(Number(price) * 0.3) },
            { label: '100gm', price: Math.round(Number(price) * 0.55) },
            { label: '200gm', price: Number(price) },
            { label: 'Half Kg (500gm)', price: Math.round(Number(price) * 2.35) },
            { label: '1 Kg', price: Math.round(Number(price) * 4.55) },
          ];

  const info = db
    .prepare(
      `INSERT INTO products (
        name, slug, category, subtitle, description, price, weight,
        badge, image_url, stock, featured, accent_color, nutrition_json, variants_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      name.trim(),
      slug,
      category.trim(),
      (subtitle || '').trim(),
      description.trim(),
      Number(price),
      weight.trim(),
      (badge || '').trim(),
      (image_url || '/images/card-butter-curl.jpg').trim(),
      parseInt(stock ?? 50, 10),
      featured ? 1 : 0,
      accent_color || '#C58B46',
      JSON.stringify(nutrition || { origin: '100% Pure Blue-Pak Dairy' }),
      JSON.stringify(defaultVariants)
    );

  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ product: hydrateProduct(created) });
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });

  const {
    name = existing.name,
    category = existing.category,
    subtitle = existing.subtitle,
    description = existing.description,
    price = existing.price,
    weight = existing.weight,
    badge = existing.badge,
    image_url = existing.image_url,
    stock = existing.stock,
    featured = Boolean(existing.featured),
    accent_color = existing.accent_color,
    nutrition,
    variants,
  } = req.body || {};

  const nutritionJson = nutrition ? JSON.stringify(nutrition) : existing.nutrition_json;
  const variantsJson = Array.isArray(variants) ? JSON.stringify(variants) : existing.variants_json;

  db.prepare(
    `UPDATE products SET
      name = ?, category = ?, subtitle = ?, description = ?,
      price = ?, weight = ?, badge = ?, image_url = ?,
      stock = ?, featured = ?, accent_color = ?, nutrition_json = ?, variants_json = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    String(name).trim(),
    String(category).trim(),
    String(subtitle).trim(),
    String(description).trim(),
    Number(price),
    String(weight).trim(),
    String(badge).trim(),
    String(image_url).trim(),
    parseInt(stock, 10),
    featured ? 1 : 0,
    String(accent_color),
    nutritionJson,
    variantsJson,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json({ product: hydrateProduct(updated) });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ deleted: true, id: Number(req.params.id) });
});

// Admin Hero Slides management
app.get('/api/admin/hero-slides', requireAdmin, (_req, res) => {
  const slides = db.prepare('SELECT * FROM hero_slides ORDER BY sort_order ASC, id ASC').all();
  res.json({ slides });
});

app.post('/api/admin/hero-slides', requireAdmin, (req, res) => {
  const { eyebrow, title, subtitle, cta_text, product_id, image_url, theme_accent, sort_order, active } = req.body || {};
  if (!title || !subtitle || !image_url) {
    return res.status(400).json({ error: 'Title, subtitle, and image URL are required.' });
  }
  const info = db
    .prepare(
      `INSERT INTO hero_slides (eyebrow, title, subtitle, cta_text, product_id, image_url, theme_accent, sort_order, active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      eyebrow || 'BLUE-PAK RESERVE',
      title,
      subtitle,
      cta_text || 'Explore Collection',
      product_id || null,
      image_url,
      theme_accent || '#C58B46',
      parseInt(sort_order ?? 10, 10),
      active === false ? 0 : 1
    );
  const created = db.prepare('SELECT * FROM hero_slides WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ slide: created });
});

app.delete('/api/admin/hero-slides/:id', requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT id FROM hero_slides WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Slide not found' });
  db.prepare('DELETE FROM hero_slides WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// Admin Orders
app.get('/api/admin/orders', requireAdmin, (_req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  const fullOrders = orders.map((o) => ({
    ...o,
    items: getItems.all(o.id),
  }));
  res.json({ orders: fullOrders });
});

app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const { status } = req.body || {};
  const allowed = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid order status' });
  }
  const existing = db.prepare('SELECT id FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Order not found' });
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  res.json({ order: updated });
});

// Admin Inquiries
app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
  const inquiries = db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all();
  res.json({ inquiries });
});

app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT id FROM inquiries WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Inquiry not found' });
  const { status } = req.body || {};
  db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status || 'Reviewed', req.params.id);
  const updated = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(req.params.id);
  res.json({ inquiry: updated });
});

// Unknown API 404 handler
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/images') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// JSON error handler (handles Multer & unexpected errors cleanly)
app.use((err, _req, res, _next) => {
  const status = err.status || 400;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Blue-Pak Dairy full-stack server running at http://localhost:${PORT}`);
});
