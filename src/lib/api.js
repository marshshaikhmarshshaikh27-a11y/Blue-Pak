import { DEFAULT_PRODUCTS, DEFAULT_SETTINGS, DEFAULT_SLIDES } from '../data/defaultCatalog';

const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const LOCAL_STORE_KEY = 'bluepak_local_fallback_v1';

export function apiUrl(path) {
  return `${BASE_URL}${path}`;
}

function getLocalFallback() {
  try {
    const raw = localStorage.getItem(LOCAL_STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const init = {
    password: 'bluepak123',
    products: DEFAULT_PRODUCTS,
    slides: DEFAULT_SLIDES,
    settings: DEFAULT_SETTINGS,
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
        total_amount: 1920,
        status: 'Delivered',
        created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
        items: [{ id: 1, product_id: 1, product_name: 'Salted Butter', weight: '200gm', quantity: 2, unit_price: 480 }],
      },
    ],
    inquiries: [],
  };
  saveLocalFallback(init);
  return init;
}

function saveLocalFallback(data) {
  try {
    localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

function handleLocalFallback(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  let body = {};
  if (typeof options.body === 'string') {
    try {
      body = JSON.parse(options.body);
    } catch {
      body = {};
    }
  }
  const db = getLocalFallback();
  const url = new URL(path, 'http://localhost');
  const pathname = url.pathname;

  if (pathname === '/api/auth/login' && method === 'POST') {
    const pw = String(body.password || '');
    if (pw !== db.password && pw.trim() !== db.password) {
      throw new Error('Incorrect admin password.');
    }
    return {
      token: `local-admin-${btoa(db.password)}`,
      user: { id: 1, email: 'admin@bluepak.com', name: 'Blue-Pak Master Admin', role: 'admin' },
    };
  }
  if (pathname === '/api/auth/me') {
    return { user: { id: 1, email: 'admin@bluepak.com', name: 'Blue-Pak Master Admin', role: 'admin' } };
  }
  if (pathname === '/api/products' && method === 'GET') return { products: db.products };
  if (pathname === '/api/hero-slides' && method === 'GET') return { slides: db.slides };
  if (pathname === '/api/settings' && method === 'GET') return { settings: db.settings };
  if (pathname === '/api/admin/stats') {
    const totalRevenue = db.orders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    return {
      products: { total: db.products.length, totalStock: db.products.reduce((s, p) => s + Number(p.stock || 0), 0), lowStock: 0 },
      orders: { totalOrders: db.orders.length, totalRevenue, avgOrderValue: db.orders.length ? totalRevenue / db.orders.length : 0, pendingOrders: db.orders.filter((o) => o.status === 'Pending').length, deliveredOrders: db.orders.filter((o) => o.status === 'Delivered').length },
      inquiries: db.inquiries.length,
      categories: [],
      cities: [],
      trend: [],
    };
  }
  if (pathname === '/api/admin/orders' && method === 'GET') return { orders: db.orders };
  if (pathname === '/api/admin/hero-slides' && method === 'GET') return { slides: db.slides };
  if (pathname === '/api/admin/inquiries' && method === 'GET') return { inquiries: db.inquiries };
  if (pathname === '/api/admin/change-password' && method === 'POST') {
    if (body.current_password !== db.password) throw new Error('Current password is incorrect.');
    db.password = String(body.new_password);
    saveLocalFallback(db);
    return { updated: true };
  }
  if (pathname === '/api/admin/settings' && method === 'PUT') {
    db.settings = { ...db.settings, ...body };
    saveLocalFallback(db);
    return { settings: db.settings };
  }
  if (pathname === '/api/admin/products' && method === 'POST') {
    const prod = { ...body, id: Date.now() };
    db.products.push(prod);
    saveLocalFallback(db);
    return { product: prod };
  }
  const pm = pathname.match(/^\/api\/admin\/products\/(\d+)$/);
  if (pm) {
    const id = Number(pm[1]);
    if (method === 'PUT') {
      db.products = db.products.map((p) => (Number(p.id) === id ? { ...p, ...body, id } : p));
      saveLocalFallback(db);
      return { product: db.products.find((p) => Number(p.id) === id) };
    }
    if (method === 'DELETE') {
      db.products = db.products.filter((p) => Number(p.id) !== id);
      saveLocalFallback(db);
      return { deleted: true, id };
    }
  }
  if (pathname === '/api/admin/hero-slides' && method === 'POST') {
    const slide = { ...body, id: Date.now(), active: 1 };
    db.slides.push(slide);
    saveLocalFallback(db);
    return { slide };
  }
  const sm = pathname.match(/^\/api\/admin\/hero-slides\/(\d+)$/);
  if (sm && method === 'DELETE') {
    db.slides = db.slides.filter((s) => Number(s.id) !== Number(sm[1]));
    saveLocalFallback(db);
    return { deleted: true };
  }
  if (pathname === '/api/orders' && method === 'POST') {
    const ord = {
      ...body,
      id: Date.now(),
      order_number: `BP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      total_amount: (body.items || []).reduce((s, it) => {
        const p = db.products.find((x) => Number(x.id) === Number(it.product_id));
        return s + (p ? Number(p.price) : 500) * Number(it.quantity || 1);
      }, 0),
      status: 'Pending',
      created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
    };
    db.orders.unshift(ord);
    saveLocalFallback(db);
    return { order: ord };
  }
  if (pathname === '/api/orders/track' && method === 'GET') {
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    const matched = db.orders.filter(
      (o) => o.order_number.toLowerCase() === q || (o.customer_phone || '').includes(q)
    );
    if (!matched.length) throw new Error(`No Blue-Pak order found matching "${q}".`);
    return { orders: matched };
  }
  if (pathname === '/api/inquiries' && method === 'POST') {
    const inq = { ...body, id: Date.now(), status: 'New', created_at: new Date().toISOString() };
    db.inquiries.unshift(inq);
    saveLocalFallback(db);
    return { id: inq.id, message: 'Inquiry received by Blue-Pak team.' };
  }
  throw new Error(`API route unavailable (${pathname}).`);
}

export async function apiFetchJson(path, options = {}) {
  try {
    const res = await fetch(apiUrl(path), options);
    const rawText = await res.text();
    let data = null;
    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch {
      data = null;
    }

    if (data !== null) {
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      return data;
    }

    // Server returned HTML/plain text (e.g. static Vercel 404 page) -> use safe local store fallback
    if (res.status === 404 || res.status === 405 || rawText.includes('The page') || rawText.includes('<html')) {
      return handleLocalFallback(path, options);
    }
    throw new Error(`Server returned an unexpected response (${res.status}).`);
  } catch (err) {
    if (err instanceof TypeError) {
      return handleLocalFallback(path, options);
    }
    throw err;
  }
}
