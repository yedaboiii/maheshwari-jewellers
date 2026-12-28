import { useMemo, useState } from 'react';
import { Plus, Video, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/pricing';

export function LookbookPage() {
  const { storefront, addToCart } = useStore();
  const [openKey, setOpenKey] = useState<string | null>(null);

  const bySlug = useMemo(() => {
    const m: Record<string, any> = {};
    storefront?.allProducts.forEach((p) => { m[p.slug] = p; });
    return m;
  }, [storefront]);

  return (
    <div className="container section-pad" style={{ paddingTop: 44 }}>
      <div className="section-header">
        <span className="eyebrow centered">Shoppable Editorial</span>
        <h1 className="display-title" style={{ fontSize: 'clamp(36px, 5vw, 56px)' }}>Worn in <em>Light</em></h1>
        <p>Tap any glowing antique-gold hotspot to inspect weights, HUID hallmarks, and add the exact heirloom to your bag.</p>
      </div>
      <div className="lookbook-grid">
        {(storefront?.lookbook || []).map((lb) => (
          <div key={lb.id} className="lookbook-card">
            <img src={lb.imageUrl} alt={lb.title} />
            {lb.tags.map((tag, i) => {
              const key = `${lb.id}-${i}`;
              const isOpen = openKey === key;
              const target = bySlug[tag.productSlug];
              return (
                <div key={key}>
                  <button
                    className={`hotspot-pin ${isOpen ? 'active' : ''}`}
                    style={{ left: `${tag.x}%`, top: `${tag.y}%` }}
                    onClick={() => setOpenKey(isOpen ? null : key)}
                  >
                    {isOpen ? <X size={13} /> : <Plus size={13} />}
                  </button>
                  {isOpen && target && (
                    <div className="pin-popover">
                      <img src={target.images[0]} alt={target.name} />
                      <div style={{ flex: 1 }}>
                        <Link to={`/product/${target.slug}`} style={{ fontFamily: 'var(--font-display)', fontSize: 17, color: 'var(--maroon)' }}>
                          {target.name}
                        </Link>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                          <strong className="tabular" style={{ fontSize: 13 }}>{formatINR(target.priceBreakdown.total)}</strong>
                          <button className="btn btn-maroon btn-sm" style={{ padding: '4px 10px', fontSize: 10 }} onClick={() => addToCart(target)}>Add</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <div className="lookbook-caption">
              <h3>{lb.title}</h3>
              <p>{lb.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BridalPage() {
  const { storefront, openAppointment } = useStore();
  const bridal = storefront?.bridalProducts || [];

  return (
    <div>
      <section className="showroom-hero">
        <div className="showroom-media">
          <img src="/images/occasion-bridal.jpg" alt="Maheshwari Bridal Edit" />
        </div>
        <div className="showroom-panel">
          <span className="eyebrow light">The Royal Trousseau</span>
          <h2>Heirlooms for the Seven Vows</h2>
          <p>Work directly with our Mumbai &amp; Jaipur bridal curators to balance choker, rani haar, maang tikka, and bangle silhouettes against your wedding silk.</p>
          <div className="hero-cta-row">
            <button className="btn btn-gold" onClick={() => openAppointment({ inquiryType: 'bridal' })}>
              <Video size={14} /> Book Private Bridal Suite
            </button>
            <Link to="/gold-scheme" className="btn btn-outline-light">Explore 11+1 Plan</Link>
          </div>
        </div>
      </section>

      <div className="container section-pad">
        <div className="section-header">
          <span className="eyebrow centered">Signature Bridal Pieces</span>
          <h2>Trousseau <em>Edit</em></h2>
        </div>
        <div className="catalog-grid">
          {bridal.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </div>
  );
}
