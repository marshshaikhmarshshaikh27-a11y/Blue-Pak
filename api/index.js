import {
  createToken,
  getStore,
  hashPassword,
  persistStore,
  verifyPassword,
  verifyToken,
} from './_store.js';

function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.end(JSON.stringify(data));
}

function requireAdmin(req, res) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const user = verifyToken(token);
  if (!user || user.role !== 'admin') {
    sendJson(res, 401, { error: 'Unauthorized. Please sign in as admin.' });
    return null;
  }
  return user;
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    return res.end();
  }

  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname.replace(/\/+$/, '') || '/';
  const store = getStore();

  // Health
  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { status: 'ok', brand: 'Blue-Pak Dairy', runtime: 'vercel-serverless' });
  }

  // Settings
  if (req.method === 'GET' && pathname === '/api/settings') {
    return sendJson(res, 200, { settings: store.settings });
  }

  // Login (password-only or email+password)
  if (req.method === 'POST' && pathname === '/api/auth/login') {
    const body = await readJsonBody(req);
    const { password } = body;
    if (!password) return sendJson(res, 400, { error: 'Password is required.' });
    const rawPw = String(password);
    const ok =
      verifyPassword(rawPw, store.admin.password_hash) ||
      verifyPassword(rawPw.trim(), store.admin.password_hash);
    if (!ok) return sendJson(res, 401, { error: 'Incorrect admin password.' });
    const token = createToken({
      id: store.admin.id,
      email: store.admin.email,
      name: store.admin.name,
      role: store.admin.role,
    });
    return sendJson(res, 200, {
      token,
      user: {
        id: store.admin.id,
        email: store.admin.email,
        name: store.admin.name,
        role: store.admin.role,
      },
    });
  }

  if (req.method === 'GET' && pathname === '/api/auth/me') {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    const user = verifyToken(token);
    if (!user) return sendJson(res, 401, { error: 'Not authenticated' });
    return sendJson(res, 200, { user });
  }

  // Public Products
  if (req.method === 'GET' && pathname === '/api/products') {
    const category = urlObj.searchParams.get('category');
    const search = (urlObj.searchParams.get('search') || '').toLowerCase();
    let list = [...store.products];
    if (category && category !== 'All') list = list.filter((p) => p.category === category);
    if (search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          (p.subtitle || '').toLowerCase().includes(search) ||
          (p.description || '').toLowerCase().includes(search)
      );
    }
    return sendJson(res, 200, { products: list });
  }

  // Public Hero Slides
  if (req.method === 'GET' && pathname === '/api/hero-slides') {
    const slides = store.hero_slides.map((s) => {
      const prod = store.products.find((p) => p.id === s.product_id);
      return {
        ...s,
        product_name: prod?.name || null,
        product_price: prod?.price || null,
        product_weight: prod?.weight || null,
        product_category: prod?.category || null,
      };
    });
    return sendJson(res, 200, { slides });
  }

  // Public Order Create
  if (req.method === 'POST' && pathname === '/api/orders') {
    const body = await readJsonBody(req);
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
    } = body;

    if (!customer_name || !customer_email || !customer_phone || !shipping_address || !city) {
      return sendJson(res, 400, { error: 'Please complete all required delivery details.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return sendJson(res, 400, { error: 'Your basket is empty.' });
    }

    const isHyderabad = String(city).trim().toLowerCase() === 'hyderabad';
    const deliveryFee = isHyderabad
      ? Number(store.settings.delivery_fee_hyderabad || 0)
      : Number(store.settings.delivery_fee_other || 250);
    const wantsOnline =
      !isHyderabad ||
      String(payment_method || '').toLowerCase() === 'online payment' ||
      ['easypaisa', 'jazzcash', 'bank transfer', 'meezan bank transfer'].includes(
        String(payment_channel || '').trim().toLowerCase()
      );
    const paymentMethod = wantsOnline ? 'Online Payment' : 'Cash on Delivery';
    const resolvedChannel = wantsOnline ? String(payment_channel || '').trim() : 'Doorstep COD';
    const resolvedRef = wantsOnline ? String(payment_reference || '').trim() : '';

    if (wantsOnline && (!resolvedChannel || !resolvedRef)) {
      return sendJson(res, 400, {
        error: 'Please select Easypaisa, JazzCash, or Bank Transfer and enter your Transaction Reference ID.',
      });
    }

    let itemsTotal = 0;
    const resolvedItems = [];
    for (const item of items) {
      const product = store.products.find((p) => Number(p.id) === Number(item.product_id));
      if (!product) return sendJson(res, 400, { error: `Product ID ${item.product_id} not found.` });
      const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
      const matched = item.weight ? (product.variants || []).find((v) => v.label === item.weight) : null;
      const unitPrice = matched ? Number(matched.price) : Number(product.price);
      const weight = matched ? matched.label : product.weight;
      itemsTotal += unitPrice * qty;
      resolvedItems.push({
        id: Date.now() + resolvedItems.length,
        product_id: product.id,
        product_name: product.name,
        weight,
        quantity: qty,
        unit_price: unitPrice,
      });
      product.stock = Math.max(0, Number(product.stock) - qty);
    }

    const newOrder = {
      id: (store.orders[0]?.id || store.orders.length) + 10,
      order_number: `BP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      customer_name: customer_name.trim(),
      customer_email: customer_email.trim(),
      customer_phone: customer_phone.trim(),
      shipping_address: shipping_address.trim(),
      city: city.trim(),
      payment_method: paymentMethod,
      payment_channel: resolvedChannel,
      payment_reference: resolvedRef,
      notes: String(notes || '').trim(),
      total_amount: itemsTotal + deliveryFee,
      status: 'Pending',
      created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
      items: resolvedItems,
    };
    store.orders.unshift(newOrder);
    persistStore(store);
    return sendJson(res, 201, { order: { ...newOrder, delivery_fee: deliveryFee } });
  }

  // Track Order
  if (req.method === 'GET' && pathname === '/api/orders/track') {
    const q = (urlObj.searchParams.get('q') || '').trim();
    if (!q) return sendJson(res, 400, { error: 'Please enter an Order Number or Phone number.' });
    const cleanPhone = q.replace(/[\s-]/g, '');
    const matched = store.orders.filter(
      (o) =>
        o.order_number.toUpperCase() === q.toUpperCase() ||
        o.customer_phone.replace(/[\s-]/g, '').includes(cleanPhone) ||
        o.customer_email.toLowerCase() === q.toLowerCase()
    );
    if (matched.length === 0) {
      return sendJson(res, 404, { error: `No Blue-Pak order found matching "${q}".` });
    }
    return sendJson(res, 200, { orders: matched.slice(0, 5) });
  }

  // Public Inquiry
  if (req.method === 'POST' && pathname === '/api/inquiries') {
    const body = await readJsonBody(req);
    const { name, email, phone, business_name, message } = body;
    if (!name || !email || !message) {
      return sendJson(res, 400, { error: 'Name, email, and message are required.' });
    }
    const inq = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      phone: String(phone || '').trim(),
      business_name: String(business_name || '').trim(),
      message: message.trim(),
      status: 'New',
      created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
    };
    store.inquiries.unshift(inq);
    persistStore(store);
    return sendJson(res, 201, { id: inq.id, message: 'Inquiry received by Blue-Pak team.' });
  }

  // ================= ADMIN ROUTES =================
  if (pathname.startsWith('/api/admin/')) {
    const admin = requireAdmin(req, res);
    if (!admin) return;

    if (req.method === 'GET' && pathname === '/api/admin/stats') {
      const totalStock = store.products.reduce((s, p) => s + Number(p.stock || 0), 0);
      const totalRevenue = store.orders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
      const pendingOrders = store.orders.filter((o) => o.status === 'Pending').length;
      const deliveredOrders = store.orders.filter((o) => o.status === 'Delivered').length;

      const catMap = {};
      for (const p of store.products) {
        if (!catMap[p.category]) catMap[p.category] = { category: p.category, count: 0, stock: 0, revenue: 0 };
        catMap[p.category].count += 1;
        catMap[p.category].stock += Number(p.stock || 0);
      }
      for (const o of store.orders) {
        for (const it of o.items || []) {
          const prod = store.products.find((p) => p.id === it.product_id);
          if (prod && catMap[prod.category]) {
            catMap[prod.category].revenue += Number(it.quantity) * Number(it.unit_price);
          }
        }
      }

      const cityMap = {};
      const trendMap = {};
      for (const o of store.orders) {
        if (!cityMap[o.city]) cityMap[o.city] = { city: o.city, orders: 0, revenue: 0 };
        cityMap[o.city].orders += 1;
        cityMap[o.city].revenue += Number(o.total_amount || 0);

        const day = String(o.created_at || '').slice(0, 10) || '2026-12-20';
        if (!trendMap[day]) trendMap[day] = { day, orders: 0, revenue: 0 };
        trendMap[day].orders += 1;
        trendMap[day].revenue += Number(o.total_amount || 0);
      }

      return sendJson(res, 200, {
        products: { total: store.products.length, totalStock, lowStock: 0 },
        orders: {
          totalOrders: store.orders.length,
          totalRevenue,
          avgOrderValue: store.orders.length ? totalRevenue / store.orders.length : 0,
          pendingOrders,
          deliveredOrders,
        },
        inquiries: store.inquiries.length,
        categories: Object.values(catMap),
        cities: Object.values(cityMap).sort((a, b) => b.revenue - a.revenue),
        trend: Object.values(trendMap).sort((a, b) => a.day.localeCompare(b.day)),
      });
    }

    if (req.method === 'PUT' && pathname === '/api/admin/settings') {
      const body = await readJsonBody(req);
      store.settings = { ...store.settings, ...body };
      persistStore(store);
      return sendJson(res, 200, { settings: store.settings });
    }

    if (req.method === 'POST' && pathname === '/api/admin/change-password') {
      const body = await readJsonBody(req);
      const { current_password, new_password } = body;
      if (!current_password || !new_password || String(new_password).length < 6) {
        return sendJson(res, 400, { error: 'New password must be at least 6 characters.' });
      }
      if (!verifyPassword(String(current_password), store.admin.password_hash)) {
        return sendJson(res, 401, { error: 'Current password is incorrect.' });
      }
      store.admin.password_hash = hashPassword(String(new_password));
      persistStore(store);
      return sendJson(res, 200, { updated: true });
    }

    if (req.method === 'POST' && pathname === '/api/admin/products') {
      const body = await readJsonBody(req);
      if (!body.name || !body.category || !body.description || body.price === undefined || !body.weight) {
        return sendJson(res, 400, { error: 'Name, category, description, price, and weight are required.' });
      }
      const nextId = Math.max(0, ...store.products.map((p) => Number(p.id))) + 1;
      const newProd = {
        id: nextId,
        name: String(body.name).trim(),
        slug: String(body.name).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        category: String(body.category).trim(),
        subtitle: String(body.subtitle || '').trim(),
        description: String(body.description).trim(),
        price: Number(body.price),
        weight: String(body.weight).trim(),
        badge: String(body.badge || '').trim(),
        image_url: String(body.image_url || '/images/card-butter-curl.jpg').trim(),
        stock: parseInt(body.stock ?? 50, 10),
        featured: Boolean(body.featured),
        rating: 4.9,
        accent_color: body.accent_color || '#C58B46',
        nutrition: body.nutrition || { origin: '100% Pure Blue-Pak Dairy' },
        variants: Array.isArray(body.variants) ? body.variants : [],
      };
      store.products.push(newProd);
      persistStore(store);
      return sendJson(res, 201, { product: newProd });
    }

    const prodMatch = pathname.match(/^\/api\/admin\/products\/(\d+)$/);
    if (prodMatch) {
      const id = Number(prodMatch[1]);
      const idx = store.products.findIndex((p) => Number(p.id) === id);
      if (idx === -1) return sendJson(res, 404, { error: 'Product not found' });
      if (req.method === 'PUT') {
        const body = await readJsonBody(req);
        store.products[idx] = { ...store.products[idx], ...body, id };
        persistStore(store);
        return sendJson(res, 200, { product: store.products[idx] });
      }
      if (req.method === 'DELETE') {
        store.products.splice(idx, 1);
        persistStore(store);
        return sendJson(res, 200, { deleted: true, id });
      }
    }

    if (req.method === 'GET' && pathname === '/api/admin/hero-slides') {
      return sendJson(res, 200, { slides: store.hero_slides });
    }

    if (req.method === 'POST' && pathname === '/api/admin/hero-slides') {
      const body = await readJsonBody(req);
      if (!body.title || !body.subtitle || !body.image_url) {
        return sendJson(res, 400, { error: 'Title, subtitle, and image URL are required.' });
      }
      const nextId = Math.max(0, ...store.hero_slides.map((s) => Number(s.id))) + 1;
      const slide = { ...body, id: nextId, active: 1 };
      store.hero_slides.push(slide);
      persistStore(store);
      return sendJson(res, 201, { slide });
    }

    const slideMatch = pathname.match(/^\/api\/admin\/hero-slides\/(\d+)$/);
    if (slideMatch && req.method === 'DELETE') {
      const id = Number(slideMatch[1]);
      store.hero_slides = store.hero_slides.filter((s) => Number(s.id) !== id);
      persistStore(store);
      return sendJson(res, 200, { deleted: true });
    }

    if (req.method === 'GET' && pathname === '/api/admin/orders') {
      return sendJson(res, 200, { orders: store.orders });
    }

    const ordMatch = pathname.match(/^\/api\/admin\/orders\/(\d+)$/);
    if (ordMatch && req.method === 'PATCH') {
      const id = Number(ordMatch[1]);
      const ord = store.orders.find((o) => Number(o.id) === id);
      if (!ord) return sendJson(res, 404, { error: 'Order not found' });
      const body = await readJsonBody(req);
      ord.status = body.status || ord.status;
      persistStore(store);
      return sendJson(res, 200, { order: ord });
    }

    if (req.method === 'GET' && pathname === '/api/admin/inquiries') {
      return sendJson(res, 200, { inquiries: store.inquiries });
    }

    const inqMatch = pathname.match(/^\/api\/admin\/inquiries\/(\d+)$/);
    if (inqMatch && req.method === 'PATCH') {
      const id = Number(inqMatch[1]);
      const inq = store.inquiries.find((i) => Number(i.id) === id);
      if (!inq) return sendJson(res, 404, { error: 'Inquiry not found' });
      const body = await readJsonBody(req);
      inq.status = body.status || 'Reviewed';
      persistStore(store);
      return sendJson(res, 200, { inquiry: inq });
    }
  }

  return sendJson(res, 404, { error: 'API endpoint not found' });
}
