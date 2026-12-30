import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Heart, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import {
  buildSingleProductWhatsAppUrl,
  buildTelUrl,
  getAvailabilityLabel,
  logAvailabilityClick,
} from '../lib/contact';
import { calculateClientBreakdown, formatINR } from '../lib/pricing';
import type { Product } from '../types';

export function ProductCard({ product }: { product: Product }) {
  const { rates, makingRules, showroomSettings, wishlistIds, toggleWishlist } = useStore();
  const [purity, setPurity] = useState(product.defaultPurity);
  const [metalTone, setMetalTone] = useState(product.metalTones[0] || 'Yellow');
  const [size, setSize] = useState(product.sizes[0] || 'Standard');
  const [showBreakdown, setShowBreakdown] = useState(false);

  const breakdown = useMemo(() => {
    if (!Object.keys(rates).length) return product.priceBreakdown;
    return calculateClientBreakdown(product, purity, metalTone, size, rates, makingRules);
  }, [product, purity, metalTone, size, rates, makingRules]);

  const saved = wishlistIds.includes(product.id);
  const avail = getAvailabilityLabel(product.stock);
  const waUrl = buildSingleProductWhatsAppUrl(showroomSettings, product, breakdown);
  const telUrl = buildTelUrl(showroomSettings);

  return (
    <article className="product-card">
      <div className="product-media">
        <Link to={`/product/${product.slug}`} aria-label={product.name}>
          <img src={product.images[0]} alt={product.name} loading="lazy" />
        </Link>
        <span className="huid-chip" title="BIS Hallmarked Unique ID">
          <ShieldCheck size={12} /> HUID · {product.huidCode}
        </span>
        <button
          className={`wish-btn ${saved ? 'active' : ''}`}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          onClick={() => toggleWishlist(product, { purity, metalTone, size })}
        >
          <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <span className={`avail-badge-overlay ${avail.tone}`}>{avail.label}</span>
      </div>

      <div className="product-body">
        <span className="product-cat">
          {product.craft.replace('-', ' ')} · {product.category}
        </span>
        <Link to={`/product/${product.slug}`}>
          <h3 className="product-title">{product.name}</h3>
        </Link>
        <div className="product-meta tabular">
          Net Wt: <strong>{breakdown.netWeight}g</strong> · Gross: {breakdown.grossWeight}g
        </div>

        {/* Purity Swatches */}
        {product.purityOptions.length > 0 && (
          <div className="swatch-row" role="group" aria-label="Purity">
            {product.purityOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                className={`purity-pill ${purity === opt ? 'active' : ''}`}
                onClick={() => setPurity(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        {/* Metal Tone + Size */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div className="swatch-row" role="group" aria-label="Metal Tone">
            {product.metalTones.map((tone) => (
              <button
                key={tone}
                type="button"
                title={`${tone} finish`}
                aria-label={`${tone} finish`}
                className={`tone-dot tone-${tone} ${metalTone === tone ? 'active' : ''}`}
                onClick={() => setMetalTone(tone)}
              />
            ))}
            <span style={{ fontSize: 11, color: 'var(--ink-subtle)', marginLeft: 4 }}>{metalTone}</span>
          </div>

          {product.sizes.length > 1 && (
            <select
              aria-label="Select size"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              style={{
                padding: '3px 6px',
                fontSize: 11,
                border: '1px solid var(--border)',
                borderRadius: 2,
                background: '#fff',
                color: 'var(--ink)',
              }}
            >
              {product.sizes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="price-row">
          <div>
            <div className="price-main tabular">{formatINR(breakdown.total)}</div>
            <span style={{ fontSize: 10, color: 'var(--ink-subtle)' }}>Est. Value · Incl. 3% GST</span>
          </div>
          <button
            type="button"
            className="breakdown-toggle"
            onClick={() => setShowBreakdown((v) => !v)}
          >
            Price Breakup {showBreakdown ? <ChevronUp size={11} style={{ verticalAlign: 'middle' }} /> : <ChevronDown size={11} style={{ verticalAlign: 'middle' }} />}
          </button>
        </div>

        {showBreakdown && (
          <div className="price-breakdown-box tabular">
            <div className="pb-row">
              <span>{breakdown.purity} Gold ({breakdown.netWeight}g × {formatINR(breakdown.ratePerGram)})</span>
              <span>{formatINR(breakdown.metalValue)}</span>
            </div>
            {breakdown.stoneValue > 0 && (
              <div className="pb-row">
                <span>Stone / Polki ({breakdown.stoneWeight}g)</span>
                <span>{formatINR(breakdown.stoneValue)}</span>
              </div>
            )}
            <div className="pb-row">
              <span>
                Making ({breakdown.makingRule.ruleType === 'percent' ? `${breakdown.makingRule.value}%` : `${formatINR(breakdown.makingRule.value)}/g`})
              </span>
              <span>{formatINR(breakdown.makingCharges)}</span>
            </div>
            <div className="pb-row">
              <span>GST (3%)</span>
              <span>{formatINR(breakdown.gst)}</span>
            </div>
            <div className="pb-row total">
              <span>Showroom Estimate</span>
              <span>{formatINR(breakdown.total)}</span>
            </div>
          </div>
        )}

        {/* Showroom Actions: WhatsApp + Call + Wishlist */}
        <div className="card-action-grid">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-sm"
            style={{ flex: 1, padding: '9px 10px' }}
            onClick={() =>
              logAvailabilityClick({
                inquiryType: 'whatsapp_check',
                productSlug: product.slug,
                message: `Checked availability for ${product.name} (${product.sku}, ${purity} ${metalTone} ${size})`,
              })
            }
          >
            <MessageCircle size={13} /> Ask Availability
          </a>
          <a
            href={telUrl}
            className="btn btn-outline btn-sm"
            aria-label={`Call showroom about ${product.name}`}
            title="Call Showroom"
            style={{ padding: '9px 11px' }}
            onClick={() =>
              logAvailabilityClick({
                inquiryType: 'phone_call',
                productSlug: product.slug,
                message: `Called showroom about ${product.name} (${product.sku})`,
              })
            }
          >
            <Phone size={13} />
          </a>
        </div>
      </div>
    </article>
  );
}
