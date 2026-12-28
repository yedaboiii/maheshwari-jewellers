import { db, hydrateProduct } from './db.js';

export const GST_RATE = 0.03;

const PURITY_DENSITY_MULT = {
  '24K': 1.04,
  '22K': 1.0,
  '18K': 0.87,
  '14K': 0.78,
  '925': 1.0,
};

const TONE_EXTRA_MAKING = {
  Yellow: 0,
  Rose: 350,
  White: 850,
  Oxidized: 0,
};

export function getRatesMap() {
  const rows = db.prepare('SELECT * FROM metal_rates').all();
  const map = {};
  for (const r of rows) {
    map[r.purity] = {
      purity: r.purity,
      label: r.label,
      ratePerGram: Number(r.rate_per_gram),
      change24h: Number(r.change_24h),
      updatedAt: r.updated_at,
    };
  }
  return map;
}

export function getMakingRulesMap() {
  const rows = db.prepare('SELECT * FROM making_rules').all();
  const byId = {};
  const byCraft = {};
  for (const r of rows) {
    const obj = {
      id: r.id,
      name: r.name,
      craftSlug: r.craft_slug,
      ruleType: r.rule_type,
      value: Number(r.value),
      minCharge: Number(r.min_charge),
      updatedAt: r.updated_at,
    };
    byId[obj.id] = obj;
    if (obj.craftSlug) byCraft[obj.craftSlug] = obj;
  }
  return { byId, byCraft };
}

export function computePriceBreakdown({
  product,
  purity,
  metalTone = 'Yellow',
  size,
  ratesMap,
  rulesMaps,
}) {
  const p = product.purityOptions ? product : hydrateProduct(product);
  const selectedPurity = purity && p.purityOptions.includes(purity) ? purity : p.defaultPurity;
  const selectedTone = metalTone || p.metalTones[0] || 'Yellow';
  const selectedSize = size || p.sizes[0] || 'Standard';

  const rates = ratesMap || getRatesMap();
  const { byId, byCraft } = rulesMaps || getMakingRulesMap();

  const rateObj = rates[selectedPurity] || rates['22K'] || { ratePerGram: 8450 };
  const baseMult = PURITY_DENSITY_MULT[p.defaultPurity] || 1;
  const targetMult = PURITY_DENSITY_MULT[selectedPurity] || 1;

  // Size subtly adjusts net weight for rings/bangles/chains
  const sizeIndex = Math.max(0, p.sizes.indexOf(selectedSize));
  const sizeDeltaFactor = p.sizes.length > 1 ? 1 + (sizeIndex - 1) * 0.035 : 1;

  const adjustedNetWeight = Number((p.netWeight * (targetMult / baseMult) * sizeDeltaFactor).toFixed(2));
  const adjustedGrossWeight = Number((adjustedNetWeight + p.stoneWeight).toFixed(2));
  const metalValue = Math.round(adjustedNetWeight * rateObj.ratePerGram);

  // Determine making-charge rule: SKU override > linked rule > craft rule > default 14%
  let rule = { name: 'Standard Craftsmanship', ruleType: 'percent', value: 14, minCharge: 0 };
  if (p.makingOverrideType && p.makingOverrideValue != null) {
    rule = {
      name: 'Custom Atelier Rule',
      ruleType: p.makingOverrideType,
      value: Number(p.makingOverrideValue),
      minCharge: 0,
    };
  } else if (p.makingRuleId && byId[p.makingRuleId]) {
    rule = byId[p.makingRuleId];
  } else if (byCraft[p.craft]) {
    rule = byCraft[p.craft];
  }

  let makingCharges =
    rule.ruleType === 'percent'
      ? Math.round(metalValue * (rule.value / 100))
      : Math.round(adjustedNetWeight * rule.value);

  makingCharges = Math.max(makingCharges, Math.round(rule.minCharge || 0));
  if (selectedPurity !== '925' && TONE_EXTRA_MAKING[selectedTone]) {
    makingCharges += TONE_EXTRA_MAKING[selectedTone];
  }

  const stoneValue = Math.round(p.stoneValue || 0);
  const subTotal = metalValue + stoneValue + makingCharges;
  const gst = Math.round(subTotal * GST_RATE);
  const total = subTotal + gst;

  return {
    purity: selectedPurity,
    metalTone: selectedTone,
    size: selectedSize,
    ratePerGram: rateObj.ratePerGram,
    grossWeight: adjustedGrossWeight,
    netWeight: adjustedNetWeight,
    stoneWeight: p.stoneWeight,
    metalValue,
    stoneValue,
    makingRule: {
      name: rule.name,
      ruleType: rule.ruleType,
      value: rule.value,
    },
    makingCharges,
    subTotal,
    gstRate: GST_RATE,
    gst,
    total,
  };
}
