import React from 'react';
import { ArrowRight, ArrowUpRight, Clock, MapPin, Phone } from 'lucide-react';
import { BRAND_CONTACT, Category, Locale } from '../types/catalog';
import { ASSETS, UI_COPY } from '../data/seedData';
import { buildGeneralWhatsAppUrl, sortCategories } from '../utils/catalogLogic';
import { SafeImage } from './SafeImage';

interface HomePageProps {
  categories: Category[];
  locale: Locale;
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  categories,
  locale,
  onNavigate,
}) => {
  const copy = UI_COPY[locale];
  const sortedCategories = sortCategories(categories);

  const handleLink = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    event.preventDefault();
    onNavigate(path);
  };

  // Asymmetric 12-column editorial rhythm for up to 6+ categories
  const getGridSpanClass = (index: number) => {
    const pattern = [
      'md:col-span-7',
      'md:col-span-5',
      'md:col-span-4',
      'md:col-span-4',
      'md:col-span-4',
      'md:col-span-12',
    ];
    return pattern[index % pattern.length];
  };

  const getAspectClass = (index: number) => {
    const pattern = [
      'aspect-[4/3] md:aspect-auto md:h-[460px] lg:h-[500px]',
      'aspect-[4/3] md:aspect-auto md:h-[460px] lg:h-[500px]',
      'aspect-[4/5]',
      'aspect-[4/5]',
      'aspect-[4/5]',
      'aspect-[16/9] md:aspect-auto md:h-[300px]',
    ];
    return pattern[index % pattern.length];
  };

  return (
    <div className="bg-[#161616] text-[#EDEBE6]">
      {/* Full-width Atmospheric Hero */}
      <section className="relative flex min-h-[78vh] w-full items-end overflow-hidden border-b border-[#EDEBE6]/10 bg-[#161616] lg:min-h-[84vh]">
        <img
          src={ASSETS.heroChandelier}
          alt={
            locale === 'tr'
              ? 'Demirtaş Aydınlatma koyu antrasit showroom ve alabaster halka avize'
              : 'Demirtaş Aydınlatma dark anthracite showroom with alabaster ring chandelier'
          }
          loading="eager"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
        />
        {/* Measured scrim for crisp contrast across desktop and mobile */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#161616] via-[#161616]/72 to-[#161616]/30 md:via-[#161616]/58"
        />
        {/* Very restrained warm daylight radial glow */}
        <div aria-hidden="true" className="hero-ambient-glow pointer-events-none absolute inset-0" />

        <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 pb-16 pt-28 md:pb-24 lg:px-10">
          <div className="max-w-3xl">
            <p className="mb-5 text-xs tracking-[0.18em] text-[#C9A25E]">
              {copy.hero.kicker}
            </p>
            <h1 className="font-serif text-[clamp(2.5rem,5.2vw,4.6rem)] font-normal leading-[1.06] tracking-[-0.01em] text-[#EDEBE6]">
              {copy.hero.headline}
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-[1.7] text-[#EDEBE6]/82 md:text-base">
              {copy.hero.subheadline}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-7">
              <a
                href="/koleksiyon"
                onClick={(e) => handleLink(e, '/koleksiyon')}
                className="group inline-flex min-h-[48px] items-center gap-3 border border-[#C9A25E] bg-[#161616]/60 px-8 py-3.5 text-[13px] tracking-[0.1em] text-[#EDEBE6] transition-colors duration-200 hover:bg-[#C9A25E] hover:text-[#161616] whitespace-nowrap shrink-0"
              >
                <span>{copy.hero.cta}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.25}
                />
              </a>
              <a
                href="/projeler"
                onClick={(e) => handleLink(e, '/projeler')}
                className="group inline-flex min-h-[48px] items-center px-1 text-[13px] tracking-[0.08em] text-[#EDEBE6]/85 transition-colors duration-200 hover:text-[#C9A25E] whitespace-nowrap shrink-0"
              >
                <span className="border-b border-[#EDEBE6]/40 pb-1 transition-colors group-hover:border-[#C9A25E]">
                  {copy.hero.secondaryLink}
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric / Editorial Category Showcase */}
      <section className="mx-auto max-w-[1380px] px-6 py-20 lg:px-10 lg:py-28">
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-[#EDEBE6]/10 pb-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="mb-3 text-xs tracking-[0.16em] text-[#C9A25E]">
              {copy.hero.scrollHint}
            </p>
            <h2 className="font-serif text-[clamp(2rem,3.4vw,3rem)] font-normal leading-tight text-[#EDEBE6]">
              {copy.home.categoriesTitle}
            </h2>
          </div>
          <div className="flex flex-col items-start gap-4 md:items-end">
            <p className="max-w-sm text-[13px] leading-relaxed text-[#EDEBE6]/65 md:text-right">
              {copy.home.categoriesIntro}
            </p>
            <a
              href="/koleksiyon"
              onClick={(e) => handleLink(e, '/koleksiyon')}
              className="inline-flex items-center gap-2 border-b border-[#C9A25E]/70 pb-1 text-xs tracking-[0.12em] text-[#C9A25E] transition-colors hover:border-[#EDEBE6] hover:text-[#EDEBE6] whitespace-nowrap"
            >
              <span>{copy.home.viewAll}</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-7">
          {sortedCategories.map((category, index) => {
            const name = category.name[locale];
            const desc = category.description[locale];
            const path = `/koleksiyon/${category.seo.slug}`;
            const isBlueprint = category.coverImage.startsWith('blueprint:');

            return (
              <a
                key={category.id}
                href={path}
                onClick={(e) => handleLink(e, path)}
                className={`group relative block overflow-hidden border border-[#EDEBE6]/12 bg-[#1C1D1F] transition-colors duration-200 hover:border-[#C9A25E]/70 ${getGridSpanClass(index)}`}
              >
                <div className={`relative w-full overflow-hidden ${getAspectClass(index)} ${isBlueprint ? 'bg-[#1A1B1D]' : 'bg-[#232426]'}`}>
                  <SafeImage
                    src={category.coverImage}
                    alt={category.seo.imageAlt || name}
                    tone="dark"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${
                      isBlueprint
                        ? 'from-[#161616]/90 via-[#161616]/15 to-transparent'
                        : 'from-[#161616]/92 via-[#161616]/35 to-transparent'
                    }`}
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 md:p-7">
                    <div>
                      <span className="mb-1.5 block font-sans text-[11px] tabular-nums tracking-[0.16em] text-[#C9A25E]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-serif text-2xl font-normal tracking-[0.01em] text-[#EDEBE6] md:text-[28px]">
                        {name}
                      </h3>
                      <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-[#EDEBE6]/78">
                        {desc}
                      </p>
                    </div>
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#EDEBE6]/25 text-[#EDEBE6] transition-colors duration-200 group-hover:border-[#C9A25E] group-hover:bg-[#C9A25E] group-hover:text-[#161616]">
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.25} />
                    </span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Proje & Mimari Çözümler Highlight Section */}
      <section className="border-y border-[#EDEBE6]/10 bg-[#1C1D1F]">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="relative min-h-[380px] overflow-hidden border-b border-[#EDEBE6]/10 lg:col-span-6 lg:min-h-[540px] lg:border-b-0 lg:border-r">
            <SafeImage
              src={ASSETS.galeriAtrium}
              alt={copy.home.projectsTitle}
              tone="dark"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center px-6 py-16 lg:col-span-6 lg:px-16 lg:py-24">
            <p className="mb-4 text-xs tracking-[0.16em] text-[#C9A25E]">
              {locale === 'tr' ? 'Mimari İş Birliği' : 'Architectural Collaboration'}
            </p>
            <h2 className="font-serif text-[clamp(2rem,3.3vw,2.9rem)] font-normal leading-tight text-[#EDEBE6]">
              {copy.home.projectsTitle}
            </h2>
            <p className="mt-6 max-w-lg text-[15px] leading-[1.75] text-[#EDEBE6]/75">
              {copy.home.projectsBody}
            </p>
            <ul className="mt-8 divide-y divide-[#EDEBE6]/10 border-y border-[#EDEBE6]/10">
              {copy.home.projectsList.map((item, idx) => (
                <li key={item} className="flex items-baseline gap-4 py-4 text-[14px] text-[#EDEBE6]/85">
                  <span className="tabular-nums text-xs text-[#C9A25E]">
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-10">
              <a
                href="/projeler"
                onClick={(e) => handleLink(e, '/projeler')}
                className="group inline-flex min-h-[46px] items-center gap-3 border border-[#EDEBE6]/35 px-7 py-3 text-[13px] tracking-[0.1em] text-[#EDEBE6] transition-colors duration-200 hover:border-[#C9A25E] hover:text-[#C9A25E] whitespace-nowrap"
              >
                <span>{copy.home.projectsCta}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.25}
                />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Minimalist Showroom Contact Band */}
      <section className="mx-auto max-w-[1380px] px-6 py-20 lg:px-10 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <p className="mb-3 text-xs tracking-[0.16em] text-[#C9A25E]">
              {copy.home.showroomKicker}
            </p>
            <h2 className="font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-normal leading-tight text-[#EDEBE6]">
              {copy.home.showroomTitle}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-8 border-t border-[#EDEBE6]/10 pt-8 sm:grid-cols-3 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
            <div className="space-y-2">
              <p className="flex items-center gap-2 text-xs tracking-[0.12em] text-[#C9A25E]">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.25} />
                <span>{copy.home.visitLabel}</span>
              </p>
              <p className="text-[14px] leading-relaxed text-[#EDEBE6]/85">
                {BRAND_CONTACT.address}
              </p>
            </div>
            <div className="space-y-2">
              <p className="flex items-center gap-2 text-xs tracking-[0.12em] text-[#C9A25E]">
                <Phone className="h-3.5 w-3.5" strokeWidth={1.25} />
                <span>{copy.home.phoneLabel}</span>
              </p>
              <a
                href={`tel:+${BRAND_CONTACT.whatsappNumber}`}
                className="block tabular-nums text-[14px] text-[#EDEBE6]/85 transition-colors hover:text-[#C9A25E]"
              >
                {BRAND_CONTACT.phoneDisplay}
              </a>
              <a
                href={buildGeneralWhatsAppUrl(locale)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block border-b border-[#EDEBE6]/30 pb-0.5 text-xs tracking-[0.06em] text-[#EDEBE6]/70 transition-colors hover:border-[#C9A25E] hover:text-[#C9A25E]"
              >
                {copy.home.whatsappAction}
              </a>
            </div>
            <div className="space-y-2">
              <p className="flex items-center gap-2 text-xs tracking-[0.12em] text-[#C9A25E]">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.25} />
                <span>{copy.home.hoursLabel}</span>
              </p>
              <p className="text-[14px] leading-relaxed text-[#EDEBE6]/85">
                {locale === 'tr' ? BRAND_CONTACT.hoursTr : BRAND_CONTACT.hoursEn}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
