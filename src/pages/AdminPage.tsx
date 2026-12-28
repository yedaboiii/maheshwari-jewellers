import React, { useEffect, useState } from 'react';
import { BarChart3, Coins, Film, Image as ImageIcon, MessageSquare, PackageCheck, Plus, Shield, Trash2, Webhook } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/api';
import { formatINR } from '../lib/pricing';
import type { Banner, MakingRule, MetalRate, OrderRecord, Product, ReelItem } from '../types';

type AdminTab = 'overview' | 'rates' | 'products' | 'banners' | 'reels' | 'orders' | 'inquiries' | 'webhooks';

export function AdminPage() {
  const { user, loginWithToken, refreshStorefront, toast } = useStore();
  const [email, setEmail] = useState('admin@maheshwarijewels.in');
  const [password, setPassword] = useState('');
  const [tab, setTab] = useState<AdminTab>('overview');

  const [overview, setOverview] = useState<any>(null);
  const [rates, setRates] = useState<MetalRate[]>([]);
  const [rules, setRules] = useState<MakingRule[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [webhooks, setWebhooks] = useState<any[]>([]);

  const [newSku, setNewSku] = useState({
    sku: '',
    name: '',
    subtitle: '',
    description: '',
    occasion: 'bridal',
    craft: 'kundan',
    category: 'Necklace',
    defaultPurity: '22K',
    grossWeight: '28',
    netWeight: '24',
    stoneWeight: '4',
    stoneValue: '25000',
    huidCode: 'KVR9X1',
    stock: '5',
    image: '/images/craft-kundan.jpg',
  });

  const [newReel, setNewReel] = useState({
    title: '',
    caption: '',
    posterUrl: '/images/craft-polki.jpg',
    videoUrl: '',
    linkedProductSlug: 'rajwada-polki-meenakari-necklace',
    durationLabel: '0:20',
  });

  const loadAll = async () => {
    try {
      const [ov, pr, bn, rl, od, iq, wh] = await Promise.all([
        apiFetch('/api/admin/overview'),
        apiFetch<{ products: Product[] }>('/api/admin/products'),
        apiFetch<{ banners: Banner[] }>('/api/admin/banners'),
        apiFetch<{ reels: ReelItem[] }>('/api/admin/reels'),
        apiFetch<{ orders: OrderRecord[] }>('/api/admin/orders'),
        apiFetch<{ inquiries: any[] }>('/api/admin/inquiries'),
        apiFetch<{ events: any[] }>('/api/admin/webhooks'),
      ]);
      setOverview(ov);
      setRates(Object.values(ov.rates));
      setRules(ov.makingRules);
      setProducts(pr.products);
      setBanners(bn.banners);
      setReels(rl.reels);
      setOrders(od.orders);
      setInquiries(iq.inquiries);
      setWebhooks(wh.events);
    } catch (err: any) {
      toast(err.message || 'Failed loading admin data', 'error');
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') loadAll();
  }, [user]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ token: string; user: any }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (res.user.role !== 'admin') throw new Error('This account does not have admin privileges.');
      loginWithToken(res.token, res.user);
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="container section-pad" style={{ maxWidth: 460, paddingTop: 54 }}>
        <div className="card-surface">
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <Shield size={32} style={{ color: 'var(--gold-dark)', marginBottom: 8 }} />
            <h1 className="display-title" style={{ fontSize: 36 }}>Atelier Admin Console</h1>
            <p style={{ fontSize: 13, color: 'var(--ink-muted)' }}>Sign in with your configured admin credentials (`.env`).</p>
          </div>
          <form onSubmit={handleAdminLogin}>
            <div className="field"><label>Admin Email</label><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
            <div className="field"><label>Admin Password</label><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter ADMIN_PASSWORD" /></div>
            <button type="submit" className="btn btn-gold" style={{ width: '100%' }}>Enter Console</button>
          </form>
        </div>
      </div>
    );
  }

  const saveRates = async () => {
    await apiFetch('/api/admin/rates', { method: 'PUT', body: JSON.stringify({ rates }) });
    await refreshStorefront();
    toast('Live metal rates updated across storefront & API!');
  };

  const saveRule = async (r: MakingRule) => {
    await apiFetch(`/api/admin/making-rules/${r.id}`, { method: 'PUT', body: JSON.stringify(r) });
    await refreshStorefront();
    toast(`Updated making rule: ${r.name}`);
  };

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          ...newSku,
          grossWeight: Number(newSku.grossWeight),
          netWeight: Number(newSku.netWeight),
          stoneWeight: Number(newSku.stoneWeight),
          stoneValue: Number(newSku.stoneValue),
          stock: Number(newSku.stock),
          purityOptions: [newSku.defaultPurity, newSku.defaultPurity === '22K' ? '18K' : '22K'],
          metalTones: ['Yellow', 'Rose'],
          images: [newSku.image],
          featuredRail: true,
        }),
      });
      toast('New SKU added to catalog!');
      setNewSku({ ...newSku, sku: '', name: '', subtitle: '', description: '' });
      await loadAll();
      await refreshStorefront();
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  const deleteProduct = async (id: string) => {
    await apiFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    toast('SKU removed');
    await loadAll();
    await refreshStorefront();
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: any }> = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'rates', label: 'Rates & Making', icon: Coins },
    { id: 'products', label: `SKUs (${products.length})`, icon: Plus },
    { id: 'banners', label: 'Banners CMS', icon: ImageIcon },
    { id: 'reels', label: `Reels (${reels.length})`, icon: Film },
    { id: 'orders', label: `Orders (${orders.length})`, icon: PackageCheck },
    { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
    { id: 'webhooks', label: 'Webhooks Log', icon: Webhook },
  ];

  return (
    <div className="container section-pad" style={{ paddingTop: 36 }}>
      <div style={{ marginBottom: 24 }}>
        <span className="eyebrow">Operations &amp; Merchandising</span>
        <h1 className="display-title" style={{ fontSize: 42 }}>Maheshwari Admin Dashboard</h1>
      </div>

      <div className="admin-shell">
        <aside className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: 6, alignSelf: 'start' }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`btn btn-sm ${tab === item.id ? 'btn-maroon' : 'btn-outline'}`}
              style={{ justifyContent: 'flex-start', borderColor: tab === item.id ? 'var(--maroon)' : 'transparent' }}
              onClick={() => setTab(item.id)}
            >
              <item.icon size={14} /> {item.label}
            </button>
          ))}
        </aside>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
          {tab === 'overview' && overview && (
            <>
              <div className="kpi-grid">
                <div className="kpi-card"><div className="label">Verified GMV</div><div className="value tabular">{formatINR(overview.metrics.gmv)}</div></div>
                <div className="kpi-card"><div className="label">Total Orders</div><div className="value tabular">{overview.metrics.totalOrders}</div></div>
                <div className="kpi-card"><div className="label">Active SKUs</div><div className="value tabular">{overview.metrics.totalProducts}</div></div>
                <div className="kpi-card"><div className="label">New Inquiries</div><div className="value tabular">{overview.metrics.pendingInquiries}</div></div>
              </div>
              <div className="admin-card">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, margin: '0 0 12px', color: 'var(--maroon)' }}>Recent Orders</h3>
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Order</th><th>Customer</th><th>Payment</th><th>Status</th><th>Total</th></tr></thead>
                    <tbody>
                      {overview.recentOrders.map((o: OrderRecord) => (
                        <tr key={o.id}>
                          <td className="tabular">{o.orderNumber}</td>
                          <td>{o.customerName}</td>
                          <td><span className={`status-pill ${o.paymentStatus}`}>{o.paymentStatus}</span></td>
                          <td><span className={`status-pill ${o.status}`}>{o.status.replace('_', ' ')}</span></td>
                          <td className="tabular"><strong>{formatINR(o.grandTotal)}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === 'rates' && (
            <>
              <div className="admin-card">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 26, margin: '0 0 14px', color: 'var(--maroon)' }}>Live Metal Rates (INR / gram)</h3>
                <div className="form-grid-2">
                  {rates.map((r, i) => (
                    <div key={r.purity} style={{ padding: 12, background: 'var(--ivory)', borderRadius: 4, border: '1px solid var(--border)' }}>
                      <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--maroon)' }}>{r.label}</label>
                      <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                        <input
                          className="input tabular"
                          type="number"
                          value={r.ratePerGram}
                          onChange={(e) => {
                            const copy = [...rates];
                            copy[i] = { ...r, ratePerGram: Number(e.target.value) };
                            setRates(copy);
                          }}
                        />
                        <input
                          className="input tabular"
                          style={{ width: 90 }}
                          type="number"
                          value={r.change24h}
                          onChange={(e) => {
                            const copy = [...rates];
                            copy[i] = { ...r, change24h: Number(e.target.value) };
                            setRates(copy);
                          }}
                          placeholder="Δ 24h"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <button className="btn btn-gold" style={{ marginTop: 16 }} onClick={saveRates}>
                  Publish Live Rates
                </button>
              </div>

              <div className="admin-card">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 26, margin: '0 0 14px', color: 'var(--maroon)' }}>Making-Charge Rules (% or per-gram)</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {rules.map((r, i) => (
                    <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '1.2fr 130px 100px 110px auto', gap: 10, alignItems: 'center' }}>
                      <strong style={{ fontSize: 13 }}>{r.name}</strong>
                      <select
                        className="select"
                        value={r.ruleType}
                        onChange={(e) => {
                          const c = [...rules];
                          c[i] = { ...r, ruleType: e.target.value as any };
                          setRules(c);
                        }}
                      >
                        <option value="percent">% of Gold</option>
                        <option value="per_gram">₹ / gram</option>
                      </select>
                      <input
                        className="input tabular"
                        type="number"
                        value={r.value}
                        onChange={(e) => {
                          const c = [...rules];
                          c[i] = { ...r, value: Number(e.target.value) };
                          setRules(c);
                        }}
                      />
                      <input
                        className="input tabular"
                        type="number"
                        value={r.minCharge}
                        onChange={(e) => {
                          const c = [...rules];
                          c[i] = { ...r, minCharge: Number(e.target.value) };
                          setRules(c);
                        }}
                        placeholder="Min ₹"
                      />
                      <button className="btn btn-maroon btn-sm" onClick={() => saveRule(r)}>Save</button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'products' && (
            <>
              <form onSubmit={createProduct} className="admin-card">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 26, margin: '0 0 14px', color: 'var(--maroon)' }}>Add New SKU</h3>
                <div className="form-grid-2">
                  <div className="field"><label>SKU Code *</label><input className="input" required value={newSku.sku} onChange={(e) => setNewSku({ ...newSku, sku: e.target.value })} placeholder="KVR-NEW-019" /></div>
                  <div className="field"><label>Piece Name *</label><input className="input" required value={newSku.name} onChange={(e) => setNewSku({ ...newSku, name: e.target.value })} placeholder="Surya Kundan Haar" /></div>
                  <div className="field"><label>Occasion</label><select className="select" value={newSku.occasion} onChange={(e) => setNewSku({ ...newSku, occasion: e.target.value })}><option>bridal</option><option>temple</option><option>daily</option><option>festive</option><option>gifting</option><option>solitaires</option></select></div>
                  <div className="field"><label>Craft</label><select className="select" value={newSku.craft} onChange={(e) => setNewSku({ ...newSku, craft: e.target.value })}><option>temple-gold</option><option>kundan</option><option>polki</option><option>jadau</option><option>solitaires</option><option>silver-oxidized</option></select></div>
                  <div className="field"><label>Purity</label><select className="select" value={newSku.defaultPurity} onChange={(e) => setNewSku({ ...newSku, defaultPurity: e.target.value })}><option>24K</option><option>22K</option><option>18K</option><option>14K</option><option>925</option></select></div>
                  <div className="field"><label>BIS HUID Code</label><input className="input" value={newSku.huidCode} onChange={(e) => setNewSku({ ...newSku, huidCode: e.target.value })} /></div>
                  <div className="field"><label>Gross Wt (g)</label><input className="input tabular" type="number" step="0.1" value={newSku.grossWeight} onChange={(e) => setNewSku({ ...newSku, grossWeight: e.target.value })} /></div>
                  <div className="field"><label>Net Wt (g)</label><input className="input tabular" type="number" step="0.1" value={newSku.netWeight} onChange={(e) => setNewSku({ ...newSku, netWeight: e.target.value })} /></div>
                  <div className="field"><label>Stone Wt (g)</label><input className="input tabular" type="number" step="0.1" value={newSku.stoneWeight} onChange={(e) => setNewSku({ ...newSku, stoneWeight: e.target.value })} /></div>
                  <div className="field"><label>Stone Value (₹)</label><input className="input tabular" type="number" value={newSku.stoneValue} onChange={(e) => setNewSku({ ...newSku, stoneValue: e.target.value })} /></div>
                </div>
                <div className="field"><label>Image URL</label><input className="input" value={newSku.image} onChange={(e) => setNewSku({ ...newSku, image: e.target.value })} /></div>
                <div className="field"><label>Description</label><textarea className="textarea" rows={2} value={newSku.description} onChange={(e) => setNewSku({ ...newSku, description: e.target.value })} /></div>
                <button type="submit" className="btn btn-gold"><Plus size={14} /> Create SKU</button>
              </form>

              <div className="admin-card">
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead><tr><th>SKU</th><th>Piece</th><th>Purity</th><th>Net/Gross</th><th>HUID</th><th>Live Price</th><th>Stock</th><th></th></tr></thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p.id}>
                          <td className="tabular">{p.sku}</td>
                          <td><strong>{p.name}</strong></td>
                          <td>{p.defaultPurity}</td>
                          <td className="tabular">{p.netWeight}g / {p.grossWeight}g</td>
                          <td className="tabular">{p.huidCode}</td>
                          <td className="tabular">{formatINR(p.priceBreakdown.total)}</td>
                          <td className="tabular">{p.stock}</td>
                          <td><button className="btn-icon" onClick={() => deleteProduct(p.id)} aria-label="Delete SKU"><Trash2 size={14} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === 'banners' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {banners.map((b, i) => (
                <div key={b.id} className="admin-card">
                  <div style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--gold-dark)', marginBottom: 8 }}>
                    Slot: {b.slot}
                  </div>
                  <div className="form-grid-2">
                    <div className="field"><label>Title</label><input className="input" value={b.title} onChange={(e) => { const c = [...banners]; c[i] = { ...b, title: e.target.value }; setBanners(c); }} /></div>
                    <div className="field"><label>Eyebrow</label><input className="input" value={b.eyebrow} onChange={(e) => { const c = [...banners]; c[i] = { ...b, eyebrow: e.target.value }; setBanners(c); }} /></div>
                  </div>
                  <div className="field"><label>Subtitle</label><input className="input" value={b.subtitle} onChange={(e) => { const c = [...banners]; c[i] = { ...b, subtitle: e.target.value }; setBanners(c); }} /></div>
                  <button
                    className="btn btn-maroon btn-sm"
                    onClick={async () => {
                      await apiFetch(`/api/admin/banners/${b.id}`, { method: 'PUT', body: JSON.stringify(b) });
                      await refreshStorefront();
                      toast(`Banner "${b.slot}" updated!`);
                    }}
                  >
                    Save Banner
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'reels' && (
            <>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await apiFetch('/api/admin/reels', { method: 'POST', body: JSON.stringify(newReel) });
                  setNewReel({ ...newReel, title: '', caption: '', videoUrl: '' });
                  await loadAll();
                  await refreshStorefront();
                  toast('Story reel published!');
                }}
                className="admin-card"
              >
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, margin: '0 0 12px', color: 'var(--maroon)' }}>Add Story Reel</h3>
                <div className="form-grid-2">
                  <div className="field"><label>Title *</label><input className="input" required value={newReel.title} onChange={(e) => setNewReel({ ...newReel, title: e.target.value })} /></div>
                  <div className="field"><label>Linked Product Slug</label><input className="input" value={newReel.linkedProductSlug} onChange={(e) => setNewReel({ ...newReel, linkedProductSlug: e.target.value })} /></div>
                  <div className="field"><label>Poster Image URL</label><input className="input" value={newReel.posterUrl} onChange={(e) => setNewReel({ ...newReel, posterUrl: e.target.value })} /></div>
                  <div className="field"><label>MP4 Video URL (optional)</label><input className="input" value={newReel.videoUrl} onChange={(e) => setNewReel({ ...newReel, videoUrl: e.target.value })} placeholder="https://.../reel.mp4" /></div>
                </div>
                <div className="field"><label>Caption</label><input className="input" value={newReel.caption} onChange={(e) => setNewReel({ ...newReel, caption: e.target.value })} /></div>
                <button className="btn btn-gold btn-sm" type="submit">Publish Reel</button>
              </form>

              <div className="admin-card">
                {reels.map((r) => (
                  <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <img src={r.posterUrl} alt="" style={{ width: 42, height: 60, objectFit: 'cover', borderRadius: 4 }} />
                      <div>
                        <strong>{r.title}</strong>
                        <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{r.linkedProductSlug} · {r.durationLabel}</div>
                      </div>
                    </div>
                    <button
                      className="btn-icon"
                      onClick={async () => {
                        await apiFetch(`/api/admin/reels/${r.id}`, { method: 'DELETE' });
                        await loadAll();
                        await refreshStorefront();
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'orders' && (
            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 26, margin: '0 0 14px', color: 'var(--maroon)' }}>Manage Orders</h3>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead><tr><th>Order #</th><th>Patron</th><th>Total</th><th>Payment</th><th>Status</th><th>Update</th></tr></thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="tabular">{o.orderNumber}</td>
                        <td>{o.customerName}<div style={{ fontSize: 11, color: 'var(--ink-subtle)' }}>{o.customerPhone}</div></td>
                        <td className="tabular"><strong>{formatINR(o.grandTotal)}</strong></td>
                        <td><span className={`status-pill ${o.paymentStatus}`}>{o.paymentStatus}</span></td>
                        <td><span className={`status-pill ${o.status}`}>{o.status.replace('_', ' ')}</span></td>
                        <td>
                          <select
                            className="select"
                            style={{ padding: '5px 8px', fontSize: 12 }}
                            value={o.status}
                            onChange={async (e) => {
                              await apiFetch(`/api/admin/orders/${o.id}/status`, { method: 'PUT', body: JSON.stringify({ status: e.target.value }) });
                              toast(`Updated ${o.orderNumber} → ${e.target.value}`);
                              loadAll();
                            }}
                          >
                            <option value="pending_payment">Pending Payment</option>
                            <option value="reserved">Reserved</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="hallmarking">Hallmarking</option>
                            <option value="shipped">Shipped</option>
                            <option value="ready_for_pickup">Ready for Pickup</option>
                            <option value="delivered">Delivered</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'inquiries' && (
            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 26, margin: '0 0 14px', color: 'var(--maroon)' }}>Appointments &amp; Inquiries</h3>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead><tr><th>Name</th><th>Phone</th><th>Type</th><th>Slot</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {inquiries.map((inq) => (
                      <tr key={inq.id}>
                        <td><strong>{inq.name}</strong><div style={{ fontSize: 11, color: 'var(--ink-subtle)' }}>{inq.productSlug}</div></td>
                        <td>{inq.phone}</td>
                        <td>{inq.inquiryType}</td>
                        <td>{inq.preferredDate} {inq.preferredSlot}</td>
                        <td><span className={`status-pill ${inq.status}`}>{inq.status}</span></td>
                        <td>
                          <select
                            className="select"
                            style={{ padding: '5px 8px', fontSize: 12 }}
                            value={inq.status}
                            onChange={async (e) => {
                              await apiFetch(`/api/admin/inquiries/${inq.id}/status`, { method: 'PUT', body: JSON.stringify({ status: e.target.value }) });
                              loadAll();
                            }}
                          >
                            <option value="new">New</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="contacted">Contacted</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'webhooks' && (
            <div className="admin-card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 26, margin: '0 0 14px', color: 'var(--maroon)' }}>Razorpay Webhook Verification Log</h3>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead><tr><th>Event</th><th>Provider</th><th>HMAC Valid</th><th>Time</th></tr></thead>
                  <tbody>
                    {webhooks.map((w) => (
                      <tr key={w.id}>
                        <td><strong>{w.eventType}</strong></td>
                        <td>{w.provider}</td>
                        <td><span className={`status-pill ${w.signatureValid ? 'paid' : 'new'}`}>{w.signatureValid ? 'Valid' : 'Invalid'}</span></td>
                        <td className="tabular">{new Date(w.createdAt).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
