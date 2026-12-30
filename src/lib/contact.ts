import { apiFetch } from './api';
import { formatINR } from './pricing';
import type { PriceBreakdown, Product, ShowroomSettings, WishlistSelection } from '../types';

export const DEFAULT_SHOWROOM_SETTINGS: ShowroomSettings = {
  showroomName: 'KAVERI Fine Jewellery',
  whatsappNumber: '917498570248',
  phoneNumber: '+917498570248',
  email: 'concierge@kaverijewels.in',
  businessHours: 'Mon Ã¢â‚¬â€œ Sun Ã‚Â· 11:00 AM Ã¢â‚¬â€œ 8:00 PM IST',
  primaryAddress: 'Kala Ghoda, Fort, Mumbai 400001 | Johari Bazaar, Jaipur',
  welcomeNote: 'Namaste KAVERI Showroom, I would like to check availability for:',
};

export function cleanDigits(num: string): string {
  return String(num || '').replace(/[^\d]/g, '');
}

export function buildSingleProductWhatsAppUrl(
  settings: ShowroomSettings,
  product: Pick<Product, 'name' | 'sku' | 'slug' | 'huidCode'>,
  breakdown: Pick<PriceBreakdown, 'purity' | 'metalTone' | 'size' | 'netWeight' | 'total'>
): string {
  const number = cleanDigits(settings.whatsappNumber) || '917498570248';
  const msg = [
    settings.welcomeNote || DEFAULT_SHOWROOM_SETTINGS.welcomeNote,
    '',
    `Ã¢â‚¬Â¢ ${product.name}`,
    `  SKU: ${product.sku} | HUID: ${product.huidCode}`,
    `  Selection: ${breakdown.purity} Ã‚Â· ${breakdown.metalTone} Ã‚Â· ${breakdown.size}`,
    `  Net Wt: ${breakdown.netWeight}g | Est. Value: ${formatINR(breakdown.total)}`,
    '',
    'Could you please confirm if this piece is available at the showroom?',
  ].join('\n');

  return `https://wa.me/${number}?text=${encodeURIComponent(msg)}`;
}

export function buildWishlistWhatsAppUrl(
  settings: ShowroomSettings,
  items: WishlistSelection[]
): string {
  const number = cleanDigits(settings.whatsappNumber) || '917498570248';
  const lines = [
    settings.welcomeNote || DEFAULT_SHOWROOM_SETTINGS.welcomeNote,
    '',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.sku})\n   ${item.purity} Ã‚Â· ${item.metalTone} Ã‚Â· ${item.size} Ã‚Â· ${item.breakdown.netWeight}g Ã‚Â· Est. ${formatINR(item.breakdown.total)}`
    ),
    '',
    'Please let me know which of these shortlisted pieces are currently available to view at the showroom.',
  ];
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildGeneralWhatsAppUrl(settings: ShowroomSettings, customText?: string): string {
  const number = cleanDigits(settings.whatsappNumber) || '917498570248';
  const text =
    customText ||
    `Namaste ${settings.showroomName}, I would like to inquire about showroom availability and visit timings.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function buildTelUrl(settings: ShowroomSettings): string {
  const phone = String(settings.phoneNumber || '+917498570248').replace(/[^\d+]/g, '');
  return `tel:${phone}`;
}

export function logAvailabilityClick(params: {
  inquiryType: 'whatsapp_check' | 'phone_call';
  productSlug?: string;
  message: string;
}) {
  // Non-blocking audit log so the Admin Panel sees which pieces customers ask about
  apiFetch('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify({
      name: params.inquiryType === 'whatsapp_check' ? 'WhatsApp Visitor' : 'Phone Call Visitor',
      phone: 'direct-tap',
      inquiryType: params.inquiryType,
      productSlug: params.productSlug || '',
      message: params.message.slice(0, 800),
    }),
  }).catch(() => {});
}

export function getAvailabilityLabel(stock: number): { label: string; tone: 'available' | 'limited' | 'order' } {
  if (stock > 3) return { label: 'In Showroom', tone: 'available' };
  if (stock > 0) return { label: `Limited (${stock} left)`, tone: 'limited' };
  return { label: 'Made to Order', tone: 'order' };
}
