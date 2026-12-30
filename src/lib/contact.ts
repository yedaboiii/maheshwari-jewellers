import type { Product, ShowroomSettings, PriceBreakdown } from '../types';

const DEFAULT_WHATSAPP = '917498570248';
const DEFAULT_PHONE = '+917498570248';

export const DEFAULT_SHOWROOM_SETTINGS: ShowroomSettings = {
  showroomName: 'Maheshwari Jewellers',
  tagline: 'BIS 916 Hallmarked Digital Showroom',
  whatsappNumber: DEFAULT_WHATSAPP,
  phoneNumber: DEFAULT_PHONE,
  email: 'concierge@maheshwarijewels.in',
  primaryAddress: 'Nagpur, Maharashtra',
  address: 'Nagpur, Maharashtra',
  businessHours: 'Mon - Sun: 10:30 AM - 8:30 PM',
  welcomeNote: 'Namaste Maheshwari Jewellers Showroom, I would like to check availability.',
} as ShowroomSettings;

type LooseRecord = Record<string, unknown>;

function asRecord(value: unknown): LooseRecord {
  return value && typeof value === 'object' ? (value as LooseRecord) : {};
}

function cleanDigits(value?: string): string {
  return String(value || '').replace(/[^\d]/g, '');
}

function getPublicBaseUrl(): string {
  const envBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (envBase) return envBase;
  if (typeof window !== 'undefined' && window.location.origin.startsWith('http')) {
    return window.location.origin;
  }
  return 'https://maheshwari-jewellers-vlzc.onrender.com';
}

function toAbsoluteImageUrl(rawUrl?: string): string {
  if (!rawUrl) return '';
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  const base = getPublicBaseUrl();
  const path = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
  return `${base}${path}`;
}

export function getAvailabilityLabel(input: Product | number): { label: string; tone: string } {
  const rec = asRecord(input);
  const stock =
    typeof input === 'number'
      ? input
      : Number(rec.stock ?? rec.stockQty ?? rec.quantity ?? 0);

  if (stock <= 0) return { label: 'Made to Order', tone: 'tone-muted' };
  if (stock <= 2) return { label: `Limited (${stock} left)`, tone: 'tone-warn' };
  return { label: 'In Showroom', tone: 'tone-ok' };
}

function extractProductAndBreakdown(entry: unknown): {
  product: LooseRecord;
  breakdown: LooseRecord;
} {
  const rec = asRecord(entry);
  if (rec.product && typeof rec.product === 'object') {
    return {
      product: asRecord(rec.product),
      breakdown: asRecord(rec.breakdown),
    };
  }
  return {
    product: rec,
    breakdown: asRecord(rec.breakdown),
  };
}

function extractImageUrl(product: LooseRecord): string {
  const raw =
    (typeof product.imageUrl === 'string' && product.imageUrl) ||
    (typeof product.image === 'string' && product.image) ||
    (Array.isArray(product.images) && typeof product.images[0] === 'string' ? product.images[0] : '') ||
    '';
  return toAbsoluteImageUrl(raw);
}

function extractEstimate(product: LooseRecord, breakdown: LooseRecord): string {
  const rawEst =
    (typeof breakdown.totalEstimate === 'number' && breakdown.totalEstimate) ||
    (typeof breakdown.total === 'number' && breakdown.total) ||
    (typeof breakdown.grandTotal === 'number' && breakdown.grandTotal) ||
    (typeof product.priceEstimate === 'number' && product.priceEstimate) ||
    0;
  return rawEst ? `â‚¹${Math.round(rawEst).toLocaleString('en-IN')}` : '';
}

export function buildSingleProductWhatsAppUrl(
  settings: ShowroomSettings,
  productInput: Product | unknown,
  breakdownInput?: PriceBreakdown | unknown
): string {
  const number = cleanDigits(settings?.whatsappNumber) || DEFAULT_WHATSAPP;
  const { product, breakdown: nestedBreakdown } = extractProductAndBreakdown(productInput);
  const breakdown = Object.keys(asRecord(breakdownInput)).length
    ? asRecord(breakdownInput)
    : nestedBreakdown;

  const name = String(product.name ?? product.title ?? 'Jewellery Piece');
  const sku = String(product.sku ?? product.id ?? '');
  const huid = typeof product.huid === 'string' && product.huid ? ` | HUID: ${product.huid}` : '';
  const weight = product.netWeightGrams ?? product.netWeight ?? product.weightGrams ?? product.weight ?? '';
  const est = extractEstimate(product, breakdown);
  const imageUrl = extractImageUrl(product);

  const lines = [
    `Namaste ${settings?.showroomName || 'Showroom'}, I would like to check availability for:`,
    '',
    `*${name}*`,
    `SKU: ${sku}${huid}`,
    ...(weight !== '' ? [`Weight: ${weight}g${est ? ` | Est. Value: ${est}` : ''}`] : est ? [`Est. Value: ${est}`] : []),
  ];

  if (imageUrl) {
    const shareId = encodeURIComponent(String(product.slug || sku)); const shareUrl = ${getPublicBaseUrl()}/share/; lines.push('', shareUrl);
  }

  lines.push('', 'Could you please confirm if this piece is available?');
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWishlistWhatsAppUrl(
  settings: ShowroomSettings,
  items: ReadonlyArray<unknown>
): string {
  const number = cleanDigits(settings?.whatsappNumber) || DEFAULT_WHATSAPP;
  const lines = [
    `Namaste ${settings?.showroomName || 'Showroom'}, I would like to check availability for these shortlisted pieces:`,
    '',
  ];

  items.forEach((entry, i) => {
    const { product, breakdown } = extractProductAndBreakdown(entry);
    const name = String(product.name ?? product.title ?? `Item ${i + 1}`);
    const sku = String(product.sku ?? product.id ?? '');
    const est = extractEstimate(product, breakdown);
    const imageUrl = extractImageUrl(product);

    lines.push(`${i + 1}. *${name}*${sku ? ` (${sku})` : ''}${est ? ` - Est. ${est}` : ''}`);
    if (imageUrl) lines.push(`   ${imageUrl}`);
  });

  lines.push('', 'Please confirm availability.');
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildGeneralWhatsAppUrl(
  settings: ShowroomSettings,
  customText?: string
): string {
  const number = cleanDigits(settings?.whatsappNumber) || DEFAULT_WHATSAPP;
  const text =
    customText ||
    `Namaste ${settings?.showroomName || 'Showroom'}, I would like to inquire about showroom availability.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function buildTelUrl(settings: ShowroomSettings): string {
  const phone = String(settings?.phoneNumber || DEFAULT_PHONE).replace(/[^\d+]/g, '');
  return `tel:${phone}`;
}

export async function logAvailabilityClick(params: {
  inquiryType: 'whatsapp_check' | 'phone_call';
  message: string;
  productId?: string;
  productSlug?: string;
}) {
  try {
    const base = getPublicBaseUrl();
    await fetch(`${base}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: params.inquiryType === 'whatsapp_check' ? 'WhatsApp Visitor' : 'Phone Call Visitor',
        inquiryType: params.inquiryType,
        message: params.message,
        productId: params.productId,
        productSlug: params.productSlug,
      }),
    });
  } catch {
    // Non-blocking telemetry
  }
}
