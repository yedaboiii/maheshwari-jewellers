import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { config } from './config.js';
import { db } from './db.js';
import { computePriceBreakdown } from './pricing.js';

const now = () => new Date().toISOString();

export function seedDatabase({ force = false } = {}) {
  const existingProducts = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
  if (existingProducts > 0 && !force) {
    return { skipped: true, count: existingProducts };
  }

  // 1. Seed Users (Admin + Demo Customer)
  const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get(config.adminEmail);
  if (!adminExists) {
    const hash = bcrypt.hashSync(config.adminPassword, 10);
    db.prepare(
      'INSERT INTO users (id, name, email, phone, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run('usr_admin_1', config.adminName, config.adminEmail, '+919820010001', hash, 'admin', now());
  }

  const demoCustId = 'usr_cust_demo';
  const demoExists = db.prepare('SELECT id FROM users WHERE id = ?').get(demoCustId);
  if (!demoExists) {
    const hash = bcrypt.hashSync('MaheshwariGuest#2026', 10);
    db.prepare(
      'INSERT INTO users (id, name, email, phone, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(demoCustId, 'Meera Deshmukh', 'meera@example.com', '+919820055432', hash, 'customer', now());
  }

  // Seed default address for demo customer
  const addrExists = db.prepare('SELECT COUNT(*) AS c FROM addresses WHERE user_id = ?').get(demoCustId).c;
  if (!addrExists) {
    db.prepare(
      `INSERT INTO addresses (id, user_id, label, full_name, phone, line1, line2, city, state, pincode, is_default, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      'addr_demo_1',
      demoCustId,
      'Home',
      'Meera Deshmukh',
      '+919820055432',
      '14B Sea Breeze Residency, Bandra West',
      'Near Pali Hill',
      'Mumbai',
      'Maharashtra',
      '400050',
      1,
      now()
    );
  }

  // 2. Seed Live Metal Rates (INR per gram)
  const rates = [
    ['24K', '24K Pure Gold (999)', 9240, 65],
    ['22K', '22K Standard Gold (916)', 8470, 58],
    ['18K', '18K Fine Gold (750)', 6930, 42],
    ['14K', '14K Everyday Gold (585)', 5390, 31],
    ['925', '925 Sterling Silver', 112, 1.5],
  ];
  const upsertRate = db.prepare(
    `INSERT INTO metal_rates (purity, label, rate_per_gram, change_24h, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(purity) DO UPDATE SET label=excluded.label, rate_per_gram=excluded.rate_per_gram, change_24h=excluded.change_24h, updated_at=excluded.updated_at`
  );
  for (const r of rates) upsertRate.run(...r, now());

  // 3. Seed Making-Charge Rules (% or per-gram)
  const rules = [
    ['rule_temple', 'Nakshi Temple Hand-Carving', 'temple-gold', 'per_gram', 1450, 4500],
    ['rule_kundan', 'Bikaneri Kundan Foil Setting', 'kundan', 'percent', 22, 6500],
    ['rule_polki', 'Jaipur Uncut Polki Atelier', 'polki', 'percent', 24, 9500],
    ['rule_jadau', 'Heritage Jadau Meenakari', 'jadau', 'percent', 26, 12000],
    ['rule_solitaires', 'Micro-PavÃƒÂ© Solitaire Craft', 'solitaires', 'per_gram', 1850, 5000],
    ['rule_silver', 'Oxidized Artisan Silverwork', 'silver-oxidized', 'per_gram', 85, 800],
  ];
  const upsertRule = db.prepare(
    `INSERT INTO making_rules (id, name, craft_slug, rule_type, value, min_charge, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET name=excluded.name, rule_type=excluded.rule_type, value=excluded.value, min_charge=excluded.min_charge, updated_at=excluded.updated_at`
  );
  for (const rule of rules) upsertRule.run(...rule, now());

  // 4. Seed 18 Luxury Fine Jewellery SKUs
  const products = [
    {
      id: 'prd_01',
      sku: 'KVR-BRD-001',
      slug: 'maharani-kundan-bridal-choker',
      name: 'Maharani Kundan Bridal Choker',
      subtitle: '22K Gold Ã¢â‚¬Â¢ Uncut Glass Polki & Ruby Drops',
      description:
        'Hand-set by fourth-generation Jaipur karigars, this royal choker pairs flat-cut Kundan stones with translucent green meenakari reverse work and Burmese ruby drop beads, suspended on a hand-braided silk dori.',
      occasion: 'bridal',
      craft: 'kundan',
      category: 'Choker',
      purityOptions: ['22K', '18K'],
      defaultPurity: '22K',
      metalTones: ['Yellow', 'Rose'],
      sizes: ['14 in', '16 in', 'Adjustable Dori'],
      grossWeight: 68.4,
      netWeight: 54.2,
      stoneWeight: 14.2,
      stoneValue: 48500,
      makingRuleId: 'rule_kundan',
      huidCode: 'KVR8A2',
      stock: 3,
      images: ['/images/hero-velvet.jpg', '/images/occasion-bridal.jpg'],
      featuredRail: 1,
      featuredBridal: 1,
      isThreeMetals: 0,
    },
    {
      id: 'prd_02',
      sku: 'KVR-TMP-002',
      slug: 'padmavathi-lakshmi-temple-haram',
      name: 'Padmavathi Lakshmi Temple Haram',
      subtitle: '22K Antique Nakshi Gold Ã¢â‚¬Â¢ Deep Relief Craft',
      description:
        'Sculpted in classic Thanjavur nakshi relief, the Padmavathi haram portrays Gajalakshmi flanked by temple elephants and Kemp ruby accents. Hand-aged with geru matte finish to evoke a cherished heirloom.',
      occasion: 'temple',
      craft: 'temple-gold',
      category: 'Haram',
      purityOptions: ['22K', '18K'],
      defaultPurity: '22K',
      metalTones: ['Yellow'],
      sizes: ['22 in', '24 in', '26 in'],
      grossWeight: 92.6,
      netWeight: 86.0,
      stoneWeight: 6.6,
      stoneValue: 22400,
      makingRuleId: 'rule_temple',
      huidCode: 'TMP4K9',
      stock: 2,
      images: ['/images/occasion-temple.jpg', '/images/hero-showroom.jpg'],
      featuredRail: 1,
      featuredBridal: 1,
      isThreeMetals: 0,
    },
    {
      id: 'prd_03',
      sku: 'KVR-PLK-003',
      slug: 'rajwada-polki-meenakari-necklace',
      name: 'Rajwada Uncut Polki Necklace',
      subtitle: '22K Gold Ã¢â‚¬Â¢ South Sea Pearls & Meenakari',
      description:
        'An heirloom collar of natural uncut Syndicate Polki diamonds framed in kundan foil, finished with luminous South Sea pearl drops and jewel-green floral enamelling hidden against the collarbone.',
      occasion: 'bridal',
      craft: 'polki',
      category: 'Necklace',
      purityOptions: ['22K', '18K'],
      defaultPurity: '22K',
      metalTones: ['Yellow', 'Rose'],
      sizes: ['15 in', '16 in', '18 in'],
      grossWeight: 74.0,
      netWeight: 56.8,
      stoneWeight: 17.2,
      stoneValue: 185000,
      makingRuleId: 'rule_polki',
      huidCode: 'PLK9D3',
      stock: 2,
      images: ['/images/craft-polki.jpg', '/images/occasion-bridal.jpg'],
      featuredRail: 1,
      featuredBridal: 1,
      isThreeMetals: 0,
    },
    {
      id: 'prd_04',
      sku: 'KVR-JDW-004',
      slug: 'devika-jadau-emerald-rani-haar',
      name: 'Devika Jadau Emerald Rani Haar',
      subtitle: '22K Gold Ã¢â‚¬Â¢ Burmese Rubies, Emeralds & Pearls',
      description:
        'Three graceful tiers of Basra-inspired seed pearls unite cabochon emeralds and pigeon-blood rubies in classic Bikaneri Jadau. Includes matching chand jhumkas and maang tikka styling options.',
      occasion: 'bridal',
      craft: 'jadau',
      category: 'Rani Haar',
      purityOptions: ['22K'],
      defaultPurity: '22K',
      metalTones: ['Yellow'],
      sizes: ['26 in', '28 in', '30 in'],
      grossWeight: 112.5,
      netWeight: 78.4,
      stoneWeight: 34.1,
      stoneValue: 142000,
      makingRuleId: 'rule_jadau',
      huidCode: 'JDW7M1',
      stock: 1,
      images: ['/images/craft-jadau.jpg', '/images/occasion-festive.jpg'],
      featuredRail: 1,
      featuredBridal: 1,
      isThreeMetals: 0,
    },
    {
      id: 'prd_05',
      sku: 'KVR-SOL-005',
      slug: 'noor-pear-solitaire-ring',
      name: 'Noor Pear Solitaire Ring',
      subtitle: '18K Gold Ã¢â‚¬Â¢ 1.80ct IGI Certified VVS1 D-Color',
      description:
        'A sculptural pear-cut natural solitaire suspended in a whisper-thin cathedral gallery with micro-pavÃƒÂ© shoulders. Individually laser-inscribed and certified for eternal fire.',
      occasion: 'solitaires',
      craft: 'solitaires',
      category: 'Ring',
      purityOptions: ['18K', '14K', '22K'],
      defaultPurity: '18K',
      metalTones: ['White', 'Yellow', 'Rose'],
      sizes: ['IND 8', 'IND 10', 'IND 12', 'IND 14', 'IND 16'],
      grossWeight: 6.4,
      netWeight: 5.8,
      stoneWeight: 0.6,
      stoneValue: 268000,
      makingRuleId: 'rule_solitaires',
      huidCode: 'SOL2P8',
      stock: 6,
      images: ['/images/occasion-solitaires.jpg', '/images/three-metals.jpg'],
      featuredRail: 1,
      featuredBridal: 0,
      isThreeMetals: 1,
    },
    {
      id: 'prd_06',
      sku: 'KVR-TRI-006',
      slug: 'aanya-heritage-solitaire-kada',
      name: 'Aanya Solitaire Heritage Kada',
      subtitle: 'Three Metals, One Design Ã¢â‚¬Â¢ Engraved Hinged Bangle',
      description:
        'Our signature architectural bangle featuring hand-engraved lotus scrollwork and a bezel-haloed 0.55ct solitaire. Engineered with a concealed box clasp and available in Yellow, Rose, and White gold.',
      occasion: 'daily',
      craft: 'solitaires',
      category: 'Bangle',
      purityOptions: ['22K', '18K', '14K'],
      defaultPurity: '18K',
      metalTones: ['Yellow', 'Rose', 'White'],
      sizes: ['2.4', '2.6', '2.8'],
      grossWeight: 26.8,
      netWeight: 25.4,
      stoneWeight: 1.4,
      stoneValue: 74000,
      makingRuleId: 'rule_solitaires',
      huidCode: 'TRI6H4',
      stock: 9,
      images: ['/images/three-metals.jpg', '/images/occasion-daily.jpg'],
      featuredRail: 1,
      featuredBridal: 0,
      isThreeMetals: 1,
    },
    {
      id: 'prd_07',
      sku: 'KVR-KND-007',
      slug: 'shahi-kundan-jhumka-tikka-set',
      name: 'Shahi Kundan Jhumka & Tikka',
      subtitle: '22K Gold Ã¢â‚¬Â¢ Hand-Strung Pearl Ghungroo Drops',
      description:
        'Articulated lotus-top jhumkas paired with a matching crescent maang tikka, crowned with Kundan petals and luminous freshwater pearl clusters that sway softly with every turn.',
      occasion: 'festive',
      craft: 'kundan',
      category: 'Earrings',
      purityOptions: ['22K', '18K'],
      defaultPurity: '22K',
      metalTones: ['Yellow', 'Rose'],
      sizes: ['Standard'],
      grossWeight: 38.2,
      netWeight: 30.6,
      stoneWeight: 7.6,
      stoneValue: 26500,
      makingRuleId: 'rule_kundan',
      huidCode: 'KND5J7',
      stock: 4,
      images: ['/images/craft-kundan.jpg', '/images/occasion-bridal.jpg'],
      featuredRail: 1,
      featuredBridal: 1,
      isThreeMetals: 0,
    },
    {
      id: 'prd_08',
      sku: 'KVR-DLY-008',
      slug: 'tara-solitaire-mangalsutra',
      name: 'Tara Everyday Mangalsutra',
      subtitle: '18K Gold Ã¢â‚¬Â¢ Minimal Black Bead & 0.35ct Solitaire',
      description:
        'A contemporary reimagining of the sacred mangalsutra: airy cable links accented by faceted onyx beads and a low-profile solitaire pendant designed for effortless weekday elegance.',
      occasion: 'daily',
      craft: 'solitaires',
      category: 'Mangalsutra',
      purityOptions: ['18K', '22K', '14K'],
      defaultPurity: '18K',
      metalTones: ['Yellow', 'Rose', 'White'],
      sizes: ['16 in', '18 in', '20 in'],
      grossWeight: 8.9,
      netWeight: 8.2,
      stoneWeight: 0.7,
      stoneValue: 42000,
      makingRuleId: 'rule_solitaires',
      huidCode: 'DLY9M2',
      stock: 11,
      images: ['/images/occasion-daily.jpg'],
      featuredRail: 1,
      featuredBridal: 0,
      isThreeMetals: 1,
    },
    {
      id: 'prd_09',
      sku: 'KVR-SLV-009',
      slug: 'kalbelia-oxidized-hasli-set',
      name: 'Kalbelia Oxidized Hasli & Ghungroo',
      subtitle: '925 Sterling Silver Ã¢â‚¬Â¢ Hand-Hammered Artisan Tribal',
      description:
        'Inspired by desert courtyard heirlooms, this rigid crescent hasli necklace and companion ghungroo jhumkas are forged in pure 925 silver and darkened to a velvety museum patina.',
      occasion: 'festive',
      craft: 'silver-oxidized',
      category: 'Necklace',
      purityOptions: ['925'],
      defaultPurity: '925',
      metalTones: ['Oxidized'],
      sizes: ['Standard'],
      grossWeight: 118.0,
      netWeight: 118.0,
      stoneWeight: 0,
      stoneValue: 0,
      makingRuleId: 'rule_silver',
      huidCode: 'SLV3B5',
      stock: 12,
      images: ['/images/craft-silver.jpg'],
      featuredRail: 1,
      featuredBridal: 0,
      isThreeMetals: 0,
    },
    {
      id: 'prd_10',
      sku: 'KVR-GFT-010',
      slug: 'shubh-lakshmi-keepsake-set',
      name: 'Shubh Lakshmi Keepsake Box',
      subtitle: '22K Gold Coin Pendant & 18K Diamond Studs',
      description:
        'Presented in a burgundy velvet brass-clasped heirloom box with dried jasmine, pairing an auspicious 22K Lakshmi coin pendant with brilliant-cut diamond stud earringsÃ¢â‚¬â€ideal for weddings & milestones.',
      occasion: 'gifting',
      craft: 'temple-gold',
      category: 'Gift Set',
      purityOptions: ['22K', '24K', '18K'],
      defaultPurity: '22K',
      metalTones: ['Yellow'],
      sizes: ['18 in Chain'],
      grossWeight: 12.6,
      netWeight: 12.1,
      stoneWeight: 0.5,
      stoneValue: 28000,
      makingRuleId: 'rule_temple',
      huidCode: 'GFT1L6',
      stock: 14,
      images: ['/images/occasion-gifting.jpg'],
      featuredRail: 1,
      featuredBridal: 0,
      isThreeMetals: 0,
    },
    {
      id: 'prd_11',
      sku: 'KVR-FST-011',
      slug: 'mayuri-emerald-polki-chandbalis',
      name: 'Mayuri Emerald Polki Chandbalis',
      subtitle: '22K Gold Ã¢â‚¬Â¢ Zambian Emerald Beads & Uncut Polki',
      description:
        'Crescent festive chandbalis illuminating the jawline with hand-cut Polki diamonds and luminous pear-drop Zambian emerald fringes.',
      occasion: 'festive',
      craft: 'polki',
      category: 'Earrings',
      purityOptions: ['22K', '18K'],
      defaultPurity: '22K',
      metalTones: ['Yellow'],
      sizes: ['Standard'],
      grossWeight: 32.4,
      netWeight: 23.8,
      stoneWeight: 8.6,
      stoneValue: 56000,
      makingRuleId: 'rule_polki',
      huidCode: 'PLK4C2',
      stock: 5,
      images: ['/images/occasion-festive.jpg', '/images/craft-polki.jpg'],
      featuredRail: 0,
      featuredBridal: 1,
      isThreeMetals: 0,
    },
    {
      id: 'prd_12',
      sku: 'KVR-TMP-012',
      slug: 'kanchi-nakshi-temple-jhumkas',
      name: 'Kanchi Nakshi Temple Jhumkas',
      subtitle: '22K Antique Gold Ã¢â‚¬Â¢ Hand-Beaded Bell Drops',
      description:
        'Iconic bell-shaped South Indian jhumkas echoing Chola temple domes, sculpted with miniature lotus friezes and articulated golden pearl granules.',
      occasion: 'temple',
      craft: 'temple-gold',
      category: 'Earrings',
      purityOptions: ['22K', '18K'],
      defaultPurity: '22K',
      metalTones: ['Yellow'],
      sizes: ['Standard'],
      grossWeight: 24.8,
      netWeight: 23.6,
      stoneWeight: 1.2,
      stoneValue: 4800,
      makingRuleId: 'rule_temple',
      huidCode: 'TMP8E1',
      stock: 7,
      images: ['/images/occasion-temple.jpg'],
      featuredRail: 0,
      featuredBridal: 0,
      isThreeMetals: 0,
    },
    {
      id: 'prd_13',
      sku: 'KVR-BRD-013',
      slug: 'zoya-bridal-maang-tikka',
      name: 'Zoya Pearl-Chain Maang Tikka',
      subtitle: '22K Gold Ã¢â‚¬Â¢ Hand-Knotted Pearl String & Kundan',
      description:
        'Feather-light bridal maang tikka centered with a radiant uncut teardrop diamond motif and delicate pearl tassel fringe.',
      occasion: 'bridal',
      craft: 'kundan',
      category: 'Maang Tikka',
      purityOptions: ['22K', '18K'],
      defaultPurity: '22K',
      metalTones: ['Yellow', 'Rose'],
      sizes: ['Standard'],
      grossWeight: 16.5,
      netWeight: 13.2,
      stoneWeight: 3.3,
      stoneValue: 19500,
      makingRuleId: 'rule_kundan',
      huidCode: 'BRD2T4',
      stock: 6,
      images: ['/images/occasion-bridal.jpg', '/images/craft-kundan.jpg'],
      featuredRail: 0,
      featuredBridal: 1,
      isThreeMetals: 0,
    },
    {
      id: 'prd_14',
      sku: 'KVR-DLY-014',
      slug: 'maheshwari-stackable-gold-bangles',
      name: 'Maheshwari Engraved Stacking Bangles (Set of 4)',
      subtitle: '22K Gold Ã¢â‚¬Â¢ Micro-Etched Daily Comfort Profile',
      description:
        'Four slender solid-gold bangles delicately etched with antique vine grain for quiet everyday chime and seamless layering alongside a wristwatch.',
      occasion: 'daily',
      craft: 'temple-gold',
      category: 'Bangle',
      purityOptions: ['22K', '18K', '14K'],
      defaultPurity: '22K',
      metalTones: ['Yellow', 'Rose'],
      sizes: ['2.4', '2.6', '2.8'],
      grossWeight: 34.0,
      netWeight: 34.0,
      stoneWeight: 0,
      stoneValue: 0,
      makingRuleId: 'rule_temple',
      huidCode: 'DLY5B9',
      stock: 8,
      images: ['/images/occasion-daily.jpg', '/images/three-metals.jpg'],
      featuredRail: 0,
      featuredBridal: 0,
      isThreeMetals: 0,
    },
    {
      id: 'prd_15',
      sku: 'KVR-SOL-015',
      slug: 'sitara-pear-solitaire-pendant',
      name: 'Sitara Pear Solitaire Pendant',
      subtitle: '18K Gold Ã¢â‚¬Â¢ 1.25ct VVS2 Pear Drop & Box Chain',
      description:
        'A floating pear-shaped solitaire cradled inside a delicate platinum-tipped four-prong basket on an adjustable diamond-cut cable chain.',
      occasion: 'solitaires',
      craft: 'solitaires',
      category: 'Pendant',
      purityOptions: ['18K', '14K'],
      defaultPurity: '18K',
      metalTones: ['Yellow', 'White', 'Rose'],
      sizes: ['16 in', '18 in'],
      grossWeight: 5.2,
      netWeight: 4.8,
      stoneWeight: 0.4,
      stoneValue: 164000,
      makingRuleId: 'rule_solitaires',
      huidCode: 'SOL7N3',
      stock: 5,
      images: ['/images/occasion-solitaires.jpg'],
      featuredRail: 0,
      featuredBridal: 0,
      isThreeMetals: 1,
    },
    {
      id: 'prd_16',
      sku: 'KVR-GFT-016',
      slug: 'mangal-24k-lakshmi-gold-coin',
      name: 'Mangal 24K Lakshmi Gold Coin (10g)',
      subtitle: '24K 999.9 Pure Gold Ã¢â‚¬Â¢ Tamper-Proof Certicard',
      description:
        'Investment-grade 999.9 fine gold sovereign embossed with Goddess Lakshmi and the Maheshwari lotus crest, sealed inside an assayed gift envelope.',
      occasion: 'gifting',
      craft: 'temple-gold',
      category: 'Gold Coin',
      purityOptions: ['24K'],
      defaultPurity: '24K',
      metalTones: ['Yellow'],
      sizes: ['10g'],
      grossWeight: 10.0,
      netWeight: 10.0,
      stoneWeight: 0,
      stoneValue: 0,
      makingOverrideType: 'percent',
      makingOverrideValue: 3.5,
      huidCode: 'AUR999',
      stock: 30,
      images: ['/images/occasion-gifting.jpg'],
      featuredRail: 0,
      featuredBridal: 0,
      isThreeMetals: 0,
    },
    {
      id: 'prd_17',
      sku: 'KVR-SLV-017',
      slug: 'marwar-oxidized-silver-cuffs',
      name: 'Marwar Tribal Silver Cuff Pair',
      subtitle: '925 Sterling Silver Ã¢â‚¬Â¢ Geometric RepoussÃƒÂ© Work',
      description:
        'Substantial open-backed artisan silver cuffs richly embossed with Marwar diamond granulation and deep oxidized shadows.',
      occasion: 'gifting',
      craft: 'silver-oxidized',
      category: 'Bangle',
      purityOptions: ['925'],
      defaultPurity: '925',
      metalTones: ['Oxidized'],
      sizes: ['Adjustable'],
      grossWeight: 84.0,
      netWeight: 84.0,
      stoneWeight: 0,
      stoneValue: 0,
      makingRuleId: 'rule_silver',
      huidCode: 'SLV9C4',
      stock: 10,
      images: ['/images/craft-silver.jpg'],
      featuredRail: 0,
      featuredBridal: 0,
      isThreeMetals: 0,
    },
    {
      id: 'prd_18',
      sku: 'KVR-JDW-018',
      slug: 'ambika-jadau-emerald-choker',
      name: 'Ambika Jadau Emerald Statement Collar',
      subtitle: '22K Gold Ã¢â‚¬Â¢ Zambian Emerald Cabochons & Polki',
      description:
        'Crafted over 140 workshop hours, this collar alternates radiant flat-cut diamonds with velvety emerald cabochons and pear-shaped gemstone drops.',
      occasion: 'festive',
      craft: 'jadau',
      category: 'Necklace',
      purityOptions: ['22K', '18K'],
      defaultPurity: '22K',
      metalTones: ['Yellow'],
      sizes: ['15 in', '17 in', 'Adjustable Dori'],
      grossWeight: 82.0,
      netWeight: 59.5,
      stoneWeight: 22.5,
      stoneValue: 168000,
      makingRuleId: 'rule_jadau',
      huidCode: 'JDW3E9',
      stock: 2,
      images: ['/images/occasion-festive.jpg', '/images/craft-jadau.jpg'],
      featuredRail: 0,
      featuredBridal: 1,
      isThreeMetals: 0,
    },
  ];

  const upsertProd = db.prepare(`
    INSERT INTO products (
      id, sku, slug, name, subtitle, description, occasion, craft, category,
      purity_options, default_purity, metal_tones, sizes,
      gross_weight, net_weight, stone_weight, stone_value,
      making_rule_id, making_override_type, making_override_value,
      huid_code, stock, images, featured_rail, featured_bridal, is_three_metals, is_active,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name=excluded.name, subtitle=excluded.subtitle, description=excluded.description,
      images=excluded.images, stock=excluded.stock, updated_at=excluded.updated_at
  `);

  for (const p of products) {
    upsertProd.run(
      p.id,
      p.sku,
      p.slug,
      p.name,
      p.subtitle,
      p.description,
      p.occasion,
      p.craft,
      p.category,
      JSON.stringify(p.purityOptions),
      p.defaultPurity,
      JSON.stringify(p.metalTones),
      JSON.stringify(p.sizes),
      p.grossWeight,
      p.netWeight,
      p.stoneWeight,
      p.stoneValue,
      p.makingRuleId || null,
      p.makingOverrideType || null,
      p.makingOverrideValue != null ? p.makingOverrideValue : null,
      p.huidCode,
      p.stock,
      JSON.stringify(p.images),
      p.featuredRail,
      p.featuredBridal,
      p.isThreeMetals,
      now(),
      now()
    );
  }

  // 5. Seed Promo Banners & Heroes
  const banners = [
    [
      'bnr_velvet',
      'hero_reveal',
      'EST. 1954 Ã¢â‚¬Â¢ JAIPUR & MUMBAI',
      'Gold, Woven in Heritage',
      'Every heirloom begins in fire, silk velvet, and the steady hands of master karigars.',
      'Enter the Atelier',
      '#showroom-hero',
      '/images/hero-velvet.jpg',
      1,
    ],
    [
      'bnr_showroom',
      'hero_showroom',
      'FLAGSHIP SALON EDITION',
      'Crafted for Generations',
      'BIS Hallmarked 22K Temple Gold, uncut Syndicate Polki, and heritage bridal suites with live transparent bullion pricing.',
      'Explore Collection',
      '/collections',
      '/images/hero-showroom.jpg',
      2,
    ],
    [
      'bnr_bridal',
      'bridal_edit',
      'THE ROYAL TROUSSEAU',
      'Heirlooms for the Seven Vows',
      'Private bridal styling across Mumbai, Jaipur & live insured video appointments worldwide.',
      'Book Bridal Salon',
      '/bridal',
      '/images/occasion-bridal.jpg',
      3,
    ],
  ];
  const upsertBanner = db.prepare(`
    INSERT INTO banners (id, slot, eyebrow, title, subtitle, cta_label, cta_link, image_url, sort_order, is_active, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    ON CONFLICT(id) DO UPDATE SET title=excluded.title, subtitle=excluded.subtitle, image_url=excluded.image_url, updated_at=excluded.updated_at
  `);
  for (const b of banners) upsertBanner.run(...b, now());

  // 6. Seed Shoppable Lookbook ("Worn in Light")
  const lookbook = [
    [
      'lb_01',
      'The Crimson Muhurtham',
      'Layered Kundan choker over heirloom rani haar',
      'bridal',
      '/images/occasion-bridal.jpg',
      JSON.stringify([
        { x: 52, y: 55, productSlug: 'maharani-kundan-bridal-choker', label: 'Kundan Choker' },
        { x: 50, y: 74, productSlug: 'devika-jadau-emerald-rani-haar', label: 'Rani Haar' },
        { x: 61, y: 15, productSlug: 'zoya-bridal-maang-tikka', label: 'Maang Tikka' },
        { x: 35, y: 43, productSlug: 'shahi-kundan-jhumka-tikka-set', label: 'Kundan Jhumkas' },
      ]),
      1,
    ],
    [
      'lb_02',
      'Candlelit Sangeet',
      'Ivory organza illuminated by Zambian emeralds',
      'festive',
      '/images/occasion-festive.jpg',
      JSON.stringify([
        { x: 48, y: 57, productSlug: 'ambika-jadau-emerald-choker', label: 'Emerald Collar' },
        { x: 35, y: 42, productSlug: 'mayuri-emerald-polki-chandbalis', label: 'Polki Chandbalis' },
      ]),
      2,
    ],
    [
      'lb_03',
      'Sanctum & Brass',
      'Hand-carved Nakshi Lakshmi haram in antique matte gold',
      'temple',
      '/images/occasion-temple.jpg',
      JSON.stringify([
        { x: 50, y: 66, productSlug: 'padmavathi-lakshmi-temple-haram', label: 'Lakshmi Haram' },
        { x: 75, y: 80, productSlug: 'kanchi-nakshi-temple-jhumkas', label: 'Temple Jhumkas' },
      ]),
      3,
    ],
    [
      'lb_04',
      'Morning Travertine',
      'Quiet everyday luxury in 18K yellow gold',
      'daily',
      '/images/occasion-daily.jpg',
      JSON.stringify([
        { x: 54, y: 72, productSlug: 'tara-solitaire-mangalsutra', label: 'Mangalsutra' },
        { x: 66, y: 34, productSlug: 'maheshwari-stackable-gold-bangles', label: 'Stacking Bangles' },
      ]),
      4,
    ],
  ];
  const upsertLook = db.prepare(`
    INSERT INTO lookbook_items (id, title, subtitle, occasion, image_url, tags_json, sort_order, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(id) DO UPDATE SET title=excluded.title, tags_json=excluded.tags_json
  `);
  for (const l of lookbook) upsertLook.run(...l);

  // 7. Seed Vertical Video Stories Carousel ("Gold, in Motion")
  const reels = [
    [
      'rel_01',
      'Inside the Polki Bench',
      'Setting 142 uncut diamonds by hand in Jaipur.',
      '/images/craft-polki.jpg',
      '',
      'rajwada-polki-meenakari-necklace',
      '0:24',
      '48.2K',
      1,
    ],
    [
      'rel_02',
      'The BrideÃ¢â‚¬â„¢s Layering Edit',
      'Styling choker, rani haar & maang tikka in 3 steps.',
      '/images/occasion-bridal.jpg',
      '',
      'maharani-kundan-bridal-choker',
      '0:19',
      '91.6K',
      2,
    ],
    [
      'rel_03',
      'Temple Gold & Light',
      'Close-up of Thanjavur Nakshi Lakshmi deep relief.',
      '/images/occasion-temple.jpg',
      '',
      'padmavathi-lakshmi-temple-haram',
      '0:31',
      '34.9K',
      3,
    ],
    [
      'rel_04',
      'Three Metals, One Kada',
      'Yellow, Rose & White gold side-by-side in daylight.',
      '/images/three-metals.jpg',
      '',
      'aanya-heritage-solitaire-kada',
      '0:15',
      '62.1K',
      4,
    ],
    [
      'rel_05',
      'Meenakari in Motion',
      'Hidden emerald enamelling on our Jadau bridal rani haar.',
      '/images/craft-jadau.jpg',
      '',
      'devika-jadau-emerald-rani-haar',
      '0:22',
      '41.0K',
      5,
    ],
  ];
  const upsertReel = db.prepare(`
    INSERT INTO reels (id, title, caption, poster_url, video_url, linked_product_slug, duration_label, views_label, sort_order, is_active, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    ON CONFLICT(id) DO UPDATE SET title=excluded.title, poster_url=excluded.poster_url, updated_at=excluded.updated_at
  `);
  for (const r of reels) upsertReel.run(...r, now());

  // 8. Seed Sample Order & Tracking Timeline
  const existingOrders = db.prepare('SELECT COUNT(*) AS c FROM orders').get().c;
  if (!existingOrders) {
    const sampleProd = db.prepare('SELECT * FROM products WHERE slug = ?').get('tara-solitaire-mangalsutra');
    const br = computePriceBreakdown({ product: sampleProd, purity: '18K', metalTone: 'Yellow', size: '18 in' });
    const createdAt = new Date(Date.now() - 86400000 * 3).toISOString();
    const orderId = 'ord_demo_1';
    db.prepare(`
      INSERT INTO orders (
        id, order_number, user_id, customer_name, customer_email, customer_phone,
        status, payment_method, payment_status, fulfillment_type, store_location,
        items_json, address_json, metal_total, stone_total, making_total,
        subtotal, gst_total, grand_total, razorpay_order_id, razorpay_payment_id,
        razorpay_signature, receipt_note, tracking_events_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderId,
      'KVR-2026-1042',
      demoCustId,
      'Meera Deshmukh',
      'meera@example.com',
      '+919820055432',
      'hallmarking',
      'razorpay_upi',
      'paid',
      'delivery',
      '',
      JSON.stringify([
        {
          productId: sampleProd.id,
          slug: sampleProd.slug,
          sku: sampleProd.sku,
          name: sampleProd.name,
          image: '/images/occasion-daily.jpg',
          quantity: 1,
          purity: br.purity,
          metalTone: br.metalTone,
          size: br.size,
          huidCode: sampleProd.huid_code,
          breakdown: br,
        },
      ]),
      JSON.stringify({
        fullName: 'Meera Deshmukh',
        phone: '+919820055432',
        line1: '14B Sea Breeze Residency, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
      }),
      br.metalValue,
      br.stoneValue,
      br.makingCharges,
      br.subTotal,
      br.gst,
      br.total,
      'order_sandbox_1042',
      'pay_sandbox_1042',
      'verified_demo',
      'Gift wrap in burgundy keepsake box with handwritten note.',
      JSON.stringify([
        { status: 'confirmed', label: 'Order Confirmed & Gold Rate Locked', timestamp: createdAt },
        { status: 'hallmarking', label: 'Final BIS HUID Hallmarking & Assay Check', timestamp: new Date(Date.now() - 86400000).toISOString() },
      ]),
      createdAt,
      now()
    );

    db.prepare(`
      INSERT INTO webhook_events (id, provider, event_type, order_id, signature_valid, payload_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      'wh_demo_1',
      'razorpay',
      'payment.captured',
      orderId,
      1,
      JSON.stringify({ order_number: 'KVR-2026-1042', amount_inr: br.total, method: 'upi' }),
      createdAt
    );
  }

  // 9. Seed Sample Inquiry & Gold Scheme
  const inqCount = db.prepare('SELECT COUNT(*) AS c FROM inquiries').get().c;
  if (!inqCount) {
    db.prepare(`
      INSERT INTO inquiries (id, user_id, name, email, phone, inquiry_type, preferred_date, preferred_slot, product_slug, message, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'inq_demo_1',
      demoCustId,
      'Meera Deshmukh',
      'meera@example.com',
      '+919820055432',
      'video_call',
      '2027-01-05',
      '11:30 AM IST',
      'maharani-kundan-bridal-choker',
      'Would love to see the Maharani choker paired with the Shahi jhumkas in natural daylight.',
      'scheduled',
      now()
    );
  }

  const schCount = db.prepare('SELECT COUNT(*) AS c FROM gold_schemes').get().c;
  if (!schCount) {
    const monthly = 15000;
    const paid = 4;
    db.prepare(`
      INSERT INTO gold_schemes (id, user_id, plan_name, monthly_amount, months_total, months_paid, total_deposited, bonus_amount, maturity_date, status, installments_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'sch_demo_1',
      demoCustId,
      'Suvarna Sankalp 11+1',
      monthly,
      11,
      paid,
      monthly * paid,
      monthly,
      '2027-08-15',
      'active',
      JSON.stringify([
        { month: 1, amount: monthly, paidAt: '2026-09-15', status: 'paid' },
        { month: 2, amount: monthly, paidAt: '2026-10-15', status: 'paid' },
        { month: 3, amount: monthly, paidAt: '2026-11-15', status: 'paid' },
        { month: 4, amount: monthly, paidAt: '2026-12-15', status: 'paid' },
      ]),
      '2026-09-15T10:00:00.000Z'
    );
  }

  const settingsRow = db.prepare('SELECT id FROM showroom_settings WHERE id = 1').get();
  if (!settingsRow) {
    db.prepare(`
      INSERT INTO showroom_settings (
        id, showroom_name, whatsapp_number, phone_number, email, business_hours, primary_address, welcome_note, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'MAHESHWARI Fine Jewellery',
      '917498570248',
      '+917498570248',
      'concierge@maheshwarijewels.in',
      'Mon Ã¢â‚¬â€œ Sun Ã‚Â· 11:00 AM Ã¢â‚¬â€œ 8:00 PM IST',
      'Kala Ghoda, Fort, Mumbai 400001 | Johari Bazaar, Jaipur',
      'Namaste MAHESHWARI Showroom, I would like to check availability for:',
      now()
    );
  }

  return { skipped: false, count: products.length };
}

// Allow direct CLI run: npm run seed
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const res = seedDatabase({ force: process.argv.includes('--force') });
  console.log('Seed complete:', res);
  console.log('Admin login:', config.adminEmail, '(password from ADMIN_PASSWORD in .env)');
  console.log('Demo customer phone OTP:', '+919820055432 (OTP shown in dev response)');
  console.log('Generated run id:', crypto.randomUUID().slice(0, 8));
}
