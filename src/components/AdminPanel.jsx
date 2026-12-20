import { useEffect, useState } from 'react';
import {
  Shield,
  Package,
  ShoppingCart,
  Image as ImageIcon,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  ArrowLeft,
  Upload,
  Check,
  X,
  TrendingUp,
  Layers,
  Settings,
  BarChart3,
  KeyRound,
  MapPin,
  Eye,
  EyeOff,
} from 'lucide-react';
import { apiFetchJson } from '../lib/api';

const PRESET_IMAGES = [
  { label: 'Gold Whip Cream (1Kg)', url: '/images/hero-gold-whip.jpg' },
  { label: 'Golden Prime Whipping Cream', url: '/images/whipping-cream-prime.jpg' },
  { label: 'HR Foods Unsalted Butter Blend', url: '/images/hero-hr-butter-blend.jpg' },
  { label: 'Butter Curl', url: '/images/card-butter-curl.jpg' },
  { label: 'Creamy Butter Toast', url: '/images/card-creamy-butter.jpg' },
  { label: 'White Butter Handi', url: '/images/card-white-butter.jpg' },
  { label: 'Asli Pure Butter', url: '/images/hero-asli-butter.jpg' },
  { label: 'Blue-Pak Butter Packs', url: '/images/hero-bluepak-butter.jpg' },
];

const EMPTY_PRODUCT = {
  name: '',
  category: 'Butter',
  subtitle: '',
  description: '',
  price: 480,
  weight: '200gm Foil Block',
  badge: 'New Arrival',
  image_url: '/images/card-butter-curl.jpg',
  stock: 100,
  featured: true,
  accent_color: '#C58B46',
  nutrition: { fat: '82%', origin: '100% Pure Cow Milk' },
  variants: [
    { label: '50gm', price: 140 },
    { label: '100gm', price: 250 },
    { label: '200gm', price: 480 },
    { label: 'Half Kg (500gm)', price: 1140 },
    { label: '1 Kg', price: 2200 },
  ],
};

