const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateBookingReference(date: Date = new Date(), randomFn = Math.random): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    const index = Math.floor(randomFn() * REF_ALPHABET.length) % REF_ALPHABET.length;
    suffix += REF_ALPHABET[index];
  }
  return `VIO-${year}${month}${day}-${suffix}`;
}
