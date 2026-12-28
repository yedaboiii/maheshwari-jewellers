import React, { useEffect, useState } from 'react';
import { Camera, CheckCircle2, Package, Search, ShieldCheck } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/api';
import { capturePhotoOrReceipt, isNativeApp } from '../lib/capacitor';
import { formatINR } from '../lib/pricing';
import type { OrderRecord } from '../types';

export function OrdersPage() {
  const { user, toast } = useStore();
  const [params] = useSearchParams();
  const [orderNum, setOrderNum] = useState(params.get('track') || 'KVR-2026-1042');
  const [tracked, setTracked] = useState<OrderRecord | null>(null);
  const [myOrders, setMyOrders] = useState<OrderRecord[]>([]);
  const [err, setErr] = useState('');
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  const track = async (num: string) => {
    if (!num.trim()) return;
    setErr('');
    try {
      const res = await apiFetch<{ order: OrderRecord }>(`/api/orders/track/${encodeURIComponent(num.trim())}`);
      setTracked(res.order);
    } catch (e: any) {
      setTracked(null);
      setErr(e.message || 'Order not found');
    }
  };

  useEffect(() => {
    track(orderNum);
  }, []);

  useEffect(() => {
    if (user) {
      apiFetch<{ orders: OrderRecord[] }>('/api/orders')
        .then((r) => setMyOrders(r.orders))
        .catch(() => {});
    }
  }, [user]);

  const handleReceiptScan = async () => {
    const pic = await capturePhotoOrReceipt();
    if (pic) {
      setReceiptPreview(pic);
      toast('Receipt photo attached locally');
    } else if (!isNativeApp) {
      toast('Use the file picker on desktop or native camera inside the Android APK.');
    }
  };

  return (
    <div className="container section-pad" style={{ paddingTop: 40, maxWidth: 960 }}>
      <div className="section-header">
        <span className="eyebrow centered">Insured Sequel Transit</span>
        <h1 className="display-title" style={{ fontSize: 'clamp(34px, 5vw, 52px)' }}>Track Your Heirloom</h1>
        <p>Enter your order ID (try seeded sample <strong>KVR-2026-1042</strong>) to inspect hallmarking, payment verification, and dispatch milestones.</p>
      </div>

      <form
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          track(orderNum);
        }}
        className="card-surface"
        style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 26 }}
      >
        <input
          className="input"
          style={{ flex: 1, minWidth: 220 }}
          value={orderNum}
          onChange={(e) => setOrderNum(e.target.value)}
          placeholder="e.g. KVR-2026-1042"
        />
        <button className="btn btn-maroon" type="submit">
          <Search size={14} /> Track Order
        </button>
      </form>

      {err && <div className="card-surface" style={{ color: 'var(--danger)', marginBottom: 20 }}>{err}</div>}

      {tracked && (
        <div className="card-surface" style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div>
              <span className="eyebrow">Order {tracked.orderNumber}</span>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 30, margin: '6px 0 2px', color: 'var(--maroon)' }}>
                {tracked.customerName}
              </h3>
              <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                Placed {new Date(tracked.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className={`status-pill ${tracked.paymentStatus}`}>Payment: {tracked.paymentStatus}</span>
              <span className={`status-pill ${tracked.status}`}>{tracked.status.replace('_', ' ')}</span>
            </div>
          </div>

          {/* Timeline */}
          <div style={{ borderLeft: '2px solid var(--gold)', paddingLeft: 20, marginLeft: 8, display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
            {tracked.trackingEvents.map((ev, i) => (
              <div key={i} style={{ position: 'relative' }}>
                <CheckCircle2
                  size={16}
                  style={{ position: 'absolute', left: -29, top: 2, background: 'var(--ivory-card)', color: 'var(--success)' }}
                />
                <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--maroon)' }}>{ev.label}</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-subtle)' }}>
                  {new Date(ev.timestamp).toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {tracked.items.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 10, background: 'var(--ivory)', borderRadius: 4 }}>
                <img src={item.image} alt="" style={{ width: 58, height: 64, objectFit: 'cover', borderRadius: 3 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 19, color: 'var(--maroon)' }}>{item.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                    {item.purity} · {item.metalTone} · {item.size} · <ShieldCheck size={11} style={{ verticalAlign: 'middle' }} /> HUID {item.huidCode}
                  </div>
                </div>
                <strong className="tabular">{formatINR(item.breakdown.total * item.quantity)}</strong>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleReceiptScan}>
                <Camera size={13} /> Scan Receipt
              </button>
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                Upload Proof
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setReceiptPreview(URL.createObjectURL(f));
                      toast(`Receipt "${f.name}" attached`);
                    }
                  }}
                />
              </label>
            </div>
            <div className="tabular" style={{ fontSize: 18, fontWeight: 600, color: 'var(--maroon)' }}>
              Total: {formatINR(tracked.grandTotal)}
            </div>
          </div>

          {receiptPreview && (
            <div style={{ marginTop: 14, fontSize: 12, color: 'var(--success)' }}>
              Receipt attached for verification.
            </div>
          )}
        </div>
      )}

      {myOrders.length > 0 && (
        <div>
          <h3 className="display-title" style={{ fontSize: 30, marginBottom: 14 }}>Your Order History</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {myOrders.map((o) => (
              <div key={o.id} className="card-surface" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Package size={18} style={{ color: 'var(--gold-dark)' }} />
                  <div>
                    <strong className="tabular" style={{ color: 'var(--maroon)' }}>{o.orderNumber}</strong>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{o.items.length} item(s) · {formatINR(o.grandTotal)}</div>
                  </div>
                </div>
                <button className="btn btn-outline btn-sm" onClick={() => { setOrderNum(o.orderNumber); track(o.orderNumber); }}>
                  View Timeline
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
