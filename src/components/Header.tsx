import { Heart, Search, ShieldCheck, ShoppingBag, User, Video } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/pricing';

export function Header() {
  const { rates, cartCount, setCartOpen, wishlistIds, user, openAppointment, setSearchOpen } = useStore();
  const rateKeys = ['24K', '22K', '18K', '925'];

  return (
    <header className="site-header">
      <div className="rate-ticker">
        <div className="rate-ticker-inner">
          <div className="rate-pills">
            <span style={{ color: 'var(--gold-light)', fontWeight: 600, letterSpacing: '0.16em', whiteSpace: 'nowrap' }}>
              LIVE RATES
            </span>
            {rateKeys.map((k) => {
              const r = rates[k];
              if (!r) return null;
              return (
                <span key={k} className="rate-pill tabular">
                  <strong>{k}</strong> {formatINR(r.ratePerGram)}/g
                  <span className="rate-up">
                    {r.change24h >= 0 ? `▲${r.change24h}` : `▼${Math.abs(r.change24h)}`}
                  </span>
                </span>
              );
            })}
          </div>
          <div className="ticker-meta">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <ShieldCheck size={13} /> BIS 916 HUID Hallmarked
            </span>
            <button
              onClick={() => openAppointment({ inquiryType: 'video_call' })}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--gold-light)',
                fontSize: 11,
                letterSpacing: '0.1em',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: 0,
              }}
            >
              <Video size={13} /> Book Video Consultation
            </button>
          </div>
        </div>
      </div>

      <div className="container nav-bar">
        <Link to="/" className="brand-mark" aria-label="MAHESHWARI Home">
          <span className="brand-emblem">
            <img src="/icon-192.png" alt="Maheshwari emblem" />
          </span>
          <span className="brand-wordmark">
            <span className="name">MAHESHWARI</span>
            <span className="sub">Fine Jewellery • Est. 1954</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/collections">Collections</NavLink>
          <NavLink to="/bridal">Bridal</NavLink>
          <NavLink to="/lookbook">Lookbook</NavLink>
          <NavLink to="/gold-scheme">Gold Scheme</NavLink>
          <NavLink to="/orders">Track Order</NavLink>
          <NavLink to="/admin">Admin</NavLink>
        </nav>

        <div className="nav-actions">
          <button className="btn-icon" aria-label="Search pieces" onClick={() => setSearchOpen(true)}>
            <Search size={19} strokeWidth={1.6} />
          </button>
          <Link to="/account?tab=wishlist" className="btn-icon" aria-label="Wishlist">
            <Heart size={19} strokeWidth={1.6} />
            {wishlistIds.length > 0 && <span className="badge-count">{wishlistIds.length}</span>}
          </Link>
          <Link to="/account" className="btn-icon" aria-label={user ? user.name : 'Account'}>
            <User size={19} strokeWidth={1.6} />
          </Link>
          <button className="btn-icon" aria-label="Open Bag" onClick={() => setCartOpen(true)}>
            <ShoppingBag size={19} strokeWidth={1.6} />
            {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
