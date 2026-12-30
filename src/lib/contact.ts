import type { Product, ShowroomSettings, PriceBreakdown } from '../types';

const DEFAULT_WHATSAPP = '917498570248';
const DEFAULT_PHONE = '+917498570248';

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
  const stock =
    typeof input === 'number'
      ? input
      : Number(
          (input as unknown as Record<string, unknown>).stock ??
            (input as unknown as Record<string, unknown>).stockQty ??
            (input as unknown as Record<string, unknown>).quantity ??
            0
        );

  if (stock <= 0) return { label: 'Made to Order', tone: 'tone-muted' };
  if (stock <= 2) return { label: `Limited (${stock} left)`, tone: 'tone-warn' };
  return { label: 'In Showroom', tone: 'tone-ok' };
}

export function buildSingleProductWhatsAppUrl(
  settings: ShowroomSettings,
  product: Product,
  breakdown?: PriceBreakdown
): string {
  const number = cleanDigits(settings.whatsappNumber) || DEFAULT_WHATSAPP;
  const anyProd = product as unknown as Record<string, unknown>;
  const anyBreakdown = (breakdown || {}) as unknown as Record<string, unknown>;

  const rawImage =
    (typeof anyProd.imageUrl === 'string' && anyProd.imageUrl) ||
    (typeof anyProd.image === 'string' && anyProd.image) ||
    (Array.isArray(anyProd.images) && typeof anyProd.images[0] === 'string' ? anyProd.images[0] : '') ||
    '';
  const imageUrl = toAbsoluteImageUrl(rawImage);

  const rawEst =
    (typeof anyBreakdown.totalEstimate === 'number' && anyBreakdown.totalEstimate) ||
    (typeof anyBreakdown.total === 'number' && anyBreakdown.total) ||
    (typeof anyBreakdown.grandTotal === 'number' && anyBreakdown.grandTotal) ||
    (typeof anyProd.priceEstimate === 'number' && anyProd.priceEstimate) ||
    0;
  const est = rawEst ? `₹${Math.round(rawEst).toLocaleString('en-IN')}` : '';

  const weight =
    anyProd.netWeightGrams ?? anyProd.netWeight ?? anyProd.weightGrams ?? anyProd.weight ?? '';
  const sku = String(anyProd.sku ?? product.id ?? '');
  const huid = typeof anyProd.huid === 'string' && anyProd.huid ? ` | HUID: ${anyProd.huid}` : '';

  const lines = [
    `Namaste ${settings.showroomName || 'Showroom'}, I would like to check availability for:`,
    '',
    `*${product.name}*`,
    `SKU: ${sku}${huid}`,
    ...(weight !== '' ? [`Weight: ${weight}g${est ? ` | Est. Value: ${est}` : ''}`] : est ? [`Est. Value: ${est}`] : []),
  ];

  if (imageUrl) {
    lines.push('', `Image: ${imageUrl}`);
  }

  lines.push('', 'Could you please confirm if this piece is available?');
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWishlistWhatsAppUrl(
  settings: ShowroomSettings,
  items: Array<{ product: Product; breakdown?: PriceBreakdown }>
): string {
  const number = cleanDigits(settings.whatsappNumber) || DEFAULT_WHATSAPP;
  const lines = [
    `Namaste ${settings.showroomName || 'Showroom'}, I would like to check availability for these shortlisted pieces:`,
    '',
  ];

  items.forEach(({ product, breakdown }, i) => {
    const anyProd = product as unknown as Record<string, unknown>;
    const anyBreakdown = (breakdown || {}) as unknown as Record<string, unknown>;
    const rawEst =
      (typeof anyBreakdown.totalEstimate === 'number' && anyBreakdown.totalEstimate) ||
      (typeof anyBreakdown.total === 'number' && anyBreakdown.total) ||
      (typeof anyBreakdown.grandTotal === 'number' && anyBreakdown.grandTotal) ||
      0;
    const est = rawEst ? `₹${Math.round(rawEst).toLocaleString('en-IN')}` : '';
    const rawImage =
      (typeof anyProd.imageUrl === 'string' && anyProd.imageUrl) ||
      (typeof anyProd.image === 'string' && anyProd.image) ||
      (Array.isArray(anyProd.images) && typeof anyProd.images[0] === 'string' ? anyProd.images[0] : '') ||
      '';
    const imageUrl = toAbsoluteImageUrl(rawImage);
    const sku = String(anyProd.sku ?? product.id ?? '');

    lines.push(`${i + 1}. *${product.name}* (${sku})${est ? ` - Est. ${est}` : ''}`);
    if (imageUrl) lines.push(`   ${imageUrl}`);
  });

  lines.push('', 'Please confirm availability.');
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildGeneralWhatsAppUrl(
  settings: ShowroomSettings,
  customText?: string
): string {
  const number = cleanDigits(settings.whatsappNumber) || DEFAULT_WHATSAPP;
  const text =
    customText ||
    `Namaste ${settings.showroomName || 'Showroom'}, I would like to inquire about showroom availability.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function buildTelUrl(settings: ShowroomSettings): string {
  const phone = String(settings.phoneNumber || DEFAULT_PHONE).replace(/[^\d+]/g, '');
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
