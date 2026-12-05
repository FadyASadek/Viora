import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const publicDir = path.resolve('public');
await fs.mkdir(publicDir, { recursive: true });

const markSvg = await fs.readFile(path.resolve('brand/viora-mark.svg'), 'utf8');
await fs.writeFile(path.join(publicDir, 'favicon.svg'), markSvg, 'utf8');

async function renderMarkPng(size, background = { r: 243, g: 248, b: 252, alpha: 1 }) {
  const padding = Math.round(size * 0.16);
  const innerSize = size - padding * 2;
  const renderedMark = await sharp(Buffer.from(markSvg))
    .resize(innerSize, innerSize)
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background,
    },
  })
    .composite([{ input: renderedMark, left: padding, top: padding }])
    .png()
    .toBuffer();
}

function createIcoBuffer(pngBuffers) {
  const count = pngBuffers.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  let offset = headerSize + count * dirEntrySize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const entries = [];
  for (const { size, buffer } of pngBuffers) {
    const entry = Buffer.alloc(dirEntrySize);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += buffer.length;
  }

  return Buffer.concat([header, ...entries, ...pngBuffers.map((p) => p.buffer)]);
}

const icoSizes = [16, 32, 48];
const icoPngs = await Promise.all(
  icoSizes.map(async (size) => ({
    size,
    buffer: await renderMarkPng(size, { r: 243, g: 248, b: 252, alpha: 0 }),
  })),
);
await fs.writeFile(path.join(publicDir, 'favicon.ico'), createIcoBuffer(icoPngs));

await fs.writeFile(path.join(publicDir, 'apple-touch-icon.png'), await renderMarkPng(180));
await fs.writeFile(path.join(publicDir, 'icon-192.png'), await renderMarkPng(192));
await fs.writeFile(path.join(publicDir, 'icon-512.png'), await renderMarkPng(512));

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0B2545"/>
  <rect x="0" y="598" width="1200" height="32" fill="#1565C0"/>
  <rect x="0" y="590" width="1200" height="8" fill="#8FDDF0"/>
  <circle cx="1050" cy="110" r="180" fill="#1565C0" fill-opacity="0.22"/>
  <circle cx="1110" cy="520" r="140" fill="#8FDDF0" fill-opacity="0.1"/>
  <g transform="translate(88, 120) scale(1.65)">
    <defs>
      <clipPath id="vClipOg"><path d="M10 16 H37 L50 54 L63 16 H90 L57 90 H43 Z"/></clipPath>
      <linearGradient id="vWaterOg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1E88E5"/><stop offset="1" stop-color="#0B3F8F"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="12" r="7" fill="#FFC233"/>
    <g clip-path="url(#vClipOg)">
      <rect width="100" height="100" fill="#8FDDF0"/>
      <path d="M0 50 Q8 44 16 50 T32 50 T48 50 T64 50 T80 50 T96 50 T112 50 V100 H0 Z" fill="url(#vWaterOg)"/>
      <path d="M0 50 Q8 44 16 50 T32 50 T48 50 T64 50 T80 50 T96 50 T112 50" fill="none" stroke="#FFFFFF" stroke-width="2.5"/>
      <path d="M0 68 Q8 63 16 68 T32 68 T48 68 T64 68 T80 68 T96 68 T112 68" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>
    </g>
  </g>
  <text x="292" y="220" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-weight="800" font-size="96" fill="#FFFFFF" letter-spacing="-2">viora</text>
  <text x="296" y="264" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-weight="600" font-size="22" fill="#8FDDF0" letter-spacing="6">RED SEA EXCURSIONS</text>
  <text x="92" y="380" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-weight="700" font-size="44" fill="#FFFFFF">Hurghada excursions, booked in minutes.</text>
  <text x="92" y="438" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-weight="400" font-size="26" fill="#8FDDF0">Clear prices · Free 24h cancellation · Hotel pickup across the Red Sea</text>
  <rect x="92" y="486" width="218" height="44" rx="22" fill="#FFC233"/>
  <text x="201" y="515" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-weight="700" font-size="18" fill="#0B2545">DEMO PREVIEW</text>
</svg>`;

await sharp(Buffer.from(ogSvg)).png({ compressionLevel: 9 }).toFile(path.join(publicDir, 'og-default.png'));

const manifest = {
  name: 'Viora — Red Sea Excursions',
  short_name: 'Viora',
  start_url: './en/',
  display: 'standalone',
  background_color: '#F3F8FC',
  theme_color: '#0B2545',
  icons: [
    { src: './icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: './icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
};
await fs.writeFile(path.join(publicDir, 'site.webmanifest'), JSON.stringify(manifest, null, 2), 'utf8');

console.log('Generated favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png, og-default.png, site.webmanifest');
