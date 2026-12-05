export interface CalendarEventInput {
  reference: string;
  title: string;
  dateIso: string;
  startHour?: number;
  durationHours?: number;
  location: string;
  description: string;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function formatIcsLocalDateTime(dateIso: string, hour: number): string {
  const clean = dateIso.replace(/-/g, '');
  const clampedHour = Math.min(23, Math.max(0, Math.floor(hour)));
  return `${clean}T${String(clampedHour).padStart(2, '0')}0000`;
}

export function buildBookingIcs(input: CalendarEventInput): string {
  const startHour = input.startHour ?? 8;
  const endHour = Math.min(23, startHour + Math.max(1, Math.round(input.durationHours ?? 6)));
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Viora Excursions//Demo Booking//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${escapeIcsText(input.reference)}@viora-demo.example`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${formatIcsLocalDateTime(input.dateIso, startHour)}`,
    `DTEND:${formatIcsLocalDateTime(input.dateIso, endHour)}`,
    `SUMMARY:${escapeIcsText(`Viora (DEMO): ${input.title}`)}`,
    `LOCATION:${escapeIcsText(input.location)}`,
    `DESCRIPTION:${escapeIcsText(input.description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.join('\r\n')}\r\n`;
}
