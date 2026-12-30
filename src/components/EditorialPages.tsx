import React from 'react';
import { ArrowUpRight, Clock, MapPin, MessageSquare, Phone } from 'lucide-react';
import { BRAND_CONTACT, Locale } from '../types/catalog';
import { ASSETS, PROJECT_HIGHLIGHTS, UI_COPY } from '../data/seedData';
import { buildGeneralWhatsAppUrl } from '../utils/catalogLogic';
import { SafeImage } from './SafeImage';

interface EditorialPageProps {
  locale: Locale;
  onNavigate: (path: string) => void;
}

export const ProjectsPage: React.FC<EditorialPageProps> = ({ locale }) => {
  const copy = UI_COPY[locale].projectsPage;
  const whatsappUrl = buildGeneralWhatsAppUrl(locale);

  return (
    <div className="bg-[#161616] text-[#EDEBE6]">
      <section className="mx-auto max-w-[1380px] px-6 pb-16 pt-16 lg:px-10 lg:pb-24 lg:pt-24">
        <p className="mb-3 text-xs tracking-[0.18em] text-[#C9A25E]">
          {copy.kicker}
        </p>
        <h1 className="max-w-3xl font-serif text-[clamp(2.4rem,4.4vw,3.8rem)] font-normal leading-tight text-[#EDEBE6]">
          {copy.title}
        </h1>
        <p className="mt-6 max-w-2xl text-[15px] leading-[1.75] text-[#EDEBE6]/72">
          {copy.intro}
        </p>

        <div className="mt-16 divide-y divide-[#EDEBE6]/10 border-t border-[#EDEBE6]/10">
          {PROJECT_HIGHLIGHTS.map((project, index) => (
            <article
              key={project.id}
              className="grid grid-cols-1 gap-10 py-14 lg:grid-cols-12 lg:items-center lg:gap-14"
            >
              <div
                className={`aspect-[4/3] overflow-hidden border border-[#EDEBE6]/12 bg-[#1C1D1F] lg:col-span-6 ${
                  index % 2 === 1 ? 'lg:order-2' : ''
                }`}
              >
                <SafeImage
                  src={project.image}
                  alt={project.title[locale]}
                  tone="dark"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className={`lg:col-span-6 ${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                <div className="flex flex-wrap items-center gap-3 text-xs tracking-[0.12em] text-[#C9A25E]">
                  <span className="tabular-nums">0{index + 1}</span>
                  <span aria-hidden="true" className="text-[#EDEBE6]/30">·</span>
                  <span>{project.category[locale]}</span>
                  <span aria-hidden="true" className="text-[#EDEBE6]/30">·</span>
                  <span className="tabular-nums text-[#EDEBE6]/55">{project.year}</span>
                </div>
                <h2 className="mt-4 font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-normal text-[#EDEBE6]">
                  {project.title[locale]}
                </h2>
                <p className="mt-2 text-xs tracking-[0.1em] text-[#EDEBE6]/55">
                  {project.location[locale]}
                </p>
                <p className="mt-5 max-w-lg text-[15px] leading-[1.75] text-[#EDEBE6]/76">
                  {project.description[locale]}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Consultation Band */}
        <div className="mt-10 border border-[#EDEBE6]/15 bg-[#1C1D1F] p-8 md:p-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl font-normal text-[#EDEBE6]">
              {copy.consultTitle}
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-[#EDEBE6]/70">
              {copy.consultBody}
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex min-h-[50px] shrink-0 items-center gap-3 border border-[#C9A25E] px-7 py-3 text-[13px] tracking-[0.1em] text-[#EDEBE6] transition-colors hover:bg-[#C9A25E] hover:text-[#161616] lg:mt-0 whitespace-nowrap"
          >
            <MessageSquare className="h-4 w-4" strokeWidth={1.25} />
            <span>{copy.consultCta}</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.25} />
          </a>
        </div>
      </section>
    </div>
  );
};

export const AboutPage: React.FC<EditorialPageProps> = ({ locale, onNavigate }) => {
  const copy = UI_COPY[locale].aboutPage;

  return (
    <div className="bg-[#F5F3EF] text-[#1C1D1F]">
      <section className="mx-auto max-w-[1380px] px-6 pb-20 pt-16 lg:px-10 lg:pb-28 lg:pt-24">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <p className="mb-3 text-xs tracking-[0.18em] text-[#A68449]">
              {copy.kicker}
            </p>
            <h1 className="font-serif text-[clamp(2.4rem,4.2vw,3.6rem)] font-normal leading-tight text-[#1C1D1F]">
              {copy.title}
            </h1>
            <p className="mt-6 text-[17px] leading-[1.7] text-[#1C1D1F]/85">
              {copy.intro}
            </p>
            <div className="mt-6 space-y-5 text-[15px] leading-[1.8] text-[#1C1D1F]/72">
              {copy.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-10">
              <button
                type="button"
                onClick={() => onNavigate('/koleksiyon')}
                className="inline-flex min-h-[48px] items-center border border-[#1C1D1F] px-8 py-3 text-[13px] tracking-[0.1em] text-[#1C1D1F] transition-colors hover:border-[#C9A25E] hover:bg-[#1C1D1F] hover:text-[#EDEBE6]"
              >
                {UI_COPY[locale].hero.cta}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden border border-[#1C1D1F]/12 bg-[#1C1D1F]">
              <SafeImage
                src={ASSETS.heroChandelier}
                alt="Demirtaş Aydınlatma Showroom"
                tone="dark"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-20 border-t border-[#1C1D1F]/12 pt-14">
          <h2 className="mb-10 font-serif text-3xl font-normal text-[#1C1D1F]">
            {copy.principlesTitle}
          </h2>
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {copy.principles.map((item, idx) => (
              <div key={item.title} className="border-t border-[#C9A25E]/60 pt-6">
                <span className="tabular-nums text-xs tracking-[0.14em] text-[#A68449]">
                  0{idx + 1}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-normal text-[#1C1D1F]">
                  {item.title}
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-[#1C1D1F]/70">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export const ContactPage: React.FC<EditorialPageProps> = ({ locale }) => {
  const copy = UI_COPY[locale].contactPage;
  const whatsappUrl = buildGeneralWhatsAppUrl(locale);

  return (
    <div className="bg-[#161616] text-[#EDEBE6]">
      <section className="mx-auto max-w-[1380px] px-6 pb-24 pt-16 lg:px-10 lg:pb-32 lg:pt-24">
        <p className="mb-3 text-xs tracking-[0.18em] text-[#C9A25E]">
          {copy.kicker}
        </p>
        <h1 className="max-w-2xl font-serif text-[clamp(2.4rem,4.4vw,3.8rem)] font-normal leading-tight text-[#EDEBE6]">
          {copy.title}
        </h1>
        <p className="mt-6 max-w-xl text-[15px] leading-[1.75] text-[#EDEBE6]/74">
          {copy.intro}
        </p>

        <div className="mt-16 grid grid-cols-1 gap-12 border-t border-[#EDEBE6]/12 pt-14 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-6">
            <div className="border-b border-[#EDEBE6]/10 pb-8">
              <p className="mb-2 flex items-center gap-2 text-xs tracking-[0.14em] text-[#C9A25E]">
                <MapPin className="h-4 w-4" strokeWidth={1.25} />
                <span>{copy.addressHeading}</span>
              </p>
              <p className="font-serif text-2xl font-normal text-[#EDEBE6]">
                {BRAND_CONTACT.address}
              </p>
              <p className="mt-2 text-sm text-[#EDEBE6]/55">{copy.directionsNote}</p>
            </div>

            <div className="border-b border-[#EDEBE6]/10 pb-8">
              <p className="mb-2 flex items-center gap-2 text-xs tracking-[0.14em] text-[#C9A25E]">
                <Phone className="h-4 w-4" strokeWidth={1.25} />
                <span>{copy.phoneHeading}</span>
              </p>
              <a
                href={`tel:+${BRAND_CONTACT.whatsappNumber}`}
                className="font-serif text-2xl font-normal tabular-nums text-[#EDEBE6] transition-colors hover:text-[#C9A25E]"
              >
                {BRAND_CONTACT.phoneDisplay}
              </a>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-2 text-xs tracking-[0.14em] text-[#C9A25E]">
                <Clock className="h-4 w-4" strokeWidth={1.25} />
                <span>{copy.hoursHeading}</span>
              </p>
              <p className="font-serif text-2xl font-normal text-[#EDEBE6]">
                {locale === 'tr' ? BRAND_CONTACT.hoursTr : BRAND_CONTACT.hoursEn}
              </p>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[50px] items-center gap-3 border border-[#C9A25E] bg-[#C9A25E] px-7 py-3 text-[13px] tracking-[0.1em] text-[#161616] transition-colors hover:bg-transparent hover:text-[#EDEBE6]"
              >
                <MessageSquare className="h-4 w-4" strokeWidth={1.25} />
                <span>{copy.whatsappCta}</span>
              </a>
              <a
                href={`tel:+${BRAND_CONTACT.whatsappNumber}`}
                className="inline-flex min-h-[50px] items-center gap-3 border border-[#EDEBE6]/30 px-7 py-3 text-[13px] tracking-[0.1em] text-[#EDEBE6] transition-colors hover:border-[#C9A25E] hover:text-[#C9A25E]"
              >
                <Phone className="h-4 w-4" strokeWidth={1.25} />
                <span>{copy.callCta}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden border border-[#EDEBE6]/12 bg-[#1C1D1F]">
              <SafeImage
                src={ASSETS.abajurTravertine}
                alt="Demirtaş Aydınlatma Showroom — İlkadım Samsun"
                tone="light"
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-4 text-xs tracking-[0.1em] text-[#EDEBE6]/50">
              {BRAND_CONTACT.brandName} · {BRAND_CONTACT.shortAddress}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
