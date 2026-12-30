import { MessageCircle, Phone, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl, buildTelUrl, logAvailabilityClick } from '../lib/contact';

export function Footer() {
  const { openAppointment, showroomSettings } = useStore();
  const waUrl = buildGeneralWhatsAppUrl(showroomSettings);
  const telUrl = buildTelUrl(showroomSettings);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <span className="brand-emblem">
                <img src="/icon-192.png" alt="Kaveri emblem" />
              </span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 28, letterSpacing: '0.2em', color: 'var(--ivory)' }}>
                KAVERI
              </span>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.7, maxWidth: 340, color: 'rgba(250,246,240,0.72)' }}>
              Explore our curated digital showroom of BIS 916 Hallmarked Temple Gold, uncut Syndicate Polki, Jadau Meenakari, and certified solitaires. Shortlist your favourites and connect with our showroom on WhatsApp or call.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 18, fontSize: 12, color: 'var(--gold-light)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <ShieldCheck size={14} /> 100% HUID Verified
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Sparkles size={14} /> In-Showroom Viewing
              </span>
            </div>
          </div>

          <div>
            <h4>The Showroom</h4>
            <ul className="footer-links">
              <li><Link to="/collections?occasion=bridal">Bridal Trousseau</Link></li>
              <li><Link to="/collections?occasion=temple">Temple Gold</Link></li>
              <li><Link to="/collections?craft=polki">Jaipur Polki</Link></li>
              <li><Link to="/collections?craft=jadau">Heritage Jadau</Link></li>
              <li><Link to="/collections?occasion=solitaires">Certified Solitaires</Link></li>
              <li><Link to="/collections?craft=silver-oxidized">Oxidized Silver</Link></li>
            </ul>
          </div>

          <div>
            <h4>Patron Desk</h4>
            <ul className="footer-links">
              <li><Link to="/gold-scheme">Suvarna Sankalp 11+1</Link></li>
              <li><Link to="/lookbook">Worn in Light Lookbook</Link></li>
              <li>
                <button
                  onClick={() => openAppointment({ inquiryType: 'showroom' })}
                  style={{ background: 'none', border: 'none', padding: 0, color: 'inherit', fontSize: 13, cursor: 'pointer' }}
                >
                  Book Showroom Visit
                </button>
              </li>
              <li><Link to="/account">Patron Sign-In &amp; Wishlist</Link></li>
              <li><Link to="/admin">Showroom Admin Console</Link></li>
            </ul>
          </div>

          <div>
            <h4>Direct Availability Desk</h4>
            <ul className="footer-links" style={{ color: 'rgba(250,246,240,0.78)' }}>
              <li>{showroomSettings.primaryAddress}</li>
              <li style={{ color: 'var(--gold-light)' }}>{showroomSettings.businessHours}</li>
              <li style={{ marginTop: 6 }}>
                <a
                  href={telUrl}
                  onClick={() => logAvailabilityClick({ inquiryType: 'phone_call', message: 'Called from footer' })}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--ivory)' }}
                >
                  <Phone size={13} /> {showroomSettings.phoneNumber}
                </a>
              </li>
              <li>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => logAvailabilityClick({ inquiryType: 'whatsapp_check', message: 'WhatsApp tapped from footer' })}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#8AE2B0' }}
                >
                  <MessageCircle size={13} /> WhatsApp Showroom
                </a>
              </li>
              <li>{showroomSettings.email}</li>
            </ul>
          </div>
        </div>

        <div
          style={{
            marginTop: 42,
            paddingTop: 18,
            borderTop: '1px solid rgba(200,157,84,0.2)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: 12,
            color: 'rgba(250,246,240,0.58)',
          }}
        >
          <span>© 2026 {showroomSettings.showroomName}. All rights reserved.</span>
          <span>Digital Showcase Only · Live Bullion Estimates · Call or WhatsApp for Availability</span>
        </div>
      </div>
    </footer>
  );
}
