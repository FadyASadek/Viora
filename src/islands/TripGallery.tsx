import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { ResolvedPhoto } from '@/lib/imageUrls';
import { useDialogFocusTrap } from '@/lib/useDialogFocusTrap';

export interface GalleryItem {
  key: string;
  alt: string;
  credit: string;
  photo: ResolvedPhoto | null;
}

interface Props {
  items: GalleryItem[];
  openLabel: string;
  photoOfTemplate: string;
}

export default function TripGallery({ items, openLabel, photoOfTemplate }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const count = items.length;

  const goPrev = useCallback(() => {
    setActiveIndex((idx) => (idx - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    setActiveIndex((idx) => (idx + 1) % count);
  }, [count]);

  const openLightbox = (index: number, button?: HTMLButtonElement | null) => {
    triggerRef.current = button ?? null;
    setActiveIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  useDialogFocusTrap(lightboxOpen, lightboxRef, closeLightbox, triggerRef);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onArrowKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') goPrev();
      if (event.key === 'ArrowRight') goNext();
    };
    document.addEventListener('keydown', onArrowKey);
    return () => document.removeEventListener('keydown', onArrowKey);
  }, [lightboxOpen, goPrev, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  if (count === 0) return null;

  const currentItem = items[activeIndex] ?? items[0]!;
  const counterText = photoOfTemplate
    .replace('{current}', String(activeIndex + 1))
    .replace('{total}', String(count));

  return (
    <div>
      <div className="relative overflow-hidden rounded-[20px] bg-mist md:hidden">
        <div
          className="relative aspect-[16/10] w-full"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {currentItem.photo ? (
            <img
              src={currentItem.photo.src}
              srcSet={currentItem.photo.srcSet}
              sizes="100vw"
              width={currentItem.photo.width}
              height={currentItem.photo.height}
              alt={currentItem.alt}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-muted">
              Photo coming
            </div>
          )}

          <button
            type="button"
            onClick={(e) => openLightbox(activeIndex, e.currentTarget)}
            aria-label={openLabel}
            className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-ink/75 text-white border-0 cursor-pointer"
          >
            <Expand size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>

          <div className="absolute inset-y-0 left-2 flex items-center">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous photo"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-ink shadow border-0 cursor-pointer"
            >
              <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <div className="absolute inset-y-0 right-2 flex items-center">
            <button
              type="button"
              onClick={goNext}
              aria-label="Next photo"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-ink shadow border-0 cursor-pointer"
            >
              <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <span className="absolute bottom-3 left-3 rounded-full bg-ink/75 px-3 py-1 text-xs font-semibold text-white">
            {counterText}
          </span>
        </div>

        <div className="flex items-center justify-center gap-2 bg-white p-2.5">
          {items.map((item, idx) => (
            <button
              key={item.key + idx}
              type="button"
              aria-label={`View photo ${idx + 1}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-2.5 rounded-full transition border-0 cursor-pointer ${
                idx === activeIndex ? 'w-7 bg-sea' : 'w-2.5 bg-[#c6d7e8]'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="hidden gap-3 md:grid md:grid-cols-4 md:grid-rows-2 md:h-[430px]">
        {items.slice(0, 5).map((item, idx) => (
          <button
            key={item.key + idx}
            type="button"
            onClick={(e) => openLightbox(idx, e.currentTarget)}
            aria-label={`${openLabel}: ${item.alt}`}
            className={`group relative block h-full w-full overflow-hidden rounded-[20px] bg-mist p-0 border-0 cursor-pointer text-left ${
              idx === 0 ? 'col-span-2 row-span-2' : 'col-span-1 row-span-1'
            }`}
          >
            {item.photo ? (
              <img
                src={item.photo.src}
                srcSet={item.photo.srcSet}
                sizes={idx === 0 ? '50vw' : '25vw'}
                alt={item.alt}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-muted">
                Photo coming
              </div>
            )}
            {idx === 4 && (
              <span className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-ink/85 px-3.5 py-2 text-xs font-semibold text-white">
                <Expand size={14} strokeWidth={1.75} aria-hidden="true" />
                {openLabel} ({count})
              </span>
            )}
          </button>
        ))}
      </div>

      {lightboxOpen && (
        <div
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label="Photo gallery lightbox"
          className="fixed inset-0 z-50 flex flex-col bg-ink/95 text-white on-dark"
        >
          <div className="flex items-center justify-between px-4 py-3 md:px-6">
            <span className="text-sm font-semibold text-sky">{counterText}</span>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close gallery"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 border-0 cursor-pointer"
            >
              <X size={22} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative flex flex-1 items-center justify-center px-4 py-2 md:px-16"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous photo"
              className="absolute left-3 z-10 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 border-0 cursor-pointer md:left-6"
            >
              <ChevronLeft size={24} strokeWidth={1.75} aria-hidden="true" />
            </button>

            {currentItem.photo && (
              <img
                src={currentItem.photo.fullSrc}
                alt={currentItem.alt}
                className="max-h-[72vh] max-w-full rounded-[16px] object-contain"
              />
            )}

            <button
              type="button"
              onClick={goNext}
              aria-label="Next photo"
              className="absolute right-3 z-10 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 border-0 cursor-pointer md:right-6"
            >
              <ChevronRight size={24} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <div className="border-t border-white/15 px-4 py-4 text-center">
            <p className="m-0 text-sm font-medium text-white">{currentItem.alt}</p>
            <p className="m-0 mt-1 text-xs text-white/70">Photo: {currentItem.credit}</p>
          </div>
        </div>
      )}
    </div>
  );
}
