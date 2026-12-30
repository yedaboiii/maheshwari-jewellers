import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Heart,
  MessageCircle,
  Pause,
  Play,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { HomeSkeleton } from '../components/Skeletons';
import { useStore } from '../context/StoreContext';
import {
  buildGeneralWhatsAppUrl,
  buildSingleProductWhatsAppUrl,
  buildTelUrl,
  getAvailabilityLabel,
  logAvailabilityClick,
} from '../lib/contact';
import { calculateClientBreakdown, formatINR } from '../lib/pricing';

const OCCASIONS = [
  { slug: 'bridal', title: 'Bridal', sub: 'Trousseau Suites', image: '/images/occasion-bridal.jpg' },
  { slug: 'temple', title: 'Temple', sub: 'Antique Nakshi', image: '/images/occasion-temple.jpg' },
  { slug: 'daily', title: 'Daily Wear', sub: '18K Essentials', image: '/images/occasion-daily.jpg' },
  { slug: 'festive', title: 'Festive', sub: 'Heirloom Glow', image: '/images/occasion-festive.jpg' },
  { slug: 'gifting', title: 'Gifting', sub: 'Velvet Keepsakes', image: '/images/occasion-gifting.jpg' },
  { slug: 'solitaires', title: 'Solitaires', sub: 'IGI Certified', image: '/images/occasion-solitaires.jpg' },
];

const CRAFTS = [
  { slug: 'temple-gold', title: 'Temple Gold', badge: 'Thanjavur', copy: 'Hand-carved Lakshmi relief finished with aged geru matte patina.', image: '/images/occasion-temple.jpg' },
  { slug: 'kundan', title: 'Kundan', badge: 'Bikaner', copy: 'Pure 24K foil setting holding uncut glass diamonds on silk doris.', image: '/images/craft-kundan.jpg' },
  { slug: 'polki', title: 'Polki', badge: 'Jaipur', copy: 'Natural syndicate uncut diamonds paired with South Sea pearls.', image: '/images/craft-polki.jpg' },
  { slug: 'jadau', title: 'Jadau', badge: 'Royal Court', copy: 'Burmese rubies & Zambian emeralds with hidden meenakari backs.', image: '/images/craft-jadau.jpg' },
  { slug: 'solitaires', title: 'Solitaires', badge: 'IGI VVS1', copy: 'Architectural micro-pavÃ© galleries celebrating pure fire.', image: '/images/occasion-solitaires.jpg' },
  { slug: 'silver-oxidized', title: 'Oxidized Silver', badge: '925 Sterling', copy: 'Desert courtyard haslis, cuffs, and ghungroo heirlooms.', image: '/images/craft-silver.jpg' },
];

const LOOK_CONFIGS = [
  {
    id: 'look-crimson',
    label: 'Crimson Muhurtham',
    subtitle: 'Layered Kundan choker with Jadau rani haar & temple accents',
    portrait: '/images/occasion-bridal.jpg',
    slugs: ['maharani-kundan-bridal-choker', 'devika-jadau-emerald-rani-haar', 'zoya-bridal-maang-tikka'],
  },
  {
    id: 'look-sangeet',
    label: 'Candlelit Sangeet',
    subtitle: 'Ivory organza illuminated by emerald cabochons & Polki chandbalis',
    portrait: '/images/occasion-festive.jpg',
    slugs: ['ambika-jadau-emerald-choker', 'mayuri-emerald-polki-chandbalis', 'shahi-kundan-jhumka-tikka-set'],
  },
  {
    id: 'look-temple',
    label: 'Sanctum & Brass',
    subtitle: 'Sacred South Indian heirloom silhouettes in antique 22K gold',
    portrait: '/images/occasion-temple.jpg',
    slugs: ['padmavathi-lakshmi-temple-haram', 'kanchi-nakshi-temple-jhumkas', 'maheshwari-stackable-gold-bangles'],
  },
];

