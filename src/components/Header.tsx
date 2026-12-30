import { Heart, MessageCircle, Phone, Search, ShieldCheck, User, Video } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl, buildTelUrl, logAvailabilityClick } from '../lib/contact';
import { formatINR } from '../lib/pricing';

export function Header() {
  const {
    rates,
    wishlistCount,
    setWishlistOpen,
    showroomSettings,
    user,
    openAppointment,
    setSearchOpen,
  } = useStore();
  const rateKeys = ['24K', '22K', '18K', '925'];
  const waUrl = buildGeneralWhatsAppUrl(showroomSettings);
  const telUrl = buildTelUrl(showroomSettings);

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
              <ShieldCheck size={13} /> BIS 916 HUID Showroom
            </span>
            <a
              href={telUrl}
              onClick={() => logAvailabilityClick({ inquiryType: 'phone_call', message: 'Called from top ticker bar' })}
              style={{ color: 'var(--gold-light)', display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11 }}
            >
              <Phone size={12} /> {showroomSettings.phoneNumber}
            </a>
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
              <Video size={13} /> Book Video Visit
            </button>
          </div>
        </div>
      </div>

      <div className="container nav-bar">
        <Link to="/" className="brand-mark" aria-label="KAVERI Home">
          <span className="brand-emblem">
            <img src="/icon-192.png" alt="Kaveri emblem" />
          </span>
          <span className="brand-wordmark">
            <span className="name">KAVERI</span>
            <span className="sub">Digital Showroom • Est. 1954</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/collections">Collections</NavLink>
          <NavLink to="/bridal">Bridal</NavLink>
          <NavLink to="/lookbook">Lookbook</NavLink>
          <NavLink to="/gold-scheme">Gold Scheme</NavLink>
          <NavLink to="/admin">Admin</NavLink>
        </nav>

        <div className="nav-actions">
          <button className="btn-icon" aria-label="Search pieces" onClick={() => setSearchOpen(true)}>
            <Search size={19} strokeWidth={1.6} />
          </button>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-icon"
            aria-label="WhatsApp Showroom"
            title="Chat on WhatsApp"
            style={{ color: '#1F7A4D' }}
            onClick={() => logAvailabilityClick({ inquiryType: 'whatsapp_check', message: 'WhatsApp icon tapped in header' })}
          >
            <MessageCircle size={19} strokeWidth={1.7} />
          </a>
          <button className="btn-icon" aria-label="Open Wishlist" onClick={() => setWishlistOpen(true)}>
            <Heart size={19} strokeWidth={1.6} />
            {wishlistCount > 0 && <span className="badge-count">{wishlistCount}</span>}
          </button>
          <Link to="/account" className="btn-icon" aria-label={user ? user.name : 'Account'}>
            <User size={19} strokeWidth={1.6} />
          </Link>
        </div>
      </div>
    </header>
  );
}
