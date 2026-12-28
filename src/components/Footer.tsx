import { ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { openAppointment } = useStore();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <span className="brand-emblem">
                <img src="/icon-192.png" alt="Maheshwari emblem" />
              </span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 28, letterSpacing: '0.2em', color: 'var(--ivory)' }}>
                MAHESHWARI
              </span>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.7, maxWidth: 340, color: 'rgba(250,246,240,0.72)' }}>
              Fourth-generation Jaipur &amp; Mumbai house crafting BIS 916 Hallmarked Temple Gold, uncut Syndicate Polki, Jadau Meenakari, and certified solitaires.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 18, fontSize: 12, color: 'var(--gold-light)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <ShieldCheck size={14} /> 100% HUID Verified
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Sparkles size={14} /> Lifetime Buyback
              </span>
            </div>
          </div>

          <div>
            <h4>The Collections</h4>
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
            <h4>Patron Services</h4>
            <ul className="footer-links">
              <li><Link to="/gold-scheme">Suvarna Sankalp 11+1</Link></li>
              <li><Link to="/orders">Track Insured Order</Link></li>
              <li><Link to="/lookbook">Worn in Light Lookbook</Link></li>
              <li>
                <button
                  onClick={() => openAppointment({ inquiryType: 'video_call' })}
                  style={{ background: 'none', border: 'none', padding: 0, color: 'inherit', fontSize: 13, cursor: 'pointer' }}
                >
                  Book Video Salon
                </button>
              </li>
              <li><Link to="/admin">Atelier Admin Console</Link></li>
            </ul>
          </div>

          <div>
            <h4>Flagship Salons</h4>
            <ul className="footer-links" style={{ color: 'rgba(250,246,240,0.72)' }}>
              <li><strong style={{ color: 'var(--ivory)' }}>Mumbai:</strong> Kala Ghoda, Fort, 400001</li>
              <li><strong style={{ color: 'var(--ivory)' }}>Jaipur:</strong> Johari Bazaar Courtyard, 302003</li>
              <li><strong style={{ color: 'var(--ivory)' }}>Bengaluru:</strong> Lavelle Road Salon, 560001</li>
              <li style={{ marginTop: 6, color: 'var(--gold-light)' }}>+91 22 4890 1954</li>
              <li>concierge@maheshwarijewels.in</li>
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
          <span>© 2026 House of Maheshwari Fine Jewellery Pvt. Ltd. All rights reserved.</span>
          <span>Live bullion pricing • 3% GST applied transparently • Insured Sequel Transit</span>
        </div>
      </div>
    </footer>
  );
}