const THREE_METAL_MODES = [
  { tone: 'Yellow', label: '22K Yellow Gold', purity: '22K', filter: 'contrast(1.03) saturate(1.06)', focus: 'left center', note: 'Warm heirloom richness echoing classic bridal jewellery.' },
  { tone: 'Rose', label: '18K Rose Gold', purity: '18K', filter: 'hue-rotate(-8deg) saturate(1.08)', focus: 'center center', note: 'Soft blush copper alloy sculpted for contemporary layering.' },
  { tone: 'White', label: '18K White Gold', purity: '18K', filter: 'saturate(0.32) contrast(1.08) brightness(1.04)', focus: 'right center', note: 'Rhodium-plated mirror lustre amplifying diamond brilliance.' },
];

export function HomePage() {
  const {
    storefront,
    loading,
    error,
    refreshStorefront,
    saveToWishlist,
    wishlistIds,
    rates,
    makingRules,
    showroomSettings,
    openAppointment,
  } = useStore();
  const [activeLookId, setActiveLookId] = useState(LOOK_CONFIGS[0].id);
  const [openPinKey, setOpenPinKey] = useState<string | null>(null);
  const [playingReelId, setPlayingReelId] = useState<string>('rel_01');
  const [mutedReels, setMutedReels] = useState(true);
  const [activeMetal, setActiveMetal] = useState(THREE_METAL_MODES[0]);

  const allProducts = storefront?.allProducts || [];
  const productBySlug = useMemo(() => {
    const map: Record<string, (typeof allProducts)[number]> = {};
    allProducts.forEach((p) => {
      map[p.slug] = p;
    });
    return map;
  }, [allProducts]);

  const activeLook = LOOK_CONFIGS.find((l) => l.id === activeLookId) || LOOK_CONFIGS[0];
  const lookProducts = activeLook.slugs.map((s) => productBySlug[s]).filter(Boolean);

  const threeMetalProduct =
    productBySlug['aanya-heritage-solitaire-kada'] || storefront?.threeMetalProducts?.[0] || allProducts[0];

  const threeMetalBreakdown = useMemo(() => {
    if (!threeMetalProduct || !Object.keys(rates).length) return threeMetalProduct?.priceBreakdown;
    return calculateClientBreakdown(
      threeMetalProduct,
      activeMetal.purity,
      activeMetal.tone,
      threeMetalProduct.sizes[0] || '2.4',
      rates,
      makingRules
    );
  }, [threeMetalProduct, activeMetal, rates, makingRules]);

  if (loading && !storefront) return <HomeSkeleton />;

  if (error && !storefront) {
    return (
      <div className="container section-pad" style={{ textAlign: 'center', maxWidth: 520 }}>
        <span className="eyebrow centered">Connection Issue</span>
        <h2 className="display-title" style={{ fontSize: 38, marginBottom: 12 }}>Unable to open the showroom</h2>
        <p style={{ color: 'var(--ink-muted)', marginBottom: 22 }}>{error}</p>
        <button className="btn btn-maroon" onClick={refreshStorefront}>Retry Loading</button>
      </div>
    );
  }

  const velvetBanner = storefront?.banners.find((b) => b.slot === 'hero_reveal');
  const showroomBanner = storefront?.banners.find((b) => b.slot === 'hero_showroom');
  const telUrl = buildTelUrl(showroomSettings);

  return (
    <div>
      {/* â”€â”€ 1A. Full-Bleed Velvet & Gold Curtain Reveal Hero â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="hero-velvet-stage">
        <div className="hero-curtain-left" aria-hidden="true" />
        <div className="hero-curtain-right" aria-hidden="true" />
        <img
          src={velvetBanner?.imageUrl || '/images/hero-velvet.jpg'}
          alt="Kundan bridal choker on deep maroon silk velvet"
          className="hero-bg-media"
        />
        <div className="hero-vignette" />
        <div className="container hero-content">
          <span className="eyebrow light">{velvetBanner?.eyebrow || 'EST. 1954 â€¢ JAIPUR & MUMBAI'}</span>
          <h1>
            Gold, Woven in <em>Heritage</em>
          </h1>
          <p>
            Browse our digital showroom of hallmarked Indian heirlooms. Shortlist your favourites to your wishlist and reach us on WhatsApp or call to confirm in-showroom availability.
          </p>
          <div className="hero-cta-row">
            <a href="#showroom-hero" className="btn btn-gold">
              Enter the Showroom <ArrowRight size={15} />
            </a>
            <Link to="/collections" className="btn btn-outline-light">
              View All Pieces
            </Link>
          </div>
        </div>
      </section>

      {/* â”€â”€ 1B. Showroom Hero ("Crafted for Generations") â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section id="showroom-hero" className="showroom-hero">
        <div className="showroom-media">
          <img
            src={showroomBanner?.imageUrl || '/images/hero-showroom.jpg'}
            alt="Maheshwari flagship fine jewellery salon"
          />
        </div>
        <div className="showroom-panel">
          <span className="eyebrow light">{showroomBanner?.eyebrow || 'DIGITAL SHOWROOM EDITION'}</span>
          <h2>
            {showroomBanner?.title || 'Crafted for Generations'}
          </h2>
          <p>
            Explore BIS Hallmarked 22K Temple Gold, uncut Syndicate Polki, and heritage bridal suites with live estimated pricing. No online checkoutâ€”simply shortlist your pieces and connect directly with our showroom.
          </p>
          <div className="hero-cta-row">
            <a
              href={buildGeneralWhatsAppUrl(showroomSettings)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              onClick={() => logAvailabilityClick({ inquiryType: 'whatsapp_check', message: 'Hero WhatsApp button tapped' })}
            >
              <MessageCircle size={15} /> WhatsApp Showroom
            </a>
            <a
              href={telUrl}
              className="btn btn-outline-light"
              onClick={() => logAvailabilityClick({ inquiryType: 'phone_call', message: 'Hero Call Showroom button tapped' })}
            >
              <Phone size={14} /> Call Showroom
            </a>
          </div>
          <div className="catalog-jump-pills" aria-label="Quick catalog jumps">
            <Link to="/collections?occasion=bridal" className="jump-pill">Bridal Suites</Link>
            <Link to="/collections?occasion=temple" className="jump-pill">Temple Gold</Link>
            <Link to="/collections?craft=polki" className="jump-pill">Jaipur Polki</Link>
            <Link to="/collections?occasion=solitaires" className="jump-pill">Solitaires</Link>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <div className="trust-strip">
        <div className="container" style={{ display: 'contents' }}>
          <div className="trust-item"><ShieldCheck size={16} /> 100% BIS 916 HUID</div>
          <div className="trust-item"><Award size={16} /> Live Gold-Rate Estimates</div>
          <div className="trust-item"><MessageCircle size={16} /> Instant WhatsApp Availability</div>
          <div className="trust-item"><Phone size={16} /> Direct Showroom Assistance</div>
        </div>
      </div>

      {/* â”€â”€ 2. Editorial Occasion Grid ("Six Moods. Timeless Heirloom") */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow centered">Browse by Occasion</span>
            <h2>Six Moods. <em>Timeless Heirloom</em></h2>
            <p>From the auspicious weight of a bridal muhurtham to whisper-light 18K everyday gold, discover designs shaped for every chapter.</p>
          </div>

          <div className="occasion-grid">
            {OCCASIONS.map((occ) => (
              <Link key={occ.slug} to={`/collections?occasion=${occ.slug}`} className="arch-card">
                <div className="arch-frame">
                  <div className="arch-img-wrap">
                    <img src={occ.image} alt={occ.title} loading="lazy" />
                  </div>
                </div>
                <span className="arch-label">{occ.title}</span>
                <span className="arch-sub">{occ.sub}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* â”€â”€ 3. Interactive "Try the Look" Section â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="section-pad section-maroon">
        <div className="container">
          <div className="try-look-grid">
            <div className="try-look-portrait">
              <img key={activeLook.id} src={activeLook.portrait} alt={activeLook.label} />
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  padding: '28px 24px',
                  background: 'linear-gradient(180deg, transparent, rgba(24,4,8,0.88))',
                }}
              >
                <span className="eyebrow light">Curated Styling</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '6px 0 4px', fontWeight: 500 }}>
                  {activeLook.label}
                </h3>
                <p style={{ margin: 0, fontSize: 13, color: 'rgba(250,246,240,0.82)' }}>{activeLook.subtitle}</p>
              </div>
            </div>

            <div>
              <div className="section-header left" style={{ marginBottom: 22 }}>
                <span className="eyebrow light">Interactive Styling</span>
                <h2 style={{ color: 'var(--ivory)' }}>
                  Try the <em>Look</em>
                </h2>
                <p style={{ color: 'rgba(250,246,240,0.78)' }}>
                  Select a bridal or festive silhouette to preview the paired pieces, shortlist them to your wishlist, or ask availability on WhatsApp.
                </p>
              </div>

              <div className="look-tabs" role="tablist">
                {LOOK_CONFIGS.map((look) => (
                  <button
                    key={look.id}
                    type="button"
                    role="tab"
                    aria-selected={activeLook.id === look.id}
                    className={`look-tab ${activeLook.id === look.id ? 'active' : ''}`}
                    onClick={() => setActiveLookId(look.id)}
                  >
                    {look.label}
                  </button>
                ))}
              </div>

              <div className="look-items-list">
                {lookProducts.map((item) => {
                  const saved = wishlistIds.includes(item.id);
                  const avail = getAvailabilityLabel(item.stock);
                  const waUrl = buildSingleProductWhatsAppUrl(showroomSettings, item, item.priceBreakdown);
                  return (
                    <div key={item.id} className="look-item-card">
                      <img src={item.images[0]} alt={item.name} className="look-item-thumb" />
                      <div>
                        <div style={{ fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--gold-light)' }}>
                          {item.defaultPurity} Â· {item.netWeight}g Â· {avail.label}
                        </div>
                        <Link
                          to={`/product/${item.slug}`}
                          style={{ fontFamily: 'var(--font-display)', fontSize: 21, color: 'var(--ivory)', display: 'block', marginTop: 2 }}
                        >
                          {item.name}
                        </Link>
                        <div className="tabular" style={{ fontSize: 13.5, color: 'var(--gold-light)', marginTop: 3 }}>
                          Est. {formatINR(item.priceBreakdown.total)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexDirection: 'column' }}>
                        <button
                          type="button"
                          className="btn btn-gold btn-sm"
                          style={{ padding: '7px 12px' }}
                          onClick={() => saveToWishlist(item)}
                        >
                          <Heart size={12} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
                        </button>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-whatsapp btn-sm"
                          style={{ padding: '7px 12px' }}
                          onClick={() =>
                            logAvailabilityClick({
                              inquiryType: 'whatsapp_check',
                              productSlug: item.slug,
                              message: `Try-the-Look availability inquiry: ${item.name} (${item.sku})`,
                            })
                          }
                        >
                          <MessageCircle size={12} /> Ask
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-gold"
                  onClick={() => {
                    lookProducts.forEach((p, idx) =>
                      saveToWishlist(p, { openDrawer: idx === lookProducts.length - 1 })
                    );
                  }}
                >
                  <Sparkles size={14} /> Save Complete Look to Wishlist
                </button>
                <a
                  href={buildGeneralWhatsAppUrl(
                    showroomSettings,
                    `Namaste ${showroomSettings.showroomName}, please share availability for the "${activeLook.label}" look:\n${lookProducts.map((p) => `â€¢ ${p.name} (${p.sku})`).join('\n')}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-light"
                  onClick={() =>
                    logAvailabilityClick({
                      inquiryType: 'whatsapp_check',
                      productSlug: lookProducts[0]?.slug || '',
                      message: `Complete look inquiry: ${activeLook.label}`,
                    })
                  }
                >
                  <MessageCircle size={14} /> Ask About Look
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* â”€â”€ 4. Bold Vertical Craft Tiles ("Pick a Craft") â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="section-pad" style={{ background: 'var(--ivory-warm)' }}>
        <div className="container">
          <div className="section-header left" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <span className="eyebrow">Heritage Karigari</span>
              <h2 style={{ marginBottom: 4 }}>Pick a <em>Craft</em></h2>
              <p>Six regional Indian goldsmithing lineages, displayed in our showroom.</p>
            </div>
            <Link to="/collections" className="btn btn-outline btn-sm">
              All Crafts <ArrowRight size={14} />
            </Link>
          </div>

          <div className="scroll-rail">
            {CRAFTS.map((craft) => (
              <Link key={craft.slug} to={`/collections?craft=${craft.slug}`} className="craft-tile">
                <img src={craft.image} alt={craft.title} loading="lazy" />
                <span className="craft-tile-badge">{craft.badge}</span>
                <div className="craft-tile-overlay">
                  <h3>{craft.title}</h3>
                  <p>{craft.copy}</p>
                  <span className="craft-link">
                    Explore {craft.title} <ArrowRight size={13} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* â”€â”€ 5. Product Rail & Live Price Estimate ("Every Piece, Hallmarked") */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow centered">Showroom Catalogue</span>
            <h2>Every Piece, <em>Hallmarked</em></h2>
            <p>Toggle purity, metal tone, and size to view live estimated bullion breakup. Save favourites to your wishlist and WhatsApp or call us to verify showroom availability.</p>
          </div>

          <div className="scroll-rail">
            {(storefront?.featuredProducts || allProducts.slice(0, 8)).map((product) => (
              <div key={product.id} className="product-rail-card">
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <Link to="/collections" className="btn btn-maroon">
              Explore Full Showroom ({allProducts.length} Pieces) <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* â”€â”€ 6. Editorial Lookbook Grid ("Worn in Light") â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="section-pad" style={{ background: 'var(--ivory-warm)' }}>
        <div className="container">
          <div className="section-header">
            <span className="eyebrow centered">Interactive Journal</span>
            <h2>Worn in <em>Light</em></h2>
            <p>Tap any glowing gold pin to inspect purity, HUID hallmark, and instantly ask availability on WhatsApp.</p>
          </div>

          <div className="lookbook-grid">
            {(storefront?.lookbook || []).map((lb) => (
              <div key={lb.id} className="lookbook-card">
                <img src={lb.imageUrl} alt={lb.title} loading="lazy" />

                {lb.tags.map((tag, idx) => {
                  const key = `${lb.id}-${idx}`;
                  const isOpen = openPinKey === key;
                  const target = productBySlug[tag.productSlug];
                  return (
                    <div key={key}>
                      <button
                        type="button"
                        className={`hotspot-pin ${isOpen ? 'active' : ''}`}
                        style={{ left: `${tag.x}%`, top: `${tag.y}%` }}
                        aria-label={`Inspect ${tag.label}`}
                        onClick={() => setOpenPinKey(isOpen ? null : key)}
                      >
                        {isOpen ? <X size={13} /> : <Plus size={13} />}
                      </button>

                      {isOpen && target && (
                        <div className="pin-popover">
                          <img src={target.images[0]} alt={target.name} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 9.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--gold-dark)' }}>
                              {target.defaultPurity} Â· {getAvailabilityLabel(target.stock).label}
                            </div>
                            <Link
                              to={`/product/${target.slug}`}
                              style={{ fontFamily: 'var(--font-display)', fontSize: 17, color: 'var(--maroon)', display: 'block', lineHeight: 1.15 }}
                            >
                              {target.name}
                            </Link>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, gap: 6 }}>
                              <strong className="tabular" style={{ fontSize: 12.5 }}>{formatINR(target.priceBreakdown.total)}</strong>
                              <div style={{ display: 'flex', gap: 4 }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  style={{ padding: '4px 7px', fontSize: 10 }}
                                  onClick={() => saveToWishlist(target)}
                                  aria-label="Save to wishlist"
                                >
                                  <Heart size={11} />
                                </button>
                                <a
                                  href={buildSingleProductWhatsAppUrl(showroomSettings, target, target.priceBreakdown)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-whatsapp btn-sm"
                                  style={{ padding: '4px 8px', fontSize: 10 }}
                                >
                                  Ask
                                </a>
                              </div>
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
      </section>

      {/* â”€â”€ 7. Vertical Video Stories Carousel ("Gold, in Motion") â”€â”€ */}
      <section className="section-pad section-maroon">
        <div className="container">
          <div className="section-header left" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <span className="eyebrow light">Atelier Stories</span>
              <h2 style={{ color: 'var(--ivory)', marginBottom: 4 }}>Gold, in <em>Motion</em></h2>
              <p style={{ color: 'rgba(250,246,240,0.78)' }}>Tap any reel to preview craftsmanship and jump straight to the showroom piece.</p>
            </div>
            <button className="btn btn-outline-light btn-sm" onClick={() => setMutedReels((m) => !m)}>
              {mutedReels ? <VolumeX size={14} /> : <Volume2 size={14} />} {mutedReels ? 'Unmute Stories' : 'Sound On'}
            </button>
          </div>

          <div className="scroll-rail">
            {(storefront?.reels || []).map((reel) => {
              const isPlaying = playingReelId === reel.id;
              return (
                <div key={reel.id} className={`reel-card ${isPlaying ? 'playing' : ''}`}>
                  <div className="reel-progress">
                    <div className="reel-progress-bar" style={{ animationPlayState: isPlaying ? 'running' : 'paused' }} />
                  </div>

                  {reel.videoUrl ? (
                    <video
                      src={reel.videoUrl}
                      poster={reel.posterUrl}
                      className="reel-media"
                      muted={mutedReels}
                      loop
                      playsInline
                      autoPlay={isPlaying}
                    />
                  ) : (
                    <img src={reel.posterUrl} alt={reel.title} className="reel-media" loading="lazy" />
                  )}

                  <div className="reel-controls">
                    <button
                      type="button"
                      className="reel-ctrl-btn"
                      aria-label={isPlaying ? 'Pause story' : 'Play story'}
                      onClick={() => setPlayingReelId(isPlaying ? '' : reel.id)}
                    >
                      {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                    </button>
                    <button
                      type="button"
                      className="reel-ctrl-btn"
                      aria-label={mutedReels ? 'Unmute' : 'Mute'}
                      onClick={() => setMutedReels((m) => !m)}
                    >
                      {mutedReels ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    </button>
                  </div>

                  <div className="reel-overlay">
                    <span style={{ fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--gold-light)' }}>
                      {reel.durationLabel} Â· {reel.viewsLabel} views
                    </span>
                    <h4 style={{ fontFamily: 'var(--font-display)', fontSize: 22, margin: '4px 0', fontWeight: 500 }}>
                      {reel.title}
                    </h4>
                    <p style={{ fontSize: 12, color: 'rgba(250,246,240,0.8)', margin: '0 0 12px', lineHeight: 1.45 }}>
                      {reel.caption}
                    </p>
                    {reel.linkedProductSlug && (
                      <Link
                        to={`/product/${reel.linkedProductSlug}`}
                        className="btn btn-gold btn-sm"
                        style={{ width: '100%' }}
                      >
                        View Piece <ArrowRight size={12} />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* â”€â”€ 8. Bridal Edit & "Three Metals, One Design" Swatch Showcase */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow centered">Signature Atelier Study</span>
            <h2>Three Metals, <em>One Design</em></h2>
            <p>Our iconic Aanya solitaire kada rendered across three precious gold alloysâ€”select a finish to inspect its lustre and ask showroom availability.</p>
          </div>

          {threeMetalProduct && threeMetalBreakdown && (
            <div className="three-metals-card">
              <div className="three-metals-media">
                <img
                  src="/images/three-metals.jpg"
                  alt="Three identical solitaire gold kada bangles in Yellow, Rose, and White gold"
                  style={{ filter: activeMetal.filter, objectPosition: activeMetal.focus }}
                />
              </div>

              <div className="three-metals-body">
                <div>
                  <span className="eyebrow">{activeMetal.label}</span>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 36, color: 'var(--maroon)', margin: '8px 0 8px', fontWeight: 500, lineHeight: 1.06 }}>
                    {threeMetalProduct.name}
                  </h3>
                  <p style={{ fontSize: 13.5, color: 'var(--ink-muted)', lineHeight: 1.65, margin: 0 }}>
                    {activeMetal.note}
                  </p>
                </div>

                <div className="metal-selector-cards">
                  {THREE_METAL_MODES.map((m) => (
                    <button
                      key={m.tone}
                      type="button"
                      className={`metal-card-btn ${activeMetal.tone === m.tone ? 'active' : ''}`}
                      onClick={() => setActiveMetal(m)}
                    >
                      <span className={`tone-dot tone-${m.tone} ${activeMetal.tone === m.tone ? 'active' : ''}`} />
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--maroon)' }}>{m.tone}</span>
                      <span style={{ fontSize: 10, color: 'var(--ink-subtle)' }}>{m.purity} Gold</span>
                    </button>
                  ))}
                </div>

                <div className="price-breakdown-box tabular">
                  <div className="pb-row">
                    <span>{threeMetalBreakdown.purity} Gold ({threeMetalBreakdown.netWeight}g)</span>
                    <span>{formatINR(threeMetalBreakdown.metalValue)}</span>
                  </div>
                  <div className="pb-row">
                    <span>Solitaire Diamond (0.55ct Halo)</span>
                    <span>{formatINR(threeMetalBreakdown.stoneValue)}</span>
                  </div>
                  <div className="pb-row">
                    <span>Making &amp; Finish</span>
                    <span>{formatINR(threeMetalBreakdown.makingCharges)}</span>
                  </div>
                  <div className="pb-row">
                    <span>GST (3%)</span>
                    <span>{formatINR(threeMetalBreakdown.gst)}</span>
                  </div>
                  <div className="pb-row total">
                    <span>Estimated Showroom Value</span>
                    <span>{formatINR(threeMetalBreakdown.total)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <a
                    href={buildSingleProductWhatsAppUrl(showroomSettings, threeMetalProduct, threeMetalBreakdown)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp"
                    style={{ flex: 1 }}
                    onClick={() =>
                      logAvailabilityClick({
                        inquiryType: 'whatsapp_check',
                        productSlug: threeMetalProduct.slug,
                        message: `Three Metals check: ${threeMetalProduct.name} (${activeMetal.tone} ${activeMetal.purity})`,
                      })
                    }
                  >
                    <MessageCircle size={15} /> Ask {activeMetal.tone} Availability
                  </a>
                  <button
                    className="btn btn-outline"
                    onClick={() =>
                      saveToWishlist(threeMetalProduct, {
                        purity: activeMetal.purity,
                        metalTone: activeMetal.tone,
                        size: threeMetalProduct.sizes[0] || '2.4',
                        openDrawer: true,
                      })
                    }
                  >
                    <Heart size={14} /> Wishlist
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 16, fontSize: 11.5, color: 'var(--ink-muted)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Check size={13} style={{ color: 'var(--success)' }} /> HUID {threeMetalProduct.huidCode}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Check size={13} style={{ color: 'var(--success)' }} /> {getAvailabilityLabel(threeMetalProduct.stock).label}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Visit Showroom Teaser */}
          <div
            style={{
              marginTop: 56,
              borderRadius: 8,
              overflow: 'hidden',
              background: 'var(--maroon-deep)',
              color: 'var(--ivory)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              border: '1px solid var(--gold-hairline)',
            }}
          >
            <div style={{ padding: 'clamp(32px, 5vw, 60px)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span className="eyebrow light">Visit Our Flagship Salons</span>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 48px)', margin: '10px 0 14px', fontWeight: 500, lineHeight: 1.06 }}>
                See Every Heirloom <em>in Person</em>
              </h3>
              <p style={{ fontSize: 14, color: 'rgba(250,246,240,0.8)', lineHeight: 1.7, margin: '0 0 16px' }}>
                {showroomSettings.primaryAddress} Â· <strong>{showroomSettings.businessHours}</strong>
              </p>
              <div className="hero-cta-row">
                <a
                  href={buildGeneralWhatsAppUrl(showroomSettings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                >
                  <MessageCircle size={15} /> WhatsApp Us
                </a>
                <a href={telUrl} className="btn btn-gold">
                  <Phone size={14} /> Call Now
                </a>
                <button
                  className="btn btn-outline-light"
                  onClick={() => openAppointment({ inquiryType: 'showroom' })}
                >
                  <Video size={14} /> Book Visit
                </button>
              </div>
            </div>
            <div style={{ minHeight: 300 }}>
              <img
                src="/images/occasion-bridal.jpg"
                alt="Royal Indian Bridal Trousseau"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