export default function AdminPanel({ onBackToStore, onDataChanged }) {
  const [token, setToken] = useState(() => localStorage.getItem('bluepak_admin_token') || '');
  const [user, setUser] = useState(null);
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [authChecking, setAuthChecking] = useState(Boolean(localStorage.getItem('bluepak_admin_token')));

  const [tab, setTab] = useState('growth');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [slides, setSlides] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [settingsForm, setSettingsForm] = useState({});
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [pwStatus, setPwStatus] = useState({ type: '', text: '' });
  const [search, setSearch] = useState('');

  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState('');

  const [slideForm, setSlideForm] = useState({
    eyebrow: 'BLUE-PAK RESERVE',
    title: '',
    subtitle: '',
    cta_text: 'EXPLORE PRODUCT',
    product_id: '',
    image_url: '/images/hero-gold-whip.jpg',
    theme_accent: '#C58B46',
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const authHeaders = (extra = {}) => ({
    Authorization: `Bearer ${token}`,
    ...extra,
  });

  const loadAllAdminData = async (activeToken = token) => {
    if (!activeToken) return;
    const headers = { Authorization: `Bearer ${activeToken}` };
    const [statsRes, prodRes, ordRes, slideRes, inqRes, setRes] = await Promise.allSettled([
      apiFetchJson('/api/admin/stats', { headers }),
      apiFetchJson('/api/products'),
      apiFetchJson('/api/admin/orders', { headers }),
      apiFetchJson('/api/admin/hero-slides', { headers }),
      apiFetchJson('/api/admin/inquiries', { headers }),
      apiFetchJson('/api/settings'),
    ]);

    if (statsRes.status === 'fulfilled') setStats(statsRes.value);
    if (prodRes.status === 'fulfilled') setProducts(prodRes.value.products || []);
    if (ordRes.status === 'fulfilled') setOrders(ordRes.value.orders || []);
    if (slideRes.status === 'fulfilled') setSlides(slideRes.value.slides || []);
    if (inqRes.status === 'fulfilled') setInquiries(inqRes.value.inquiries || []);
    if (setRes.status === 'fulfilled') setSettingsForm(setRes.value.settings || {});
  };

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setAuthChecking(false);
        return;
      }
      try {
        const data = await apiFetchJson('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(data.user);
        await loadAllAdminData(token);
      } catch {
        localStorage.removeItem('bluepak_admin_token');
        setToken('');
        setUser(null);
      } finally {
        setAuthChecking(false);
      }
    };
    verify();
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const data = await apiFetchJson('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: loginPassword }),
      });
      localStorage.setItem('bluepak_admin_token', data.token);
      setToken(data.token);
      setUser(data.user);
      setLoginPassword('');
    } catch (err) {
      setLoginError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('bluepak_admin_token');
    setToken('');
    setUser(null);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setProductForm(EMPTY_PRODUCT);
    setModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      category: prod.category,
      subtitle: prod.subtitle || '',
      description: prod.description || '',
      price: prod.price,
      weight: prod.weight,
      badge: prod.badge || '',
      image_url: prod.image_url,
      stock: prod.stock,
      featured: Boolean(prod.featured),
      accent_color: prod.accent_color || '#C58B46',
      nutrition: prod.nutrition || {},
      variants:
        Array.isArray(prod.variants) && prod.variants.length > 0
          ? prod.variants
          : EMPTY_PRODUCT.variants,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const text = await res.text();
      let data = null;
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
      if (res.ok && data?.url) {
        setProductForm((prev) => ({ ...prev, image_url: data.url }));
        showToast('Image uploaded successfully');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setProductForm((prev) => ({ ...prev, image_url: reader.result }));
          showToast('Image attached cleanly');
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = Boolean(editingProduct);
      const url = isEdit ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products';
      const method = isEdit ? 'PUT' : 'POST';
      await apiFetchJson(url, {
        method,
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(productForm),
      });
      setModalOpen(false);
      await loadAllAdminData();
      if (onDataChanged) onDataChanged();
      showToast(isEdit ? 'Product updated!' : 'New Blue-Pak product added!');
    } catch (err) {
      showToast(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from Blue-Pak catalog?`)) return;
    await apiFetchJson(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    await loadAllAdminData();
    if (onDataChanged) onDataChanged();
    showToast(`Deleted ${name}`);
  };

  const handleOrderStatus = async (orderId, status) => {
    await apiFetchJson(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status }),
    });
    await loadAllAdminData();
    showToast(`Order status updated to ${status}`);
  };

  const handleCreateSlide = async (e) => {
    e.preventDefault();
    await apiFetchJson('/api/admin/hero-slides', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        ...slideForm,
        product_id: slideForm.product_id ? Number(slideForm.product_id) : null,
      }),
    });
    setSlideForm({
      eyebrow: 'BLUE-PAK RESERVE',
      title: '',
      subtitle: '',
      cta_text: 'EXPLORE PRODUCT',
      product_id: '',
      image_url: '/images/hero-gold-whip.jpg',
      theme_accent: '#C58B46',
    });
    await loadAllAdminData();
    if (onDataChanged) onDataChanged();
    showToast('Hero slide added!');
  };

  const handleDeleteSlide = async (id) => {
    await apiFetchJson(`/api/admin/hero-slides/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    await loadAllAdminData();
    if (onDataChanged) onDataChanged();
    showToast('Slide removed');
  };

  const handleInquiryStatus = async (id, status) => {
    await apiFetchJson(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status }),
    });
    await loadAllAdminData();
    showToast('Inquiry updated');
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await apiFetchJson('/api/admin/settings', {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(settingsForm),
    });
    await loadAllAdminData();
    if (onDataChanged) onDataChanged();
    showToast('Store settings saved!');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwStatus({ type: '', text: '' });
    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwStatus({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    try {
      await apiFetchJson('/api/admin/change-password', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          current_password: pwForm.current_password,
          new_password: pwForm.new_password,
        }),
      });
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
      setPwStatus({ type: 'success', text: 'Admin password updated! Use your new password on next sign-in.' });
      showToast('Admin password updated successfully!');
    } catch (err) {
      setPwStatus({ type: 'error', text: err.message });
      showToast(err.message);
    }
  };

  if (authChecking) {
    return (
      <div className="bg-luxury-canvas flex min-h-screen items-center justify-center text-[#2B1D14]">
        <div className="animate-pulse text-sm font-semibold text-[#6B4423]">
          Verifying Blue-Pak Admin session...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-luxury-canvas flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[2rem] border border-[#8B5A2B]/20 bg-white/90 p-8 shadow-2xl backdrop-blur-xl">
          <button
            onClick={onBackToStore}
            className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:text-[#8B5A2B]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Storefront
          </button>

          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1E40AF] to-[#8B5A2B] text-white shadow-lg">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#2B1D14]">Blue-Pak Admin</h1>
              <p className="text-xs font-medium text-[#6B4423]">
                Growth Analytics, Products, Orders &amp; Settings
              </p>
            </div>
          </div>

          {loginError && (
            <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#5C4033]">
                Admin Password
              </label>
              <div className="relative">
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] py-3 pr-11 pl-4 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#7A6252] hover:text-[#1D4ED8]"
                >
                  {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="shimmer-btn w-full rounded-xl bg-gradient-to-r from-[#1E40AF] via-[#2563EB] to-[#8B5A2B] py-3.5 text-sm font-bold text-white shadow-lg"
            >
              Unlock Admin Panel
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-[#002B8C]/15 bg-gradient-to-r from-[#EFF6FF] to-[#FBF5EA] p-4 text-xs text-[#5C4033]">
            <div className="flex items-center gap-2 font-bold text-[#002B8C]">
              <KeyRound className="h-4 w-4 text-[#D91E18]" />
              <span>Password-Only Admin Access</span>
            </div>
            <p className="mt-1.5 leading-relaxed">
              No username required. Default password is{' '}
              <span className="font-mono-tech font-bold text-[#002B8C]">bluepak123</span> — you can
              change it anytime inside Store Settings.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const navTabs = [
    { id: 'growth', label: 'Growth & Analytics', icon: BarChart3 },
    { id: 'products', label: `Products (${products.length})`, icon: Package },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
    { id: 'slides', label: `Hero Slider (${slides.length})`, icon: Layers },
    { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
    { id: 'settings', label: 'Store Settings', icon: Settings },
  ];

  const maxTrendRev = Math.max(1, ...(stats?.trend || []).map((t) => Number(t.revenue || 0)));
  const maxCatRev = Math.max(1, ...(stats?.categories || []).map((c) => Number(c.revenue || 0)));

  return (
    <div className="bg-luxury-canvas min-h-screen text-[#2B1D14]">
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-400 bg-white px-4 py-3 text-sm font-bold text-emerald-700 shadow-2xl">
          <Check className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Admin Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#8B5A2B]/15 bg-[#FFFDF8]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#8B5A2B]/20 bg-white px-3 py-2 text-xs font-bold text-[#1D4ED8] hover:bg-[#E7F0FB]"
            >
              <ArrowLeft className="h-4 w-4" /> Storefront
            </button>
            <div>
              <h1 className="text-lg font-bold text-[#2B1D14]">Blue-Pak Command Center</h1>
              <p className="text-xs font-medium text-[#7A4B2A]">Signed in as {user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setTab('settings')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#002B8C]/20 bg-white px-3.5 py-2 text-xs font-bold text-[#002B8C] hover:bg-[#E7F0FB]"
            >
              <KeyRound className="h-3.5 w-3.5" /> Change Password
            </button>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] px-4 py-2 text-xs font-bold text-white shadow-md"
            >
              <Plus className="h-4 w-4" /> Add Product
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#8B5A2B]/20 bg-white px-3.5 py-2 text-xs font-bold text-[#5C4033] hover:border-rose-400 hover:text-rose-600"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>

        {/* Dedicated Admin Navbar Strip */}
        <div className="border-t border-[#8B5A2B]/10 bg-white/60">
          <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-8">
            {navTabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                  tab === id
                    ? 'bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] text-white shadow'
                    : 'border border-[#8B5A2B]/15 bg-white text-[#5C4033] hover:text-[#1D4ED8]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* GROWTH & ANALYTICS TAB */}
        {tab === 'growth' && stats && (
          <div className="space-y-6">
            {/* KPI Strip */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#8B5A2B]/15 bg-white/95 p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-[#7A4B2A]">
                  <span>Total Revenue</span>
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="mt-2 text-3xl font-extrabold text-[#1D4ED8]">
                  Rs. {Number(stats.orders.totalRevenue || 0).toLocaleString()}
                </div>
                <div className="mt-1 text-xs font-semibold text-emerald-700">
                  Avg Order: Rs. {Math.round(stats.orders.avgOrderValue || 0).toLocaleString()}
                </div>
              </div>

              <div className="rounded-2xl border border-[#8B5A2B]/15 bg-white/95 p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-[#7A4B2A]">
                  <span>Total Orders</span>
                  <ShoppingCart className="h-4 w-4 text-[#8B5A2B]" />
                </div>
                <div className="mt-2 text-3xl font-extrabold text-[#2B1D14]">
                  {stats.orders.totalOrders}
                </div>
                <div className="mt-1 text-xs font-medium text-[#5C4033]">
                  {stats.orders.pendingOrders || 0} Pending • {stats.orders.deliveredOrders || 0} Delivered
                </div>
              </div>

              <div className="rounded-2xl border border-[#8B5A2B]/15 bg-white/95 p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-[#7A4B2A]">
                  <span>Inventory Units</span>
                  <Package className="h-4 w-4 text-[#1D4ED8]" />
                </div>
                <div className="mt-2 text-3xl font-extrabold text-[#2B1D14]">
                  {stats.products.totalStock}
                </div>
                <div className="mt-1 text-xs font-medium text-[#5C4033]">
                  Across {stats.products.total} active SKUs
                </div>
              </div>

              <div className="rounded-2xl border border-[#8B5A2B]/15 bg-white/95 p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-[#7A4B2A]">
                  <span>Wholesale Inquiries</span>
                  <MessageSquare className="h-4 w-4 text-[#8B5A2B]" />
                </div>
                <div className="mt-2 text-3xl font-extrabold text-[#2B1D14]">{stats.inquiries}</div>
                <div className="mt-1 text-xs font-medium text-[#5C4033]">HoReCa &amp; Retail leads</div>
              </div>
            </div>

            {/* Visual Growth Charts */}
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Revenue Trend Bars */}
              <div className="rounded-3xl border border-[#8B5A2B]/15 bg-white/95 p-6 shadow-sm lg:col-span-7">
                <h3 className="text-base font-bold text-[#2B1D14]">Daily Sales Revenue Growth</h3>
                <p className="text-xs text-[#7A6252]">Live order revenue trajectory across recent dates</p>

                <div className="mt-6 flex h-52 items-end gap-3 border-b border-[#8B5A2B]/15 pb-3">
                  {(stats.trend || []).map((point) => {
                    const pct = Math.max(12, Math.round((Number(point.revenue || 0) / maxTrendRev) * 100));
                    return (
                      <div key={point.day} className="flex flex-1 flex-col items-center gap-2">
                        <span className="font-mono-tech text-[10px] font-bold text-[#1D4ED8]">
                          Rs.{point.revenue}
                        </span>
                        <div
                          className="w-full max-w-[48px] rounded-t-xl bg-gradient-to-t from-[#1E40AF] via-[#2563EB] to-[#C58B46] shadow-md transition-all"
                          style={{ height: `${pct}%` }}
                        />
                        <span className="font-mono-tech text-[10px] text-[#5C4033]">
                          {point.day.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Category + City Breakdown */}
              <div className="space-y-6 lg:col-span-5">
                <div className="rounded-3xl border border-[#8B5A2B]/15 bg-white/95 p-6 shadow-sm">
                  <h3 className="text-base font-bold text-[#2B1D14]">Category Revenue Mix</h3>
                  <div className="mt-4 space-y-4">
                    {(stats.categories || []).map((cat) => {
                      const pct = Math.max(8, Math.round((Number(cat.revenue || 0) / maxCatRev) * 100));
                      return (
                        <div key={cat.category}>
                          <div className="mb-1 flex justify-between text-xs font-bold">
                            <span className="text-[#2B1D14]">
                              {cat.category} ({cat.count} SKUs)
                            </span>
                            <span className="text-[#1D4ED8]">Rs. {Number(cat.revenue || 0).toLocaleString()}</span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-[#F5EFE2]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#C58B46]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-3xl border border-[#8B5A2B]/15 bg-white/95 p-6 shadow-sm">
                  <h3 className="text-base font-bold text-[#2B1D14]">Top Cities (COD vs Online)</h3>
                  <div className="mt-3 space-y-2.5">
                    {(stats.cities || []).map((c) => (
                      <div
                        key={c.city}
                        className="flex items-center justify-between rounded-xl bg-[#FBF8F1] px-3.5 py-2 text-xs"
                      >
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#2B1D14]">
                          <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" /> {c.city}
                        </span>
                        <span className="font-semibold text-[#6B4423]">
                          {c.orders} orders • Rs. {c.revenue}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {tab === 'products' && (
          <div className="space-y-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name or category..."
              className="w-full max-w-sm rounded-xl border border-[#8B5A2B]/20 bg-white px-4 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
            />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col rounded-2xl border border-[#8B5A2B]/15 bg-white/95 p-4 shadow-sm"
                >
                  <div className="flex gap-3.5">
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="h-20 w-20 shrink-0 rounded-xl border border-[#8B5A2B]/15 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#E7F0FB] px-2.5 py-0.5 text-[10px] font-bold text-[#1D4ED8]">
                          {p.category}
                        </span>
                        {p.featured && (
                          <span className="rounded-full bg-[#FBF1DF] px-2 py-0.5 text-[10px] font-bold text-[#8B5A2B]">
                            Featured
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 truncate text-base font-bold text-[#2B1D14]">{p.name}</h3>
                      <p className="text-xs text-[#7A6252]">{p.weight}</p>
                      <div className="mt-1.5 flex items-center justify-between text-xs">
                        <span className="font-extrabold text-[#1D4ED8]">Rs. {p.price}</span>
                        <span className="font-semibold text-[#5C4033]">Stock: {p.stock}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-[#8B5A2B]/10 pt-3">
                    <button
                      onClick={() => openEditModal(p)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] py-2 text-xs font-bold text-[#3E2723] hover:bg-[#1D4ED8] hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(p.id, p.name)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="rounded-2xl border border-[#8B5A2B]/15 bg-white/95 p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-sm font-bold text-[#1D4ED8]">
                        {ord.order_number}
                      </span>
                      <span className="rounded-full bg-[#F5EFE2] px-2.5 py-0.5 text-xs font-semibold text-[#6B4423]">
                        {ord.city}
                      </span>
                      <span className="rounded-full bg-[#E7F0FB] px-2.5 py-0.5 text-xs font-bold text-[#1E3A8A]">
                        {ord.payment_method}
                        {ord.payment_channel ? ` (${ord.payment_channel})` : ''}
                      </span>
                      {ord.payment_reference && (
                        <span className="font-mono-tech rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          TID: {ord.payment_reference}
                        </span>
                      )}
                    </div>
                    <h4 className="mt-1.5 text-base font-bold text-[#2B1D14]">{ord.customer_name}</h4>
                    <p className="text-xs text-[#5C4033]">
                      {ord.customer_phone} • {ord.customer_email}
                    </p>
                    <p className="mt-1 text-xs text-[#7A6252]">{ord.shipping_address}</p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="text-lg font-extrabold text-[#1D4ED8]">
                      Rs. {ord.total_amount}
                    </div>
                    <select
                      value={ord.status}
                      onChange={(e) => handleOrderStatus(ord.id, e.target.value)}
                      className="rounded-xl border border-[#8B5A2B]/25 bg-[#FBF8F1] px-3 py-1.5 text-xs font-bold text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                    >
                      {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {ord.items && ord.items.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#8B5A2B]/10 pt-3">
                    {ord.items.map((it) => (
                      <span
                        key={it.id}
                        className="rounded-lg border border-[#8B5A2B]/15 bg-[#FBF8F1] px-3 py-1 text-xs font-medium text-[#3E2723]"
                      >
                        {it.quantity}× {it.product_name} ({it.weight}) — Rs. {it.unit_price}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* HERO SLIDER TAB */}
        {tab === 'slides' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateSlide}
              className="space-y-4 rounded-2xl border border-[#8B5A2B]/15 bg-white/95 p-6 shadow-sm lg:col-span-5"
            >
              <h3 className="text-lg font-bold text-[#2B1D14]">Add Hero Slider Card</h3>
              <input
                required
                value={slideForm.eyebrow}
                onChange={(e) => setSlideForm({ ...slideForm, eyebrow: e.target.value })}
                placeholder="Eyebrow badge"
                className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
              />
              <input
                required
                value={slideForm.title}
                onChange={(e) => setSlideForm({ ...slideForm, title: e.target.value })}
                placeholder="Hero Headline *"
                className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
              />
              <textarea
                required
                rows={2}
                value={slideForm.subtitle}
                onChange={(e) => setSlideForm({ ...slideForm, subtitle: e.target.value })}
                placeholder="Hero description *"
                className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
              />
              <select
                value={slideForm.product_id}
                onChange={(e) => setSlideForm({ ...slideForm, product_id: e.target.value })}
                className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none"
              >
                <option value="">Link to Product (Optional)</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.weight})
                  </option>
                ))}
              </select>
              <select
                value={slideForm.image_url}
                onChange={(e) => setSlideForm({ ...slideForm, image_url: e.target.value })}
                className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none"
              >
                {PRESET_IMAGES.map((img) => (
                  <option key={img.url} value={img.url}>
                    Image: {img.label}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] py-3 text-sm font-bold text-white"
              >
                Add Slide to Hero Carousel
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {slides.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#8B5A2B]/15 bg-white/95 p-4 shadow-sm"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={s.image_url}
                      alt={s.title}
                      className="h-16 w-20 rounded-xl bg-[#F5EFE2] object-cover"
                    />
                    <div>
                      <span className="font-mono-tech text-[10px] font-bold text-[#8B5A2B]">{s.eyebrow}</span>
                      <h4 className="font-bold text-[#2B1D14]">{s.title}</h4>
                      <p className="line-clamp-1 text-xs text-[#5C4033]">{s.subtitle}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteSlide(s.id)}
                    className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-600 hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INQUIRIES TAB */}
        {tab === 'inquiries' && (
          <div className="space-y-3">
            {inquiries.length === 0 ? (
              <div className="rounded-2xl border border-[#8B5A2B]/15 bg-white/90 p-10 text-center text-sm text-[#7A6252]">
                No wholesale or contact inquiries submitted yet.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#8B5A2B]/15 bg-white/95 p-5 shadow-sm"
                >
                  <div>
                    <h4 className="font-bold text-[#2B1D14]">
                      {inq.name} {inq.business_name ? `• ${inq.business_name}` : ''}
                    </h4>
                    <p className="text-xs font-medium text-[#1D4ED8]">
                      {inq.email} {inq.phone ? `• ${inq.phone}` : ''}
                    </p>
                    <p className="mt-2 text-sm text-[#4A3528]">{inq.message}</p>
                  </div>
                  <button
                    onClick={() => handleInquiryStatus(inq.id, inq.status === 'Reviewed' ? 'New' : 'Reviewed')}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                      inq.status === 'Reviewed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-[#1D4ED8] text-white'
                    }`}
                  >
                    {inq.status}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* PROPER SETTINGS TAB */}
        {tab === 'settings' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveSettings}
              className="space-y-4 rounded-3xl border border-[#8B5A2B]/15 bg-white/95 p-6 shadow-sm sm:p-8 lg:col-span-7"
            >
              <div className="flex items-center gap-2 border-b border-[#8B5A2B]/10 pb-4">
                <Settings className="h-5 w-5 text-[#1D4ED8]" />
                <h3 className="text-lg font-bold text-[#2B1D14]">
                  Storefront, Payment &amp; Delivery Settings
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">WhatsApp Number</label>
                  <input
                    value={settingsForm.whatsapp_number || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value })}
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">Support Email</label>
                  <input
                    value={settingsForm.support_email || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, support_email: e.target.value })}
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">
                    Hyderabad COD Delivery Fee (PKR)
                  </label>
                  <input
                    type="number"
                    value={settingsForm.delivery_fee_hyderabad ?? '0'}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, delivery_fee_hyderabad: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">
                    Other Cities Delivery Fee (PKR)
                  </label>
                  <input
                    type="number"
                    value={settingsForm.delivery_fee_other ?? '250'}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, delivery_fee_other: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">
                    Easypaisa Account (Other Cities Online Payment)
                  </label>
                  <input
                    value={settingsForm.easypaisa_number || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, easypaisa_number: e.target.value })}
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">
                    JazzCash Account (Other Cities Online Payment)
                  </label>
                  <input
                    value={settingsForm.jazzcash_number || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, jazzcash_number: e.target.value })}
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">
                    Bank IBAN / Account Details
                  </label>
                  <input
                    value={settingsForm.bank_title || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, bank_title: e.target.value })}
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">
                    Slider Auto-Play Interval (ms)
                  </label>
                  <input
                    type="number"
                    min="2500"
                    step="500"
                    value={settingsForm.slider_interval_ms || '4500'}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, slider_interval_ms: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5C4033]">
                    Hyderabad Hub Address
                  </label>
                  <input
                    value={settingsForm.hyderabad_address || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, hyderabad_address: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] px-6 py-3 text-sm font-bold text-white shadow-md"
              >
                Save All Store Settings
              </button>
            </form>

            <form
              onSubmit={handleChangePassword}
              className="space-y-4 self-start rounded-3xl border border-[#8B5A2B]/15 bg-white/95 p-6 shadow-sm sm:p-8 lg:col-span-5"
            >
              <div className="flex items-center gap-2 border-b border-[#8B5A2B]/10 pb-4">
                <KeyRound className="h-5 w-5 text-[#8B5A2B]" />
                <h3 className="text-lg font-bold text-[#2B1D14]">Admin Security &amp; Password</h3>
              </div>

              {pwStatus.text && (
                <div
                  className={`rounded-xl border p-3 text-xs font-semibold ${
                    pwStatus.type === 'success'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                      : 'border-rose-300 bg-rose-50 text-rose-700'
                  }`}
                >
                  {pwStatus.text}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4033]">Current Password *</label>
                <input
                  type="password"
                  required
                  value={pwForm.current_password}
                  onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
                  className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4033]">
                  New Password (min 6 chars) *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwForm.new_password}
                  onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                  className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4033]">
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwForm.confirm_password}
                  onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
                  className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl border border-[#1D4ED8] bg-[#E7F0FB] py-3 text-xs font-bold text-[#1D4ED8] transition hover:bg-[#1D4ED8] hover:text-white"
              >
                Update Admin Password
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Product Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1D14]/45 p-4 backdrop-blur-md"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveProduct}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-[#8B5A2B]/25 bg-[#FFFDF9] p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#2B1D14]">
                {editingProduct ? `Edit ${editingProduct.name}` : 'Add New Blue-Pak Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-[#8B5A2B]/20 p-2 text-[#5C4033]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4033]">Product Name *</label>
                <input
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="e.g. Honey Whipped Butter"
                  className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4033]">Category *</label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                >
                  <option value="Butter">Butter</option>
                  <option value="Cream">Cream</option>
                  <option value="Dairy Reserve">Dairy Reserve</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4033]">Price (PKR) *</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4033]">Pack Weight / Size *</label>
                <input
                  required
                  value={productForm.weight}
                  onChange={(e) => setProductForm({ ...productForm, weight: e.target.value })}
                  placeholder="e.g. 250g Foil Block / 500ml"
                  className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4033]">Stock Quantity *</label>
                <input
                  required
                  type="number"
                  min="0"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5C4033]">Highlight Badge</label>
                <input
                  value={productForm.badge}
                  onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                  placeholder="e.g. Best Seller"
                  className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#5C4033]">Subtitle</label>
                <input
                  value={productForm.subtitle}
                  onChange={(e) => setProductForm({ ...productForm, subtitle: e.target.value })}
                  placeholder="Short luxury tagline"
                  className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#5C4033]">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                />
              </div>

              {/* Pack Sizes & Prices Editor */}
              <div className="space-y-2 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#5C4033]">
                    Pack Sizes &amp; Prices (Butter: 50gm–1Kg / Cream: Half–Full Liter)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setProductForm((prev) => ({
                        ...prev,
                        variants:
                          prev.category === 'Cream'
                            ? [
                                { label: 'Half Liter (500ml)', price: 500 },
                                { label: 'Full Liter (1L)', price: 940 },
                              ]
                            : [
                                { label: '50gm', price: 140 },
                                { label: '100gm', price: 250 },
                                { label: '200gm', price: 480 },
                                { label: 'Half Kg (500gm)', price: 1140 },
                                { label: '1 Kg', price: 2200 },
                              ],
                      }))
                    }
                    className="text-[11px] font-bold text-[#1D4ED8] hover:underline"
                  >
                    Apply {productForm.category} Preset Sizes
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(productForm.variants || []).map((v, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 rounded-xl border border-[#8B5A2B]/15 bg-[#FBF8F1] p-2"
                    >
                      <input
                        value={v.label}
                        onChange={(e) => {
                          const next = [...(productForm.variants || [])];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setProductForm({ ...productForm, variants: next });
                        }}
                        className="w-full bg-transparent text-xs font-bold text-[#2B1D14] outline-none"
                      />
                      <input
                        type="number"
                        value={v.price}
                        onChange={(e) => {
                          const next = [...(productForm.variants || [])];
                          next[idx] = { ...next[idx], price: Number(e.target.value) };
                          setProductForm({ ...productForm, variants: next });
                        }}
                        className="w-20 rounded-lg border border-[#8B5A2B]/20 bg-white px-2 py-1 text-xs font-bold text-[#1D4ED8] outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label className="block text-xs font-bold text-[#5C4033]">Product Image</label>
                <div className="flex flex-wrap items-center gap-3">
                  <img
                    src={productForm.image_url}
                    alt="Preview"
                    className="h-14 w-14 rounded-xl border border-[#8B5A2B]/20 object-cover"
                  />
                  <input
                    value={productForm.image_url}
                    onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                    className="flex-1 rounded-xl border border-[#8B5A2B]/20 bg-[#FBF8F1] px-3.5 py-2 text-xs text-[#2B1D14] outline-none focus:border-[#1D4ED8]"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#1D4ED8]/30 bg-[#E7F0FB] px-3.5 py-2 text-xs font-bold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {PRESET_IMAGES.map((img) => (
                    <button
                      type="button"
                      key={img.url}
                      onClick={() => setProductForm({ ...productForm, image_url: img.url })}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                        productForm.image_url === img.url
                          ? 'border-[#1D4ED8] bg-[#E7F0FB] text-[#1D4ED8]'
                          : 'border-[#8B5A2B]/15 bg-[#FBF8F1] text-[#5C4033]'
                      }`}
                    >
                      <ImageIcon className="h-3 w-3" /> {img.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 sm:col-span-2">
                <input
                  id="featured-toggle"
                  type="checkbox"
                  checked={productForm.featured}
                  onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                  className="h-4 w-4 accent-[#1D4ED8]"
                />
                <label htmlFor="featured-toggle" className="text-sm font-semibold text-[#2B1D14]">
                  Feature this product prominently on Storefront
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-[#8B5A2B]/15 pt-5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-[#8B5A2B]/20 px-5 py-2.5 text-sm font-bold text-[#5C4033]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#8B5A2B] px-6 py-2.5 text-sm font-bold text-white shadow-lg"
              >
                {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
