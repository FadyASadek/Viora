import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Globe, Menu, X } from 'lucide-react';
import type { Lang } from '@/types/viora';
import { useDialogFocusTrap } from '@/lib/useDialogFocusTrap';

interface NavLinkItem {
  label: string;
  href: string;
}

interface LangLinkItem {
  code: Lang;
  label: string;
  nativeName: string;
  href: string;
}

interface Props {
  lang: Lang;
  navLinks: NavLinkItem[];
  extraMobileLinks: NavLinkItem[];
  langLinks: LangLinkItem[];
  bookHref: string;
  labels: {
    bookNow: string;
    menuOpen: string;
    menuClose: string;
    language: string;
  };
}

export default function HeaderControls({
  lang,
  navLinks,
  extraMobileLinks,
  langLinks,
  bookHref,
  labels,
}: Props) {
  const [langOpen, setLangOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const langBtnRef = useRef<HTMLButtonElement>(null);
  const mobileDialogRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const closeMobileMenu = useCallback(() => setMobileOpen(false), []);
  useDialogFocusTrap(mobileOpen, mobileDialogRef, closeMobileMenu, menuBtnRef);

  useEffect(() => {
    if (!langOpen) return;
    const onClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLangOpen(false);
        langBtnRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [langOpen]);

  return (
    <div className="flex items-center gap-2">
      <div className="relative" ref={langMenuRef}>
        <button
          ref={langBtnRef}
          type="button"
          onClick={() => setLangOpen((v) => !v)}
          aria-expanded={langOpen}
          aria-haspopup="menu"
          aria-label={labels.language}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#c6d7e8] bg-white px-2.5 sm:px-3.5 text-sm font-semibold text-ink transition hover:border-sea cursor-pointer"
        >
          <Globe size={16} strokeWidth={1.75} aria-hidden="true" />
          <span className="uppercase">{lang}</span>
          <ChevronDown
            size={15}
            strokeWidth={1.75}
            aria-hidden="true"
            className={`transition-transform ${langOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {langOpen && (
          <div
            role="menu"
            aria-label={labels.language}
            className="absolute right-0 mt-2 w-40 rounded-[16px] border border-[#d8e5f0] bg-white p-1.5 shadow-[0_8px_24px_rgba(11,37,69,0.14)] z-50"
          >
            {langLinks.map((item) => (
              <a
                key={item.code}
                href={item.href}
                role="menuitem"
                aria-current={item.code === lang ? 'page' : undefined}
                className={`flex min-h-[40px] items-center justify-between rounded-[10px] px-3 text-sm font-medium no-underline transition ${
                  item.code === lang
                    ? 'bg-sky text-ink font-semibold'
                    : 'text-ink hover:bg-mist'
                }`}
              >
                <span>{item.nativeName}</span>
                <span className="text-xs font-bold uppercase text-muted">{item.label}</span>
              </a>
            ))}
          </div>
        )}
      </div>

      <a href={bookHref} className="btn-primary hidden lg:inline-flex">
        {labels.bookNow}
      </a>

      <button
        ref={menuBtnRef}
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label={labels.menuOpen}
        aria-expanded={mobileOpen}
        aria-controls="viora-mobile-drawer"
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c6d7e8] bg-white text-ink transition hover:border-sea lg:hidden cursor-pointer"
      >
        <Menu size={22} strokeWidth={1.75} aria-hidden="true" />
      </button>

      {/* Portal to <body>: the header's backdrop-filter would otherwise trap this fixed overlay inside the 72px header. */}
      {mobileOpen &&
        createPortal(
          <div
            ref={mobileDialogRef}
            id="viora-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-0 z-50 flex flex-col bg-ink text-white on-dark lg:hidden"
          >
            <div className="container-viora flex h-[72px] items-center justify-between border-b border-white/15">
              <span className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-white">
                viora
              </span>
              <button
                type="button"
                onClick={closeMobileMenu}
                aria-label={labels.menuClose}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <X size={22} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="container-viora flex flex-1 flex-col justify-between overflow-y-auto py-6">
              <nav aria-label="Mobile menu" className="flex flex-col gap-1">
                {navLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[52px] items-center rounded-[14px] px-4 font-heading text-2xl font-bold text-white no-underline hover:bg-white/10"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="my-3 h-px bg-white/15" />
                {extraMobileLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center rounded-[12px] px-4 text-base font-medium text-sky no-underline hover:bg-white/10"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="mt-6 flex flex-col gap-4 border-t border-white/15 pt-5">
                <div className="flex items-center gap-2">
                  {langLinks.map((item) => (
                    <a
                      key={item.code}
                      href={item.href}
                      className={`inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full text-sm font-bold no-underline ${
                        item.code === lang
                          ? 'bg-sky text-ink'
                          : 'border border-white/25 text-white hover:bg-white/10'
                      }`}
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
                <a
                  href={bookHref}
                  onClick={() => setMobileOpen(false)}
                  className="btn-sun w-full text-center"
                >
                  {labels.bookNow}
                </a>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
