import fs from 'node:fs/promises';
import path from 'node:path';

const IMAGES = [
  { key: 'hero-red-sea', file: 'File:Pier in the Red Sea of Soma Bay, Egypt (51223828649).jpg', topic: 'Red Sea pier and turquoise water' },
  { key: 'orange-bay-1', file: 'File:Hurghada gifton island Orange bay.jpg', topic: 'Orange Bay, Giftun Island, Hurghada' },
  { key: 'orange-bay-2', file: 'File:Giftun island, Hurghada, Egypt - Explore - Flickr - cattan2011.jpg', topic: 'Giftun Island turquoise shallows' },
  { key: 'paradise-island-1', file: 'File:Boats near Paradise Island, Hurghada.jpg', topic: 'Boats near Paradise Island, Hurghada' },
  { key: 'paradise-island-2', file: 'File:02010 05709 Paradise Island Makadi.jpg', topic: 'Paradise Island beach' },
  { key: 'reef-corals-1', file: 'File:Red Sea Corals and Fish.JPG', topic: 'Red Sea coral reef and tropical fish' },
  { key: 'reef-corals-2', file: 'File:Coral reef near Marsa Alam.jpg', topic: 'Red Sea coral garden underwater' },
  { key: 'snorkeling-1', file: 'File:Hurghada snorkelling - Egypt - panoramio.jpg', topic: 'Snorkelling in Hurghada' },
  { key: 'snorkeling-2', file: 'File:Snorkeling and diving in the Red Sea Middle Reef near Safaga, Egypt (51223822519).jpg', topic: 'Red Sea reef and day boats' },
  { key: 'dolphins-1', file: 'File:A pod of spinner dolphins in the Red Sea.jpg', topic: 'Wild spinner dolphins pod in the Red Sea' },
  { key: 'dolphins-2', file: 'File:A spinner dolphin in the Red Sea.jpg', topic: 'Wild spinner dolphin in the Red Sea' },
  { key: 'glass-bottom-boat', file: 'File:Biscayne National Park H-glass bottom boat tour.jpg', topic: 'Glass-bottom boat cruising over shallow reef' },
  { key: 'speedboat-1', file: 'File:Lines Through the Ionian Blue.jpg', topic: 'Speedboat cruising clear blue water' },
  { key: 'submarine-1', file: 'File:Sindbad Submarine with the floating boarding platform in 2023.jpg', topic: 'Hurghada submarine boarding platform' },
  { key: 'submarine-2', file: 'File:Hurghada yellow submarine 02.JPG', topic: 'Hurghada submarine on the Red Sea' },
  { key: 'desert-quad', file: 'File:Imperial Sand Dunes Recreation Area (28482151682).jpg', topic: 'Quad bikes riding across sunlit desert sand dunes' },
  { key: 'desert-camel', file: 'File:Camel Ride during the Desert Safari Tour.jpg', topic: 'Camel ride in the desert' },
  { key: 'desert-sunset', file: 'File:Sunset over the Sahara in Morocco.jpg', topic: 'Golden desert sunset dunes' },
  { key: 'desert-4x4', file: 'File:4WD@dunes(byDEM).JPG', topic: '4x4 vehicle crossing Egyptian desert dunes' },
  { key: 'luxor-karnak', file: 'File:Templo de Karnak, Luxor, Egipto, 2022-04-03, DD 139.jpg', topic: 'Karnak Temple columns, Luxor' },
  { key: 'luxor-hatshepsut', file: 'File:Templo funerario de Hatshepsut, Luxor, Egipto, 2022-04-03, DD 06.jpg', topic: 'Temple of Hatshepsut, Luxor' },
  { key: 'luxor-valley', file: 'File:Thebes, Luxor, Egypt, Panoramic view of the Valley of the Kings.jpg', topic: 'Valley of the Kings, Luxor' },
  { key: 'luxor-tomb', file: 'File:Tumba de Ramsés V y de Ramsés VI, Valle de las Reyes, Luxor, Egipto, 2022-04-03, DD 48.jpg', topic: 'Painted royal tomb in Valley of the Kings' },
  { key: 'cairo-pyramids', file: 'File:All Gizah Pyramids.jpg', topic: 'Great Pyramids of Giza' },
  { key: 'cairo-sphinx', file: 'File:Great Sphinx of Giza (أبو الهول).jpg', topic: 'Great Sphinx of Giza' },
  { key: 'cairo-museum', file: 'File:Facade of the Egyptian Museum, Tahrir Square, Cairo, Egypt1.jpg', topic: 'Egyptian Museum, Tahrir Square, Cairo' },
  { key: 'cairo-gem', file: 'File:20251101 El Cairo llegada al Grand Egyptian Museum-Andrea Puentes01.jpg', topic: 'Grand Egyptian Museum, Giza' },
  { key: 'hurghada-marina', file: 'File:Hurghada Marina 002.jpg', topic: 'Hurghada Marina boulevard and yachts' },
  { key: 'hurghada-mosque', file: 'File:Neue Moschee in Hurghada, direkt am Fischmarkt, Schiffswerft und Marina - panoramio.jpg', topic: 'Al-Mina Mosque and Marina, Hurghada' },
  { key: 'horse-beach-1', file: 'File:Horseback Riding at Sunset, Houlgate Beach.jpg', topic: 'Horse riding along the beach at sunset' },
  { key: 'horse-beach-2', file: 'File:Horses being exercised in the sea at Kwinana Beach, December 2023 02.jpg', topic: 'Horses wading in clear shallow sea' },
  { key: 'area-el-gouna', file: 'File:El Gouna R21.jpg', topic: 'El Gouna lagoon and resort town' },
  { key: 'area-makadi-bay', file: 'File:Makadi Bay R01.jpg', topic: 'Makadi Bay coastline' },
  { key: 'area-sahl-hasheesh', file: 'File:Sahl Hasheesh R03.jpg', topic: 'Sahl Hasheesh promenade and bay' },
  { key: 'area-soma-bay', file: 'File:Palms in Soma Bay, Egypt (51223271433).jpg', topic: 'Soma Bay beach and palm trees' },
  { key: 'area-safaga', file: 'File:Qesm Safaga, Red Sea Governorate, Egypt - panoramio (50).jpg', topic: 'Safaga Red Sea coastline' },
];

