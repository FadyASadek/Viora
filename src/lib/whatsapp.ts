import type { Lang } from '@/types/viora';
import { formatDateForLocale, formatEur } from '@/lib/pricing';

export interface BookingMessageParams {
  tripTitle: string;
  tierName?: string;
  optionNames?: string[];
  dateIso: string;
  timeSlotLabel?: string;
  adults: number;
  childAges: number[];
  pickupAreaName: string;
  hotelName: string;
  roomNumber?: string;
  totalEur: number;
  isSamplePrice?: boolean;
  guestName: string;
  guideLanguage: string;
  notes?: string;
  lang?: Lang;
}

export function formatGuestsSummary(adults: number, childAges: number[]): string {
  const adultPart = `${adults} ${adults === 1 ? 'adult' : 'adults'}`;
  if (childAges.length === 0) {
    return adultPart;
  }
  const agesList = childAges.join(', ');
  const childLabel = childAges.length === 1 ? 'child' : 'children';
  const ageWord = childAges.length === 1 ? 'age' : 'ages';
  return `${adultPart}, ${childAges.length} ${childLabel} (${ageWord} ${agesList})`;
}

export function buildBookingMessage(params: BookingMessageParams): string {
  const {
    tripTitle,
    tierName,
    optionNames = [],
    dateIso,
    timeSlotLabel,
    adults,
    childAges,
    pickupAreaName,
    hotelName,
    roomNumber,
    totalEur,
    isSamplePrice = true,
    guestName,
    guideLanguage,
    notes,
    lang = 'en',
  } = params;

  const tripLineParts = [tripTitle];
  if (tierName) {
    tripLineParts.push(`(${tierName})`);
  }
  if (optionNames.length > 0) {
    tripLineParts.push(`+ ${optionNames.join(', ')}`);
  }

  const formattedDate = formatDateForLocale(dateIso, lang);
  const dateLine = timeSlotLabel ? `${formattedDate} · ${timeSlotLabel}` : formattedDate;
  const guestsLine = formatGuestsSummary(adults, childAges);
  const hotelDisplay = hotelName.trim() || '[hotel]';
  const roomSuffix = roomNumber?.trim() ? ` (Room ${roomNumber.trim()})` : '';
  const totalDisplay = `${formatEur(totalEur, lang)}${isSamplePrice ? ' (sample)' : ''}`;
  const nameDisplay = guestName.trim() || '[name]';

  const lines = [
    "Hello Viora, I'd like to book:",
    `Trip: ${tripLineParts.join(' ')}`,
    `Date: ${dateLine}`,
    `Guests: ${guestsLine}`,
    `Pickup: ${pickupAreaName} — Hotel: ${hotelDisplay}${roomSuffix}`,
    `Total: ${totalDisplay}`,
    `Name: ${nameDisplay} · Guide language: ${guideLanguage}`,
  ];

  if (notes?.trim()) {
    lines.push(`Notes: ${notes.trim()}`);
  }

  return lines.join('\n');
}

export function buildQuickTripInquiry(tripTitle: string, dateIso?: string): string {
  const parts = [`Hello Viora, I have a question about: ${tripTitle}`];
  if (dateIso) {
    parts.push(`Preferred date: ${formatDateForLocale(dateIso, 'en')}`);
  }
  return parts.join('\n');
}

export function buildPlanWhatsAppMessage(params: {
  days: { dayNumber: number; dateIso: string; label: string; priceEur?: number }[];
  guestsSummary: string;
  pickupAreaName: string;
  totalEur: number;
  isSamplePrice?: boolean;
  lang?: Lang;
}): string {
  const { days, guestsSummary, pickupAreaName, totalEur, isSamplePrice = true, lang = 'en' } =
    params;

  const lines = [
    "Hello Viora, here is my Hurghada holiday plan:",
    `Guests: ${guestsSummary}`,
    `Pickup area: ${pickupAreaName}`,
    '',
  ];

  for (const day of days) {
    const pricePart =
      day.priceEur !== undefined ? ` — ${formatEur(day.priceEur, lang)}` : '';
    lines.push(
      `Day ${day.dayNumber} (${formatDateForLocale(day.dateIso, lang)}): ${day.label}${pricePart}`,
    );
  }

  lines.push('');
  lines.push(`Estimated total: ${formatEur(totalEur, lang)}${isSamplePrice ? ' (sample)' : ''}`);
  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string, phoneNumber: string): string {
  const encoded = encodeURIComponent(message);
  const trimmed = phoneNumber.trim();
  const hasPlaceholderX = /x/i.test(trimmed);
  const digitsOnly = trimmed.replace(/\D/g, '');

  if (!digitsOnly || hasPlaceholderX) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${digitsOnly}?text=${encoded}`;
}

export function buildMailtoUrl(email: string, subject: string, body: string): string {
  const params = new URLSearchParams({ subject, body });
  return `mailto:${email}?${params.toString().replace(/\+/g, '%20')}`;
}
