import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND_CONTACT, Locale } from '../types/catalog';
import { UI_COPY } from '../data/seedData';

interface HeaderProps {
  currentPath: string;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  onNavigate: (path: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  locale,
  onLocaleChange,
  onNavigate,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const copy = UI_COPY[locale].nav;

  const navItems = [
    { label: copy.collections, path: '/koleksiyon' },
    { label: copy.projects, path: '/projeler' },
    { label: copy.about, path: '/hakkimizda' },
    { label: copy.contact, path: '/iletisim' },
  ];

  const isActive = (path: string) => {
    if (path === '/koleksiyon') {
      return currentPath.startsWith('/koleksiyon') || currentPath.startsWith('/urun');
    }
    return currentPath === path;
  };

  const handleLink = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    event.preventDefault();
    setMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EDEBE6]/10 bg-[#161616]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-2 px-4 sm:gap-6 sm:px-6 md:h-20 md:gap-8 lg:px-10">
        {/* Zone 1: Single-element serif wordmark */}
        <a
          href="/"
          onClick={(e) => handleLink(e, '/')}
          className="font-serif text-[13px] font-medium tracking-[0.07em] text-[#EDEBE6] transition-colors duration-200 hover:text-[#C9A25E] whitespace-nowrap shrink-0 sm:text-lg sm:tracking-[0.14em] md:text-2xl md:tracking-[0.18em]"
        >
          {BRAND_CONTACT.wordmark}
        </a>

        {/* Zone 2: Minimal navigation */}
        <nav
          aria-label={locale === 'tr' ? 'Ana Menü' : 'Primary Navigation'}
          className="hidden items-center gap-8 md:flex"
        >
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLink(e, item.path)}
                className={`relative py-1 text-[13px] tracking-[0.06em] transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  active ? 'text-[#C9A25E]' : 'text-[#EDEBE6]/80 hover:text-[#EDEBE6]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-[#C9A25E] transition-transform duration-200 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Minimal TR | EN switcher + mobile menu button */}
        <div className="flex items-center gap-2 shrink-0 sm:gap-4">
          <div
            role="group"
            aria-label={locale === 'tr' ? 'Dil seçimi' : 'Language selector'}
            className="flex items-center gap-1.5 text-[11px] tracking-[0.1em] sm:gap-2 sm:text-xs sm:tracking-[0.14em]"
          >
            <button
              type="button"
              onClick={() => onLocaleChange('tr')}
              aria-pressed={locale === 'tr'}
              className={`min-h-[36px] px-1 transition-colors duration-200 whitespace-nowrap shrink-0 ${
                locale === 'tr'
                  ? 'text-[#C9A25E] border-b border-[#C9A25E]'
                  : 'text-[#EDEBE6]/55 hover:text-[#EDEBE6]'
              }`}
            >
              TR
            </button>
            <span aria-hidden="true" className="text-[#EDEBE6]/25">
              |
            </span>
            <button
              type="button"
              onClick={() => onLocaleChange('en')}
              aria-pressed={locale === 'en'}
              className={`min-h-[36px] px-1 transition-colors duration-200 whitespace-nowrap shrink-0 ${
                locale === 'en'
                  ? 'text-[#C9A25E] border-b border-[#C9A25E]'
                  : 'text-[#EDEBE6]/55 hover:text-[#EDEBE6]'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={locale === 'tr' ? 'Menüyü aç veya kapat' : 'Toggle navigation menu'}
            className="flex h-10 w-10 items-center justify-center text-[#EDEBE6] transition-colors hover:text-[#C9A25E] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" strokeWidth={1.25} /> : <Menu className="h-5 w-5" strokeWidth={1.25} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <nav
          aria-label={locale === 'tr' ? 'Mobil Menü' : 'Mobile Navigation'}
          className="border-t border-[#EDEBE6]/10 bg-[#161616] px-6 py-6 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#EDEBE6]/10">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLink(e, item.path)}
                  className={`flex min-h-[48px] items-center justify-between text-sm tracking-[0.06em] transition-colors ${
                    active ? 'text-[#C9A25E]' : 'text-[#EDEBE6]/85'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span aria-hidden="true" className="h-px w-5 bg-[#C9A25E]" />}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
};
