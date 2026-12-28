import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/pricing';

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, cartTotals, updateQty, removeFromCart } = useStore();
  const navigate = useNavigate();

  if (!cartOpen) return null;

  return (
    <div className="overlay-backdrop" onClick={() => setCartOpen(false)}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()} aria-label="Shopping Bag">
        <div className="drawer-head">
          <h3>Your Jewellery Bag</h3>
          <button className="btn-icon" aria-label="Close bag" onClick={() => setCartOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 16px', color: 'var(--ink-muted)' }}>
              <ShoppingBag size={40} strokeWidth={1.2} style={{ color: 'var(--gold)', marginBottom: 14 }} />
              <h4 style={{ fontFamily: 'var(--font-display)', fontSize: 26, margin: '0 0 8px', color: 'var(--maroon)' }}>
                Your velvet tray is empty
              </h4>
              <p style={{ fontSize: 13.5, lineHeight: 1.6, marginBottom: 22 }}>
                Explore BIS Hallmarked bridal suites, temple harams, and contemporary solitaires priced at live bullion rates.
              </p>
              <button
                className="btn btn-maroon btn-sm"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/collections');
                }}
              >
                Browse Collections
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {cart.map((item) => (
                <div
                  key={item.key}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '76px 1fr',
                    gap: 12,
                    paddingBottom: 14,
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: 76, height: 88, objectFit: 'cover', borderRadius: 4 }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <strong style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--maroon)', lineHeight: 1.15 }}>
                        {item.name}
                      </strong>
                      <button
                        onClick={() => removeFromCart(item.key)}
                        aria-label="Remove item"
                        style={{ background: 'none', border: 'none', color: 'var(--ink-subtle)', cursor: 'pointer', padding: 2 }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                      {item.purity} · {item.metalTone} · {item.size} · {item.breakdown.netWeight}g
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--gold-dark)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <ShieldCheck size={11} /> HUID: {item.huidCode}
                    </span>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--border)', borderRadius: 2 }}>
                        <button
                          onClick={() => updateQty(item.key, item.quantity - 1)}
                          style={{ background: 'none', border: 'none', padding: '4px 8px', cursor: 'pointer' }}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="tabular" style={{ fontSize: 12, padding: '0 8px' }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQty(item.key, item.quantity + 1)}
                          style={{ background: 'none', border: 'none', padding: '4px 8px', cursor: 'pointer' }}
                          aria-label="Increase quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <strong className="tabular" style={{ fontSize: 15, color: 'var(--maroon)' }}>
                        {formatINR(item.breakdown.total * item.quantity)}
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-foot">
            <div className="price-breakdown-box tabular" style={{ marginBottom: 14 }}>
              <div className="pb-row">
                <span>Gold / Metal Value</span>
                <span>{formatINR(cartTotals.metal)}</span>
              </div>
              {cartTotals.stone > 0 && (
                <div className="pb-row">
                  <span>Stones &amp; Polki</span>
                  <span>{formatINR(cartTotals.stone)}</span>
                </div>
              )}
              <div className="pb-row">
                <span>Making Charges</span>
                <span>{formatINR(cartTotals.making)}</span>
              </div>
              <div className="pb-row">
                <span>GST (3%)</span>
                <span>{formatINR(cartTotals.gst)}</span>
              </div>
              <div className="pb-row total">
                <span>Total Payable</span>
                <span>{formatINR(cartTotals.total)}</span>
              </div>
            </div>
            <button
              className="btn btn-gold"
              style={{ width: '100%' }}
              onClick={() => {
                setCartOpen(false);
                navigate('/checkout');
              }}
            >
              Proceed to Insured Checkout
            </button>
            <p style={{ fontSize: 11, color: 'var(--ink-subtle)', textAlign: 'center', margin: '10px 0 0' }}>
              Razorpay / UPI · Store Pickup · Complimentary Insured Transit
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