const UA = 'VioraDemoBuilder/1.0 (https://viora-demo.example.com; static-demo-build)';
const outDir = path.resolve('src/assets/images');
const docsDir = path.resolve('docs');

function stripHtml(str = '') {
  return str.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

async function fetchMeta(fileTitle) {
  const url =
    'https://commons.wikimedia.org/w/api.php?action=query&titles=' +
    encodeURIComponent(fileTitle) +
    '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1600&format=json';
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`API ${res.status} for ${fileTitle}`);
  const data = await res.json();
  const page = Object.values(data.query?.pages || {})[0];
  const ii = page?.imageinfo?.[0];
  if (!ii) throw new Error(`No imageinfo for ${fileTitle}`);
  const meta = ii.extmetadata || {};
  return {
    title: page.title,
    downloadUrl: ii.thumburl || ii.url,
    descriptionUrl: ii.descriptionurl,
    author: stripHtml(meta.Artist?.value || 'Wikimedia Commons contributor'),
    license: stripHtml(meta.LicenseShortName?.value || 'Free license'),
    width: ii.thumbwidth || ii.width,
    height: ii.thumbheight || ii.height,
  };
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function downloadWithRetry(url, dest) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      await fs.writeFile(dest, buf);
      return buf.length;
    }
    if (res.status === 429 || res.status >= 500) {
      await sleep(attempt * 1500);
      continue;
    }
    throw new Error(`HTTP ${res.status} downloading ${url}`);
  }
  throw new Error(`Failed after retries: ${url}`);
}

await fs.mkdir(outDir, { recursive: true });
await fs.mkdir(docsDir, { recursive: true });

const credits = [];
const manifest = {};

for (const item of IMAGES) {
  const dest = path.join(outDir, `${item.key}.jpg`);
  const meta = await fetchMeta(item.file);
  let exists = false;
  try {
    const st = await fs.stat(dest);
    exists = st.size > 10000;
  } catch {}
  if (!exists) {
    const bytes = await downloadWithRetry(meta.downloadUrl, dest);
    console.log(`Downloaded ${item.key}.jpg (${Math.round(bytes / 1024)} KB)`);
    await sleep(300);
  } else {
    console.log(`Cached ${item.key}.jpg`);
  }
  credits.push({ ...item, ...meta });
  manifest[item.key] = {
    author: meta.author,
    license: meta.license,
    sourceUrl: meta.descriptionUrl,
  };
}

const mdLines = [
  '# Photo Credits',
  '',
  'All photographs in this Viora demo are free-licence images sourced from Wikimedia Commons and optimised locally into WebP/AVIF at build time via Astro.',
  '',
  '| Asset | Subject | Photographer / Author | Licence | Source |',
  '|---|---|---|---|---|',
  ...credits.map(
    (c) =>
      `| \`${c.key}.jpg\` | ${c.topic} | ${c.author.replace(/\|/g, '/')} | ${c.license} | [Wikimedia Commons](${c.descriptionUrl}) |`,
  ),
  '',
];

await fs.writeFile(path.join(docsDir, 'CREDITS.md'), mdLines.join('\n'), 'utf8');
console.log(`Wrote docs/CREDITS.md with ${credits.length} entries.`);
