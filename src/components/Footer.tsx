import React from 'react';
import { BRAND_CONTACT, Locale } from '../types/catalog';
import { UI_COPY } from '../data/seedData';
import { buildGeneralWhatsAppUrl } from '../utils/catalogLogic';

interface FooterProps {
  locale: Locale;
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ locale, onNavigate }) => {
  const copy = UI_COPY[locale];

  const handleLink = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="border-t border-[#EDEBE6]/10 bg-[#161616] text-[#EDEBE6]">
      <div className="mx-auto max-w-[1380px] px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="inline-block font-serif text-2xl font-medium tracking-[0.16em] text-[#EDEBE6] transition-colors hover:text-[#C9A25E]"
            >
              {BRAND_CONTACT.wordmark}
            </a>
            <p className="max-w-[28ch] text-[13px] leading-relaxed text-[#EDEBE6]/65">
              {copy.footer.brandBlurb}
            </p>
          </div>

          {/* Column 2: Navigation */}
          <div className="space-y-4">
            <h2 className="font-sans text-xs font-medium tracking-[0.14em] text-[#C9A25E]">
              {copy.footer.colNav}
            </h2>
            <ul className="space-y-2.5 text-[13px] text-[#EDEBE6]/75">
              <li>
                <a
                  href="/koleksiyon"
                  onClick={(e) => handleLink(e, '/koleksiyon')}
                  className="transition-colors hover:text-[#EDEBE6]"
                >
                  {copy.nav.collections}
                </a>
              </li>
              <li>
                <a
                  href="/projeler"
                  onClick={(e) => handleLink(e, '/projeler')}
                  className="transition-colors hover:text-[#EDEBE6]"
                >
                  {copy.nav.projects}
                </a>
              </li>
              <li>
                <a
                  href="/hakkimizda"
                  onClick={(e) => handleLink(e, '/hakkimizda')}
                  className="transition-colors hover:text-[#EDEBE6]"
                >
                  {copy.nav.about}
                </a>
              </li>
              <li>
                <a
                  href="/iletisim"
                  onClick={(e) => handleLink(e, '/iletisim')}
                  className="transition-colors hover:text-[#EDEBE6]"
                >
                  {copy.nav.contact}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Showroom Address & Phone */}
          <div className="space-y-4">
            <h2 className="font-sans text-xs font-medium tracking-[0.14em] text-[#C9A25E]">
              {copy.footer.colShowroom}
            </h2>
            <div className="space-y-2.5 text-[13px] leading-relaxed text-[#EDEBE6]/75">
              <p>{BRAND_CONTACT.shortAddress}</p>
              <p className="tabular-nums">
                <a
                  href={`tel:+${BRAND_CONTACT.whatsappNumber}`}
                  className="transition-colors hover:text-[#EDEBE6]"
                >
                  {BRAND_CONTACT.phoneCompact}
                </a>
              </p>
              <p>
                <a
                  href={buildGeneralWhatsAppUrl(locale)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block border-b border-[#EDEBE6]/25 pb-0.5 text-[#EDEBE6]/80 transition-colors hover:border-[#C9A25E] hover:text-[#C9A25E]"
                >
                  WhatsApp
                </a>
              </p>
            </div>
          </div>

          {/* Column 4: Hours */}
          <div className="space-y-4">
            <h2 className="font-sans text-xs font-medium tracking-[0.14em] text-[#C9A25E]">
              {copy.footer.colHours}
            </h2>
            <div className="space-y-2 text-[13px] leading-relaxed text-[#EDEBE6]/75">
              <p>{locale === 'tr' ? 'Her gün / Hafta içi & Cumartesi' : 'Daily / Weekdays & Saturday'}</p>
              <p className="tabular-nums text-[#EDEBE6]/90">
                {locale === 'tr' ? BRAND_CONTACT.hoursShortTr : BRAND_CONTACT.hoursShortEn}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom hairline copyright & discreet admin link */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#EDEBE6]/10 pt-8 text-xs text-[#EDEBE6]/50 sm:flex-row sm:items-center">
          <p>{copy.footer.rights}</p>
          <a
            href="/admin"
            onClick={(e) => handleLink(e, '/admin')}
            className="tracking-[0.08em] text-[#EDEBE6]/45 transition-colors hover:text-[#C9A25E]"
          >
            {copy.footer.managementLink}
          </a>
        </div>
      </div>
    </footer>
  );
};
