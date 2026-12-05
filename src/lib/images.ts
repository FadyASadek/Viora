import type { ImageMetadata } from 'astro';

import heroRedSea from '@/assets/images/hero-red-sea.jpg';
import orangeBay1 from '@/assets/images/orange-bay-1.jpg';
import orangeBay2 from '@/assets/images/orange-bay-2.jpg';
import paradiseIsland1 from '@/assets/images/paradise-island-1.jpg';
import paradiseIsland2 from '@/assets/images/paradise-island-2.jpg';
import reefCorals1 from '@/assets/images/reef-corals-1.jpg';
import reefCorals2 from '@/assets/images/reef-corals-2.jpg';
import snorkeling1 from '@/assets/images/snorkeling-1.jpg';
import snorkeling2 from '@/assets/images/snorkeling-2.jpg';
import dolphins1 from '@/assets/images/dolphins-1.jpg';
import dolphins2 from '@/assets/images/dolphins-2.jpg';
import glassBottomBoat from '@/assets/images/glass-bottom-boat.jpg';
import speedboat1 from '@/assets/images/speedboat-1.jpg';
import submarine1 from '@/assets/images/submarine-1.jpg';
import submarine2 from '@/assets/images/submarine-2.jpg';
import desertQuad from '@/assets/images/desert-quad.jpg';
import desertCamel from '@/assets/images/desert-camel.jpg';
import desertSunset from '@/assets/images/desert-sunset.jpg';
import desert4x4 from '@/assets/images/desert-4x4.jpg';
import luxorKarnak from '@/assets/images/luxor-karnak.jpg';
import luxorHatshepsut from '@/assets/images/luxor-hatshepsut.jpg';
import luxorValley from '@/assets/images/luxor-valley.jpg';
import luxorTomb from '@/assets/images/luxor-tomb.jpg';
import cairoPyramids from '@/assets/images/cairo-pyramids.jpg';
import cairoSphinx from '@/assets/images/cairo-sphinx.jpg';
import cairoMuseum from '@/assets/images/cairo-museum.jpg';
import cairoGem from '@/assets/images/cairo-gem.jpg';
import hurghadaMarina from '@/assets/images/hurghada-marina.jpg';
import hurghadaMosque from '@/assets/images/hurghada-mosque.jpg';
import horseBeach1 from '@/assets/images/horse-beach-1.jpg';
import horseBeach2 from '@/assets/images/horse-beach-2.jpg';
import areaElGouna from '@/assets/images/area-el-gouna.jpg';
import areaMakadiBay from '@/assets/images/area-makadi-bay.jpg';
import areaSahlHasheesh from '@/assets/images/area-sahl-hasheesh.jpg';
import areaSomaBay from '@/assets/images/area-soma-bay.jpg';
import areaSafaga from '@/assets/images/area-safaga.jpg';

export const PHOTO_REGISTRY: Record<string, ImageMetadata> = {
  'hero-red-sea': heroRedSea,
  'orange-bay-1': orangeBay1,
  'orange-bay-2': orangeBay2,
  'paradise-island-1': paradiseIsland1,
  'paradise-island-2': paradiseIsland2,
  'reef-corals-1': reefCorals1,
  'reef-corals-2': reefCorals2,
  'snorkeling-1': snorkeling1,
  'snorkeling-2': snorkeling2,
  'dolphins-1': dolphins1,
  'dolphins-2': dolphins2,
  'glass-bottom-boat': glassBottomBoat,
  'speedboat-1': speedboat1,
  'submarine-1': submarine1,
  'submarine-2': submarine2,
  'desert-quad': desertQuad,
  'desert-camel': desertCamel,
  'desert-sunset': desertSunset,
  'desert-4x4': desert4x4,
  'luxor-karnak': luxorKarnak,
  'luxor-hatshepsut': luxorHatshepsut,
  'luxor-valley': luxorValley,
  'luxor-tomb': luxorTomb,
  'cairo-pyramids': cairoPyramids,
  'cairo-sphinx': cairoSphinx,
  'cairo-museum': cairoMuseum,
  'cairo-gem': cairoGem,
  'hurghada-marina': hurghadaMarina,
  'hurghada-mosque': hurghadaMosque,
  'horse-beach-1': horseBeach1,
  'horse-beach-2': horseBeach2,
  'area-el-gouna': areaElGouna,
  'area-makadi-bay': areaMakadiBay,
  'area-sahl-hasheesh': areaSahlHasheesh,
  'area-soma-bay': areaSomaBay,
  'area-safaga': areaSafaga,
};

export function getPhotoAsset(key: string): ImageMetadata | null {
  return PHOTO_REGISTRY[key] ?? null;
}
