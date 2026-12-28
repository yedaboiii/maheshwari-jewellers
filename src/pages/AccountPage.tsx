import React, { useEffect, useState } from 'react';
import { Heart, LogOut, MapPin, Package, Shield, Smartphone, Trash2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/api';
import { formatINR } from '../lib/pricing';
import type { Address, OrderRecord } from '../types';

export function AccountPage() {
  const { user, loginWithToken, logout, wishlistIds, storefront, toast } = useStore();
  const [params] = useSearchParams();
  const [authTab, setAuthTab] = useState<'otp' | 'email' | 'register'>('otp');
  const [tab, setTab] = useState(params.get('tab') || 'profile');

  // OTP state
  const [phone, setPhone] = useState('+919820055432');
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState('');
  const [otpCode, setOtpCode] = useState('');

  // Email auth state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');

  // Account data
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [newAddr, setNewAddr] = useState<Address>({ label: 'Home', fullName: '', phone: '', line1: '', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' });

  const loadAccountData = () => {
    if (!user) return;
    apiFetch<{ addresses: Address[] }>('/api/addresses').then((r) => setAddresses(r.addresses)).catch(() => {});
    apiFetch<{ orders: OrderRecord[] }>('/api/orders').then((r) => setOrders(r.orders)).catch(() => {});
  };

  useEffect(() => {
    loadAccountData();
  }, [user]);

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ devOtp?: string; phone: string }>('/api/auth/otp/request', {
        method: 'POST',
        body: JSON.stringify({ phone }),
      });
      setOtpSent(true);
      setDevOtpHint(res.devOtp || '');
      toast('OTP generated for verification');
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ token: string; user: any }>('/api/auth/otp/verify', {
        method: 'POST',
        body: JSON.stringify({ phone, code: otpCode }),
      });
      loginWithToken(res.token, res.user);
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  const emailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ token: string; user: any }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      loginWithToken(res.token, res.user);
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  const register = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ token: string; user: any }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name: fullName, email, phone, password }),
      });
      loginWithToken(res.token, res.user);
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  const addAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/addresses', { method: 'POST', body: JSON.stringify(newAddr) });
      setNewAddr({ label: 'Home', fullName: '', phone: '', line1: '', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' });
      toast('Address saved');
      loadAccountData();
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  const wishlistProducts = (storefront?.allProducts || []).filter((p) => wishlistIds.includes(p.id));

  if (!user) {
    return (
      <div className="container section-pad" style={{ maxWidth: 520, paddingTop: 48 }}>
        <div className="section-header" style={{ marginBottom: 24 }}>
          <span className="eyebrow centered">Patron Sign-In</span>
          <h1 className="display-title" style={{ fontSize: 42 }}>Your Maheshwari Account</h1>
          <p>Access saved wishlists, address book, Suvarna Sankalp gold schemes, and insured order tracking.</p>
        </div>

        <div className="card-surface">
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <button className={`purity-pill ${authTab === 'otp' ? 'active' : ''}`} style={{ flex: 1, padding: 9 }} onClick={() => setAuthTab('otp')}>
              <Smartphone size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Phone OTP
            </button>
            <button className={`purity-pill ${authTab === 'email' ? 'active' : ''}`} style={{ flex: 1, padding: 9 }} onClick={() => setAuthTab('email')}>
              Email Login
            </button>
            <button className={`purity-pill ${authTab === 'register' ? 'active' : ''}`} style={{ flex: 1, padding: 9 }} onClick={() => setAuthTab('register')}>
              Create Account
            </button>
          </div>

          {authTab === 'otp' && (
            <form onSubmit={otpSent ? verifyOtp : requestOtp}>
              <div className="field">
                <label>Mobile Number</label>
                <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={otpSent} required />
              </div>
              {otpSent && (
                <>
                  {devOtpHint && (
                    <div style={{ padding: '9px 12px', background: 'var(--ivory-warm)', border: '1px solid var(--gold-hairline)', borderRadius: 4, fontSize: 12, marginBottom: 12 }}>
                      Dev Preview OTP: <strong className="tabular">{devOtpHint}</strong>
                    </div>
                  )}
                  <div className="field">
                    <label>6-Digit OTP</label>
                    <input className="input tabular" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} maxLength={6} required placeholder="Enter 6-digit code" />
                  </div>
                </>
              )}
              <button type="submit" className="btn btn-gold" style={{ width: '100%' }}>
                {otpSent ? 'Verify & Sign In' : 'Send One-Time Password'}
              </button>
            </form>
          )}

          {authTab === 'email' && (
            <form onSubmit={emailLogin}>
              <div className="field">
                <label>Email Address</label>
                <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="meera@example.com" />
              </div>
              <div className="field">
                <label>Password</label>
                <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-gold" style={{ width: '100%' }}>Sign In</button>
            </form>
          )}

          {authTab === 'register' && (
            <form onSubmit={register}>
              <div className="field"><label>Full Name</label><input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required /></div>
              <div className="field"><label>Email</label><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
              <div className="field"><label>Phone</label><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
              <div className="field"><label>Password (6+ chars)</label><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
              <button type="submit" className="btn btn-gold" style={{ width: '100%' }}>Create Patron Account</button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="container section-pad" style={{ paddingTop: 40 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 24 }}>
        <div>
          <span className="eyebrow">Welcome Back</span>
          <h1 className="display-title" style={{ fontSize: 42 }}>{user.name}</h1>
          <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{user.email || user.phone}</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {user.role === 'admin' && (
            <Link to="/admin" className="btn btn-gold btn-sm"><Shield size={13} /> Open Admin Console</Link>
          )}
          <button className="btn btn-outline btn-sm" onClick={logout}><LogOut size={13} /> Sign Out</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        {[
          { id: 'profile', label: 'Orders', icon: Package },
          { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
          { id: 'addresses', label: `Addresses (${addresses.length})`, icon: MapPin },
        ].map((t) => (
          <button key={t.id} className={`btn btn-sm ${tab === t.id ? 'btn-maroon' : 'btn-outline'}`} onClick={() => setTab(t.id)}>
            <t.icon size={13} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {orders.map((o) => (
            <div key={o.id} className="card-surface" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <strong className="tabular" style={{ color: 'var(--maroon)', fontSize: 16 }}>{o.orderNumber}</strong>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{o.items.length} piece(s) · {formatINR(o.grandTotal)}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className={`status-pill ${o.status}`}>{o.status.replace('_', ' ')}</span>
                <Link to={`/orders?track=${o.orderNumber}`} className="btn btn-outline btn-sm">Track</Link>
              </div>
            </div>
          ))}
          {orders.length === 0 && <div className="card-surface">No orders placed yet.</div>}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="catalog-grid">
          {wishlistProducts.map((p) => <ProductCard key={p.id} product={p} />)}
          {wishlistProducts.length === 0 && <div className="card-surface">Your wishlist is empty. Tap the heart on any piece to save it.</div>}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="pdp-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {addresses.map((a) => (
              <div key={a.id} className="card-surface" style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <strong style={{ color: 'var(--maroon)' }}>{a.label}</strong> · {a.fullName}
                  <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 4 }}>{a.line1}, {a.city}, {a.state} — {a.pincode}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-subtle)' }}>{a.phone}</div>
                </div>
                <button
                  className="btn-icon"
                  onClick={async () => {
                    await apiFetch(`/api/addresses/${a.id}`, { method: 'DELETE' });
                    loadAccountData();
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={addAddress} className="card-surface">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, margin: '0 0 14px', color: 'var(--maroon)' }}>Add New Address</h3>
            <div className="form-grid-2">
              <div className="field"><label>Label</label><input className="input" value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} /></div>
              <div className="field"><label>Full Name</label><input className="input" required value={newAddr.fullName} onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })} /></div>
            </div>
            <div className="field"><label>Phone</label><input className="input" required value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} /></div>
            <div className="field"><label>Address Line</label><input className="input" required value={newAddr.line1} onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })} /></div>
            <div className="form-grid-2">
              <div className="field"><label>City</label><input className="input" required value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} /></div>
              <div className="field"><label>State</label><input className="input" required value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} /></div>
            </div>
            <div className="field"><label>PIN Code</label><input className="input" required value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })} /></div>
            <button type="submit" className="btn btn-maroon" style={{ width: '100%' }}>Save Address</button>
          </form>
        </div>
      )}
    </div>
  );
}
