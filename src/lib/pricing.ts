import type { MakingRule, MetalRate, PriceBreakdown, Product } from '../types';

export const GST_RATE = 0.03;

const PURITY_DENSITY_MULT: Record<string, number> = {
  '24K': 1.04,
  '22K': 1.0,
  '18K': 0.87,
  '14K': 0.78,
  '925': 1.0,
};

const TONE_EXTRA_MAKING: Record<string, number> = {
  Yellow: 0,
  Rose: 350,
  White: 850,
  Oxidized: 0,
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0));
}

/**
 * Mirrors server/pricing.js for instant zero-latency swatch updates.
 * Checkout always recomputes authoritatively on the server.
 */
export function calculateClientBreakdown(
  product: Product,
  purity: string,
  metalTone: string,
  size: string,
  rates: Record<string, MetalRate>,
  makingRules: MakingRule[]
): PriceBreakdown {
  const selectedPurity = product.purityOptions.includes(purity) ? purity : product.defaultPurity;
  const selectedTone = metalTone || product.metalTones[0] || 'Yellow';
  const selectedSize = size || product.sizes[0] || 'Standard';

  const rateObj = rates[selectedPurity] || rates['22K'] || { ratePerGram: 8470 };
  const baseMult = PURITY_DENSITY_MULT[product.defaultPurity] || 1;
  const targetMult = PURITY_DENSITY_MULT[selectedPurity] || 1;

  const sizeIndex = Math.max(0, product.sizes.indexOf(selectedSize));
  const sizeDeltaFactor = product.sizes.length > 1 ? 1 + (sizeIndex - 1) * 0.035 : 1;

  const adjustedNetWeight = Number(
    (product.netWeight * (targetMult / baseMult) * sizeDeltaFactor).toFixed(2)
  );
  const adjustedGrossWeight = Number((adjustedNetWeight + product.stoneWeight).toFixed(2));
  const metalValue = Math.round(adjustedNetWeight * rateObj.ratePerGram);

  let rule = { name: 'Standard Craftsmanship', ruleType: 'percent' as 'percent' | 'per_gram', value: 14, minCharge: 0 };
  if (product.makingOverrideType && product.makingOverrideValue != null) {
    rule = {
      name: 'Custom Atelier Rule',
      ruleType: product.makingOverrideType === 'per_gram' ? 'per_gram' : 'percent',
      value: Number(product.makingOverrideValue),
      minCharge: 0,
    };
  } else {
    const matched =
      makingRules.find((r) => r.id === product.makingRuleId) ||
      makingRules.find((r) => r.craftSlug === product.craft);
    if (matched) rule = matched;
  }

  let makingCharges =
    rule.ruleType === 'percent'
      ? Math.round(metalValue * (rule.value / 100))
      : Math.round(adjustedNetWeight * rule.value);

  makingCharges = Math.max(makingCharges, Math.round(rule.minCharge || 0));
  if (selectedPurity !== '925' && TONE_EXTRA_MAKING[selectedTone]) {
    makingCharges += TONE_EXTRA_MAKING[selectedTone];
  }

  const stoneValue = Math.round(product.stoneValue || 0);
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
    stoneWeight: product.stoneWeight,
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
