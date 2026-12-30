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

export function buildSingleProductWhatsAppUrl(
  settings: ShowroomSettings,
  product: Product,
  breakdown?: PriceBreakdown
): string {
  const number = cleanDigits(settings.whatsappNumber) || DEFAULT_WHATSAPP;
  const imageUrl = toAbsoluteImageUrl(product.imageUrl || product.images?.[0]);
  const est = breakdown?.totalEstimate ? `₹${Math.round(breakdown.totalEstimate).toLocaleString('en-IN')}` : '';

  const lines = [
    `Namaste ${settings.showroomName || 'Showroom'}, I would like to check availability for:`,
    '',
    `*${product.name}*`,
    `SKU: ${product.sku}${product.huid ? ` | HUID: ${product.huid}` : ''}`,
    `Weight: ${product.netWeightGrams}g${est ? ` | Est. Value: ${est}` : ''}`,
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
    const est = breakdown?.totalEstimate ? `₹${Math.round(breakdown.totalEstimate).toLocaleString('en-IN')}` : '';
    const imageUrl = toAbsoluteImageUrl(product.imageUrl || product.images?.[0]);
    lines.push(`${i + 1}. *${product.name}* (${product.sku})${est ? ` - Est. ${est}` : ''}`);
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
  const text = customText || `Namaste ${settings.showroomName || 'Showroom'}, I would like to inquire about showroom availability.`;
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
      }),
    });
  } catch {
    // Non-blocking telemetry
  }
}
