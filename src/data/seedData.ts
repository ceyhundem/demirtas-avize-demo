import { Category, Locale, Product, ProjectHighlight } from '../types/catalog';

export const ASSETS = {
  heroChandelier: '/src/assets/images/hero_architectural_chandelier_1798103691337.jpg',
  avizeBrassRing: '/src/assets/images/product_avize_brass_ring_1798103691221.jpg',
  aplikAlabaster: '/src/assets/images/product_aplik_alabaster_sconce_1798103691179.jpg',
  lambaderFloor: '/src/assets/images/product_lambader_floor_lamp_1798103693030.jpg',
  abajurTravertine: '/src/assets/images/product_abajur_travertine_lamp_1798103693811.jpg',
  galeriAtrium: '/src/assets/images/showcase_galeri_boslugu_1798103692771.jpg',
  blueprintTrack: 'blueprint:track',
  blueprintRing: 'blueprint:ring',
  blueprintSconce: 'blueprint:sconce',
  blueprintFloor: 'blueprint:floor',
  blueprintTable: 'blueprint:table',
  blueprintAtrium: 'blueprint:atrium',
  blueprintSpot: 'blueprint:spot',
  blueprintLinear: 'blueprint:linear',
} as const;

export const PRESET_MEDIA_OPTIONS: Array<{ label: string; value: string; kind: 'photo' | 'blueprint' }> = [
  { label: 'Showroom Avize (Koyu)', value: ASSETS.heroChandelier, kind: 'photo' },
  { label: 'Pirinç Halka Avize', value: ASSETS.avizeBrassRing, kind: 'photo' },
  { label: 'Alabaster Aplik', value: ASSETS.aplikAlabaster, kind: 'photo' },
  { label: 'Bronz Lambader', value: ASSETS.lambaderFloor, kind: 'photo' },
  { label: 'Traverten Abajur', value: ASSETS.abajurTravertine, kind: 'photo' },
  { label: 'Galeri Boşluğu Atrium', value: ASSETS.galeriAtrium, kind: 'photo' },
  { label: 'Teknik Çizim: Manyetik Ray 48V', value: ASSETS.blueprintTrack, kind: 'blueprint' },
  { label: 'Teknik Çizim: Lineer Sistem', value: ASSETS.blueprintLinear, kind: 'blueprint' },
  { label: 'Teknik Çizim: Gömme Spot', value: ASSETS.blueprintSpot, kind: 'blueprint' },
  { label: 'Teknik Çizim: Halka Avize', value: ASSETS.blueprintRing, kind: 'blueprint' },
  { label: 'Teknik Çizim: Duvar Aplik', value: ASSETS.blueprintSconce, kind: 'blueprint' },
  { label: 'Teknik Çizim: Lambader', value: ASSETS.blueprintFloor, kind: 'blueprint' },
  { label: 'Teknik Çizim: Abajur', value: ASSETS.blueprintTable, kind: 'blueprint' },
  { label: 'Teknik Çizim: Atrium', value: ASSETS.blueprintAtrium, kind: 'blueprint' },
];

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-avize',
    order: 1,
    name: { tr: 'Avize', en: 'Chandeliers' },
    description: {
      tr: 'Mekânın merkezinde heykelsi denge kuran fırçalanmış pirinç, opal cam ve alabaster sarkıt sistemleri.',
      en: 'Sculptural brushed brass, opal glass, and alabaster pendant compositions engineered for central architectural spaces.',
    },
    coverImage: ASSETS.avizeBrassRing,
    editorialSpan: 'wide',
    seo: {
      slug: 'avize',
      metaTitle: 'Avize Koleksiyonu | Demirtaş Aydınlatma Samsun',
      metaDescription: 'Samsun İlkadım showroomumuzda sergilenen mimari avize ve sarkıt aydınlatma tasarımlarını keşfedin.',
      imageAlt: 'Demirtaş Aydınlatma fırçalanmış pirinç üçlü halka avize',
    },
  },
  {
    id: 'cat-galeri',
    order: 2,
    name: { tr: 'Galeri Boşluğu', en: 'Double-Height Voids' },
    description: {
      tr: 'Yüksek tavanlı villa merdivenleri, otel lobileri ve atriumlar için projeye özel dikey kompozisyonlar.',
      en: 'Bespoke vertical lighting cascades tailored for double-height stairwells, hotel lobbies, and private atriums.',
    },
    coverImage: ASSETS.galeriAtrium,
    editorialSpan: 'tall',
    seo: {
      slug: 'galeri-boslugu',
      metaTitle: 'Galeri Boşluğu Aydınlatma | Demirtaş Aydınlatma Samsun',
      metaDescription: 'Villa merdivenleri ve yüksek tavanlı atriumlar için özel üretim galeri boşluğu avizeleri.',
      imageAlt: 'Koyu antrasit atriumda pirinç tüp galeri boşluğu avizesi',
    },
  },
  {
    id: 'cat-aplik',
    order: 3,
    name: { tr: 'Aplik', en: 'Wall Sconces' },
    description: {
      tr: 'Duvar yüzeyinde sıcak ışık haleleri oluşturan doğal taş, alabaster ve koyu bronz duvar armatürleri.',
      en: 'Architectural wall luminaires in honed alabaster and dark bronze casting warm grazing halos across surfaces.',
    },
    coverImage: ASSETS.aplikAlabaster,
    editorialSpan: 'standard',
    seo: {
      slug: 'aplik',
      metaTitle: 'Mimari Aplik Koleksiyonu | Demirtaş Aydınlatma Samsun',
      metaDescription: 'Alabaster ve pirinç duvar aplikleri ile koridor, salon ve yatak başı için yumuşak ışık katmanları.',
      imageAlt: 'Alabaster ve koyu bronz mimari duvar apliği',
    },
  },
  {
    id: 'cat-lambader',
    order: 4,
    name: { tr: 'Lambader', en: 'Floor Lamps' },
    description: {
      tr: 'İnce profilli, okuma ve ortam ışığını mimari çizgilerle buluşturan ayaklı aydınlatma tasarımları.',
      en: 'Slender sculptural floor luminaires balancing diffused ambient illumination with refined linear geometry.',
    },
    coverImage: ASSETS.lambaderFloor,
    editorialSpan: 'tall',
    seo: {
      slug: 'lambader',
      metaTitle: 'Lambader Koleksiyonu | Demirtaş Aydınlatma Samsun',
      metaDescription: 'İtalyan minimalist çizgide bronz ve opal cam lambader modelleri — Demirtaş Aydınlatma Samsun.',
      imageAlt: 'Koyu bronz ve opal cam küre başlık lambader',
    },
  },
  {
    id: 'cat-abajur',
    order: 5,
    name: { tr: 'Abajur', en: 'Table Lamps' },
    description: {
      tr: 'Masif traverten, doğal mermer ve sıcak pirinç kubbelerle rafine masa üstü aydınlatma objeleri.',
      en: 'Intimate tabletop objects crafted from solid travertine cylinders and warm spun brass domes.',
    },
    coverImage: ASSETS.abajurTravertine,
    editorialSpan: 'standard',
    seo: {
      slug: 'abajur',
      metaTitle: 'Abajur ve Masa Lambası | Demirtaş Aydınlatma Samsun',
      metaDescription: 'Traverten ve fırçalanmış pirinç abajur tasarımları ile sıcak vurgu ışığı.',
      imageAlt: 'Masif traverten gövdeli ve pirinç kubbeli abajur',
    },
  },
  {
    id: 'cat-teknik',
    order: 6,
    name: { tr: 'Teknik Aydınlatma', en: 'Technical Lighting' },
    description: {
      tr: '48V manyetik ray sistemleri, trimless gömme spotlar ve mimari lineer profiller ile hassas ışık kontrolü.',
      en: '48V magnetic track rails, trimless recessed downlights, and precision linear architectural profiles.',
    },
    coverImage: ASSETS.blueprintTrack,
    editorialSpan: 'wide',
    seo: {
      slug: 'teknik-aydinlatma',
      metaTitle: 'Teknik Aydınlatma Sistemleri | Demirtaş Aydınlatma Samsun',
      metaDescription: 'Mimari projeler için 48V manyetik ray, lineer LED ve kamaşmasız gömme spot çözümleri.',
      imageAlt: '48V manyetik ray ve teknik aydınlatma kesit çizimi',
    },
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-aurelia-ring',
    sku: 'DA-AVZ-101',
    categoryId: 'cat-avize',
    name: { tr: 'Aurelia Üçlü Halka', en: 'Aurelia Triple Ring' },
    shortDescription: {
      tr: 'Üç kademeli fırçalanmış pirinç halkası ve kesintisiz opal difüzörü ile yemek masaları ve geniş oturma alanları için homojen, göz yormayan bir gün ışığı katmanı sunar.',
      en: 'A three-tier brushed brass ring suspension with continuous opal diffusers, delivering calm, glare-free illumination for dining rooms and open architectural living areas.',
    },
    coverImage: ASSETS.avizeBrassRing,
    galleryImages: [ASSETS.blueprintRing, ASSETS.heroChandelier],
    specs: {
      dimensions: 'Ø110 / Ø80 / Ø50 cm · H maks. 180 cm',
      material: { tr: 'Fırçalanmış Pirinç, Opal Polikarbonat', en: 'Brushed Brass, Opal Diffuser' },
      colorTemperature: '2700K — 3000K (CRI 95+)',
      socketOrLed: 'Entegre LED · 72W · DALI / Triac',
      mounting: { tr: 'Çelik Tel Askılı · Rozanslı', en: 'Aircraft Cable Suspended · Canopy' },
      ipRating: 'IP20',
    },
    featured: true,
    createdAt: '2026-02-10',
    seo: {
      slug: 'aurelia-uclu-halka',
      metaTitle: 'Aurelia Üçlü Halka | Demirtaş Aydınlatma Samsun',
      metaDescription: 'Fırçalanmış pirinç üçlü halka mimari avize. Özel ölçü ve proje talepleri için Samsun showroomumuzu ziyaret edin.',
      imageAlt: 'Aurelia Üçlü Halka pirinç avize',
    },
  },
  {
    id: 'prod-solare-alabaster',
    sku: 'DA-AVZ-104',
    categoryId: 'cat-avize',
    name: { tr: 'Solare Alabaster Galeri', en: 'Solare Alabaster Monument' },
    shortDescription: {
      tr: 'İç içe geçmiş yalın alabaster ve saten pirinç çemberlerin oluşturduğu anıtsal merkez aydınlatma. Doğal taşın damarlı dokusu her bir parçayı benzersiz kılar.',
      en: 'Interlocking satin brass and translucent alabaster rings forming a sculptural centerpiece. Natural veining in the stone renders each fixture uniquely luminous.',
    },
    coverImage: ASSETS.heroChandelier,
    galleryImages: [ASSETS.blueprintRing, ASSETS.avizeBrassRing],
    specs: {
      dimensions: 'Ø140 × H 95 cm (Özel ölçü üretilebilir)',
      material: { tr: 'İspanyol Alabaster Taşı, Saten Pirinç', en: 'Spanish Alabaster, Satin Brass' },
      colorTemperature: '2700K Sıcak Gün Işığı (CRI 97)',
      socketOrLed: 'Entegre LED · 96W · 0–10V / DALI',
      mounting: { tr: 'Ayarlanabilir Askı Sistemi', en: 'Adjustable Suspension System' },
      ipRating: 'IP20',
    },
    featured: true,
    createdAt: '2026-02-18',
    seo: {
      slug: 'solare-alabaster-galeri',
      metaTitle: 'Solare Alabaster Galeri | Demirtaş Aydınlatma Samsun',
      metaDescription: 'İspanyol alabaster taşından anıtsal mimari avize. Demirtaş Aydınlatma Samsun showroomunda inceleyin.',
      imageAlt: 'Solare Alabaster iç içe halkalı avize koyu antrasit showroom',
    },
  },
  {
    id: 'prod-vespera-cascade',
    sku: 'DA-GLR-201',
    categoryId: 'cat-galeri',
    name: { tr: 'Vespera Dikey Şelale', en: 'Vespera Vertical Cascade' },
    shortDescription: {
      tr: 'Çift katlı merdiven ve galeri boşlukları için tasarlanan çoklu pirinç tüp ve mat cam çubuk kompozisyonu. Kat yüksekliğine göre rozans ve sarkıt boyu özel kurgulanır.',
      en: 'Multi-drop brushed brass tubes and frosted glass rods conceived for double-height stairwells and atrium voids. Canopy geometry and drop heights are customized per site.',
    },
    coverImage: ASSETS.galeriAtrium,
    galleryImages: [ASSETS.blueprintAtrium],
    specs: {
      dimensions: 'Ø60 / Ø90 cm Rozans · H 250–650 cm',
      material: { tr: 'Masif Pirinç Tüp, Mat Borosilikat Cam', en: 'Solid Brass Tube, Frosted Borosilicate' },
      colorTemperature: '2700K (CRI 95+)',
      socketOrLed: 'Modüler G4 / Entegre LED · 24V',
      mounting: { tr: 'Gizli Tavan Ankrajlı Özel Rozans', en: 'Concealed Ceiling-Anchored Canopy' },
      ipRating: 'IP20',
    },
    featured: true,
    createdAt: '2026-03-02',
    seo: {
      slug: 'vespera-dikey-selale',
      metaTitle: 'Vespera Dikey Şelale | Demirtaş Aydınlatma Samsun',
      metaDescription: 'Galeri boşluğu ve merdiven kovası için dikey pirinç tüp sarkıt avize kompozisyonu.',
      imageAlt: 'Vespera dikey galeri boşluğu aydınlatması',
    },
  },
  {
    id: 'prod-monolith-sconce',
    sku: 'DA-APL-301',
    categoryId: 'cat-aplik',
    name: { tr: 'Monolith Alabaster Aplik', en: 'Monolith Alabaster Sconce' },
    shortDescription: {
      tr: 'Koyu bronz çelik konsol üzerinde yükselen honlanmış alabaster prizma. Duvar yüzeyine doğrudan değil, yumuşak ve katmanlı bir amber yansıma bırakır.',
      en: 'A honed alabaster monolith suspended within a dark bronze bracket, casting an understated warm amber halo softly across plaster or stone walls.',
    },
    coverImage: ASSETS.aplikAlabaster,
    galleryImages: [ASSETS.blueprintSconce],
    specs: {
      dimensions: 'G 8 × D 10 × Y 52 cm',
      material: { tr: 'Doğal Alabaster, Koyu Bronz Kaplama Pirinç', en: 'Natural Alabaster, Dark Bronze Brass' },
      colorTemperature: '2700K (CRI 95)',
      socketOrLed: 'Entegre LED · 12W · Dim Edilebilir',
      mounting: { tr: 'Gizli Duvar Bağlantısı (Yatay/Dikey)', en: 'Concealed Wall Mount (Vert./Horiz.)' },
      ipRating: 'IP20 (İsteğe bağlı IP44)',
    },
    featured: true,
    createdAt: '2026-03-05',
    seo: {
      slug: 'monolith-alabaster-aplik',
      metaTitle: 'Monolith Alabaster Aplik | Demirtaş Aydınlatma Samsun',
      metaDescription: 'Alabaster ve koyu bronz duvar apliği. Koridor, villa ve otel projeleri için zamansız tasarım.',
      imageAlt: 'Monolith alabaster dikey duvar apliği',
    },
  },
  {
    id: 'prod-arcadia-floor',
    sku: 'DA-LMB-401',
    categoryId: 'cat-lambader',
    name: { tr: 'Arcadia Konsol Lambader', en: 'Arcadia Cantilever Floor Lamp' },
    shortDescription: {
      tr: 'İnce bronz dikey gövde ile fırçalanmış pirinç konsol kolun dengesi. El üflemesi mat opal cam küre, okuma köşelerine sakin ve homojen bir ışık yayar.',
      en: 'A study in equilibrium between a slender dark bronze mast and a cantilevered brushed brass arm, topped with a mouth-blown opal glass sphere for serene reading light.',
    },
    coverImage: ASSETS.lambaderFloor,
    galleryImages: [ASSETS.blueprintFloor],
    specs: {
      dimensions: 'G 58 × Ø28 Taban × Y 164 cm',
      material: { tr: 'Koyu Bronz Metal, Pirinç, Opal Cam', en: 'Dark Bronze Steel, Brass, Opal Glass' },
      colorTemperature: '2700K',
      socketOrLed: 'E27 LED · Maks. 15W (Ayaktan Dimmer)',
      mounting: { tr: 'Serbest Duran · Ağırlıklı Taban', en: 'Freestanding · Weighted Base' },
      ipRating: 'IP20',
    },
    createdAt: '2026-03-11',
    seo: {
      slug: 'arcadia-konsol-lambader',
      metaTitle: 'Arcadia Konsol Lambader | Demirtaş Aydınlatma Samsun',
      metaDescription: 'Koyu bronz ve fırçalanmış pirinç konsol lambader. Sade İtalyan galeri formu.',
      imageAlt: 'Arcadia konsol kollu bronz ve opal cam lambader',
    },
  },
  {
    id: 'prod-pietra-table',
    sku: 'DA-ABJ-501',
    categoryId: 'cat-abajur',
    name: { tr: 'Pietra Traverten Abajur', en: 'Pietra Travertine Table Lamp' },
    shortDescription: {
      tr: 'Doğal gözenekli traverten taş silindir kaide ve el sıvama fırçalanmış pirinç kubbe. Aşağı yönlü kontrollü ışık, taş dokusunu akşam saatlerinde heykel gibi öne çıkarır.',
      en: 'Carved porous travertine cylinder paired with a spun brushed brass dome. Controlled downward illumination sculpts the natural stone texture during dusk hours.',
    },
    coverImage: ASSETS.abajurTravertine,
    galleryImages: [ASSETS.blueprintTable],
    specs: {
      dimensions: 'Ø22 × Y 32 cm',
      material: { tr: 'Masif Doğal Traverten, Fırçalanmış Pirinç', en: 'Solid Natural Travertine, Brushed Brass' },
      colorTemperature: '2400K — 2700K',
      socketOrLed: 'Entegre LED · 8W · Dokunmatik Dimmer',
      mounting: { tr: 'Masa Üstü · Kumaş Örgülü Kablo', en: 'Tabletop · Braided Fabric Cord' },
      ipRating: 'IP20',
    },
    featured: true,
    createdAt: '2026-03-14',
    seo: {
      slug: 'pietra-traverten-abajur',
      metaTitle: 'Pietra Traverten Abajur | Demirtaş Aydınlatma Samsun',
      metaDescription: 'Doğal traverten kaideli ve fırçalanmış pirinç kubbeli mimari abajur.',
      imageAlt: 'Pietra traverten ve pirinç masa lambası abajur',
    },
  },
  {
    id: 'prod-linea-track',
    sku: 'DA-TEK-601',
    categoryId: 'cat-teknik',
    name: { tr: 'Linea 48V Manyetik Ray Sistemi', en: 'Linea 48V Magnetic Track System' },
    shortDescription: {
      tr: 'Sıva altı (trimless), sıva üstü ve sarkıt uygulanabilen ultra ince alüminyum kanal. Lineer difüzör, dark-light spot ve açılı projektör modülleri aletsiz konumlandırılır.',
      en: 'Ultra-slim architectural aluminum profile for trimless recessed, surface, or suspended runs. Linear diffusers, dark-light spots, and gimbal projectors snap in tool-free.',
    },
    coverImage: ASSETS.blueprintTrack,
    galleryImages: [ASSETS.blueprintLinear, ASSETS.blueprintSpot],
    specs: {
      dimensions: 'G 26 × Y 52 mm · 100 / 200 / 300 cm Boy',
      material: { tr: 'Ekstrüde Alüminyum · Mat Siyah Eloksal', en: 'Extruded Aluminum · Matte Black Anodized' },
      colorTemperature: '2700K / 3000K / 4000K (CRI 92+)',
      socketOrLed: '48V DC Manyetik · DALI Uyumlu',
      mounting: { tr: 'Trimless Sıva Altı / Sıva Üstü / Sarkıt', en: 'Trimless Recessed / Surface / Suspended' },
      ipRating: 'IP20',
    },
    createdAt: '2026-03-19',
    seo: {
      slug: 'linea-48v-manyetik-ray-sistemi',
      metaTitle: 'Linea 48V Manyetik Ray Sistemi | Demirtaş Aydınlatma Samsun',
      metaDescription: 'Mimari projeler için 48V DC trimless manyetik ray ve modüler LED armatür sistemi.',
      imageAlt: 'Linea 48V manyetik ray teknik kesit çizimi',
    },
  },
  {
    id: 'prod-ombra-spot',
    sku: 'DA-TEK-604',
    categoryId: 'cat-teknik',
    name: { tr: 'Ombra Trimless Dark-Light Spot', en: 'Ombra Trimless Dark-Light Spot' },
    shortDescription: {
      tr: 'Derin optik yuvası sayesinde UGR<14 kamaşmasızlık sağlayan çerçevesiz gömme spot. Sanat eserlerini ve doğal yüzey dokularını yüksek renksel geriverimle vurgular.',
      en: 'Frameless recessed downlight with deep optical baffling delivering UGR<14 visual comfort. Accents artwork and architectural surfaces with high color fidelity.',
    },
    coverImage: ASSETS.blueprintSpot,
    galleryImages: [ASSETS.blueprintLinear],
    specs: {
      dimensions: 'Kesim Ø68 mm × Derinlik 85 mm',
      material: { tr: 'Alüminyum Enjeksiyon, Siyah Reflektör', en: 'Die-Cast Aluminum, Black Baffle' },
      colorTemperature: '2700K / 3000K (CRI 97 · R9>90)',
      socketOrLed: 'COB LED · 12W · 24° / 36° Lens',
      mounting: { tr: 'Alçıpan Çerçevesiz (Trimless)', en: 'Plaster-in Trimless Recessed' },
      ipRating: 'IP44 (Banyo/Islak Hacim Uygun)',
    },
    createdAt: '2026-03-22',
    seo: {
      slug: 'ombra-trimless-dark-light-spot',
      metaTitle: 'Ombra Trimless Dark-Light Spot | Demirtaş Aydınlatma Samsun',
      metaDescription: 'Kamaşmasız UGR<14 trimless gömme mimari spot armatürü. Samsun teknik aydınlatma.',
      imageAlt: 'Ombra trimless gömme spot teknik çizimi',
    },
  },
];

export const PROJECT_HIGHLIGHTS: ProjectHighlight[] = [
  {
    id: 'prj-atakum-villa',
    title: { tr: 'Atakum Yamaç Villası', en: 'Atakum Hillside Residence' },
    location: { tr: 'Atakum, Samsun', en: 'Atakum, Samsun' },
    category: { tr: 'Özel Konut & Galeri Boşluğu', en: 'Private Residence & Atrium' },
    year: '2026',
    description: {
      tr: 'Üç katlı merdiven boşluğu için özel boylandırılmış pirinç dikey sarkıt kompozisyonu ve tüm yaşam alanlarında 2700K trimless teknik ışık katmanı.',
      en: 'Custom-height brass vertical cascade for the triple-height stairwell, balanced with 2700K trimless architectural lighting throughout living zones.',
    },
    image: ASSETS.galeriAtrium,
  },
  {
    id: 'prj-ilkadim-showroom',
    title: { tr: 'Demirtaş Aydınlatma Galeri Mekanı', en: 'Demirtaş Aydınlatma Gallery Showroom' },
    location: { tr: 'İlkadım, Samsun', en: 'İlkadım, Samsun' },
    category: { tr: 'Showroom & Deneyim Alanı', en: 'Showroom & Experience Space' },
    year: '2025',
    description: {
      tr: 'Koyu antrasit sıva duvarlar ve masif ceviz nişler içinde, ışık renk sıcaklığının (2400K–4000K) doku üzerindeki etkisini canlı olarak deneyimleme olanağı.',
      en: 'Matte anthracite plaster walls and walnut niches crafted so architects and homeowners can experience light temperatures from 2400K to 4000K live.',
    },
    image: ASSETS.heroChandelier,
  },
  {
    id: 'prj-karadeniz-suite',
    title: { tr: 'Karadeniz Butik Süitler', en: 'Black Sea Boutique Suites' },
    location: { tr: 'Samsun Merkez', en: 'Samsun Central' },
    category: { tr: 'Konaklama & Lobi Aydınlatma', en: 'Hospitality & Lobby Lighting' },
    year: '2025',
    description: {
      tr: 'Süit başuçlarında Monolith alabaster aplikler ve dinlenme alanlarında traverten-pirinç masa lambaları ile dingin akşam atmosferi.',
      en: 'Monolith alabaster wall sconces framing suites alongside carved travertine table lamps establishing an intimate evening atmosphere.',
    },
    image: ASSETS.aplikAlabaster,
  },
];

export const UI_COPY: Record<
  Locale,
  {
    nav: {
      collections: string;
      projects: string;
      about: string;
      contact: string;
      admin: string;
    };
    hero: {
      kicker: string;
      headline: string;
      subheadline: string;
      cta: string;
      secondaryLink: string;
      scrollHint: string;
    };
    home: {
      categoriesTitle: string;
      categoriesIntro: string;
      viewAll: string;
      inspectCategory: string;
      projectsTitle: string;
      projectsBody: string;
      projectsCta: string;
      projectsList: string[];
      showroomKicker: string;
      showroomTitle: string;
      visitLabel: string;
      phoneLabel: string;
      hoursLabel: string;
      whatsappAction: string;
    };
    collection: {
      kicker: string;
      title: string;
      allLabel: string;
      productCountSuffix: string;
      emptyTitle: string;
      emptyBody: string;
      viewDetail: string;
      resetFilter: string;
    };
    detail: {
      backToCollection: string;
      specsTitle: string;
      skuLabel: string;
      categoryLabel: string;
      dimensionsLabel: string;
      materialLabel: string;
      kelvinLabel: string;
      socketLabel: string;
      mountingLabel: string;
      ipLabel: string;
      whatsappCta: string;
      showroomNote: string;
      relatedTitle: string;
      drawingCaption: string;
      photoCaption: string;
      notFoundTitle: string;
      notFoundBody: string;
    };
    projectsPage: {
      kicker: string;
      title: string;
      intro: string;
      consultTitle: string;
      consultBody: string;
      consultCta: string;
    };
    aboutPage: {
      kicker: string;
      title: string;
      intro: string;
      paragraphs: string[];
      principlesTitle: string;
      principles: Array<{ title: string; body: string }>;
    };
    contactPage: {
      kicker: string;
      title: string;
      intro: string;
      addressHeading: string;
      phoneHeading: string;
      hoursHeading: string;
      directionsNote: string;
      whatsappCta: string;
      callCta: string;
    };
    footer: {
      brandBlurb: string;
      colNav: string;
      colShowroom: string;
      colHours: string;
      rights: string;
      managementLink: string;
    };
  }
> = {
  tr: {
    nav: {
      collections: 'Koleksiyonlar',
      projects: 'Projeler',
      about: 'Hakkımızda',
      contact: 'İletişim',
      admin: 'Yönetim',
    },
    hero: {
      kicker: 'Mimari Aydınlatma Galerisi · Samsun',
      headline: 'Işığın mimariyle buluştuğu sessiz denge.',
      subheadline:
        'Doğal alabaster, fırçalanmış pirinç ve hassas teknik sistemlerle mekânın ruhunu tanımlayan zamansız armatürler.',
      cta: 'Koleksiyonu Keşfet',
      secondaryLink: 'Proje Çözümleri',
      scrollHint: 'Seçki',
    },
    home: {
      categoriesTitle: 'Koleksiyon Kategorileri',
      categoriesIntro:
        'Showroomumuzda sergilenen her aile, yüzey dokusunu ve mimari oranı koruyacak şekilde seçilir.',
      viewAll: 'Tüm Koleksiyonu Gör',
      inspectCategory: 'İncele',
      projectsTitle: 'Proje & Mimari Çözümler',
      projectsBody:
        'Konut, villa, otel ve ticari mekânlarda mimarlar ve iç mimarlarla birlikte çalışıyor; galeri boşluğu özel üretiminden 48V teknik aydınlatma planlamasına kadar uçtan uca destek veriyoruz.',
      projectsCta: 'Projeleri İncele',
      projectsList: [
        'Galeri boşluğu için özel boy ve rozans üretimi',
        'Işık rengi (Kelvin) ve DALI/dimmer senaryo planlaması',
        'Samsun İlkadım showroomda canlı doku ve numune sunumu',
      ],
      showroomKicker: 'Showroom',
      showroomTitle: 'İlkadım galerimizde ışığı yerinde deneyimleyin.',
      visitLabel: 'Adres',
      phoneLabel: 'Telefon / WhatsApp',
      hoursLabel: 'Ziyaret Saatleri',
      whatsappAction: 'WhatsApp ile Ulaşın',
    },
    collection: {
      kicker: 'Katalog',
      title: 'Aydınlatma Koleksiyonu',
      allLabel: 'Tümü',
      productCountSuffix: 'model',
      emptyTitle: 'Bu kategoride henüz model bulunmuyor.',
      emptyBody: 'Diğer koleksiyonlara göz atabilir veya yönetim panelinden yeni ürün ekleyebilirsiniz.',
      viewDetail: 'Detay',
      resetFilter: 'Tüm Modelleri Göster',
    },
    detail: {
      backToCollection: 'Koleksiyona Dön',
      specsTitle: 'Teknik Özellikler',
      skuLabel: 'Ürün Kodu',
      categoryLabel: 'Kategori',
      dimensionsLabel: 'Ölçüler',
      materialLabel: 'Materyal',
      kelvinLabel: 'Işık Rengi / Kelvin',
      socketLabel: 'Duy / LED Tipi',
      mountingLabel: 'Montaj',
      ipLabel: 'Koruma Sınıfı',
      whatsappCta: 'Teklif ve Bilgi Al (WhatsApp)',
      showroomNote:
        'Özel ölçü, kaplama veya proje bazlı toplu talepleriniz için WhatsApp hattımızdan veya İlkadım showroomumuzdan doğrudan bilgi alabilirsiniz.',
      relatedTitle: 'Benzer Koleksiyon Parçaları',
      drawingCaption: 'Teknik Kesit',
      photoCaption: 'Galeri Görünümü',
      notFoundTitle: 'Ürün bulunamadı',
      notFoundBody: 'Aradığınız model kaldırılmış veya bağlantı adresi değişmiş olabilir.',
    },
    projectsPage: {
      kicker: 'Referans & Uygulama',
      title: 'Proje & Mimari Çözümler',
      intro:
        'Her mekân kendi tavan yüksekliğine, doğal ışık açısına ve yüzey malzemesine göre özgün bir aydınlatma senaryosu gerektirir.',
      consultTitle: 'Projeniz için birlikte çalışalım',
      consultBody:
        'Mimari çizim veya mekân fotoğraflarınızı paylaşın; doğru Kelvin değeri, sarkıt oranı ve teknik donanım önerimizi hazırlayalım.',
      consultCta: 'Proje Danışmanlığı (WhatsApp)',
    },
    aboutPage: {
      kicker: 'Hakkımızda',
      title: 'Samsun’un kalbinde dingin bir ışık galerisi.',
      intro:
        'Demirtaş Aydınlatma, gösterişli kalabalıktan uzak duran, her bir armatürü malzeme dürüstlüğü ve ışık kalitesi üzerinden seçen bir mimari aydınlatma galerisidir.',
      paragraphs: [
        'İlkadım, Pazar Mahallesi’ndeki showroomumuz; koyu antrasit duvarları, sıcak ceviz nişleri ve gün ışığına yakın 2700K atmosferiyle gerçek bir yaşam alanındaki ışık davranışını gözlemlemeniz için tasarlandı.',
        'Fırçalanmış pirinç, doğal alabaster, traverten ve kamaşmasız 48V teknik sistemleri aynı çatı altında buluşturarak hem bireysel yaşam alanlarına hem de profesyonel mimarlık ofislerine uzun ömürlü çözümler sunuyoruz.',
      ],
      principlesTitle: 'Yaklaşımımız',
      principles: [
        {
          title: 'Malzeme Dürüstlüğü',
          body: 'Gerçek taş, işlenmiş pirinç ve yüksek renksel geriverimli (CRI 92–97) optik bileşenler.',
        },
        {
          title: 'Sakin Işık Kalitesi',
          body: 'Gözü yormayan, mekândaki ahşap ve taş dokularını derinleştiren sıcak katmanlar.',
        },
        {
          title: 'Proje Desteği',
          body: 'Ölçüye özel galeri boşluğu üretimi ve montaj öncesi teknik yönlendirme.',
        },
      ],
    },
    contactPage: {
      kicker: 'İletişim & Ziyaret',
      title: 'Showroomumuzu ziyaret edin.',
      intro:
        'Koleksiyondaki ürünleri yakından incelemek, taş ve metal yüzey numunelerini görmek veya projeniz hakkında görüşmek için galerimize bekleriz.',
      addressHeading: 'Showroom Adresi',
      phoneHeading: 'Telefon & WhatsApp',
      hoursHeading: 'Çalışma Saatleri',
      directionsNote: 'İlkadım merkezde, Pazar Mahallesi konumunda.',
      whatsappCta: 'WhatsApp ile Yazın',
      callCta: 'Telefonla Arayın',
    },
    footer: {
      brandBlurb: 'Mimari aydınlatma showroom ve seçkin armatür galerisi.',
      colNav: 'Menü',
      colShowroom: 'Showroom',
      colHours: 'Ziyaret Saatleri',
      rights: '© 2026 Demirtaş Aydınlatma. Tüm hakları saklıdır.',
      managementLink: 'Yönetim',
    },
  },
  en: {
    nav: {
      collections: 'Collections',
      projects: 'Projects',
      about: 'About',
      contact: 'Contact',
      admin: 'Admin',
    },
    hero: {
      kicker: 'Architectural Lighting Gallery · Samsun',
      headline: 'The quiet equilibrium of light and architecture.',
      subheadline:
        'Timeless luminaires shaped from natural alabaster, brushed brass, and precision technical optics.',
      cta: 'Explore Collection',
      secondaryLink: 'Project Solutions',
      scrollHint: 'Selection',
    },
    home: {
      categoriesTitle: 'Collection Categories',
      categoriesIntro:
        'Every family exhibited in our showroom is curated for material honesty and architectural proportion.',
      viewAll: 'View Full Collection',
      inspectCategory: 'Explore',
      projectsTitle: 'Projects & Architectural Solutions',
      projectsBody:
        'We collaborate with architects and interior designers across residences, villas, hotels, and commercial spaces—supporting bespoke double-height voids through 48V technical planning.',
      projectsCta: 'Explore Projects',
      projectsList: [
        'Custom drop lengths and canopy engineering for tall atriums',
        'Color temperature (Kelvin) and DALI/dimming scene planning',
        'Live material and illumination consultation in our İlkadım gallery',
      ],
      showroomKicker: 'Showroom',
      showroomTitle: 'Experience the collection live in our İlkadım gallery.',
      visitLabel: 'Address',
      phoneLabel: 'Phone / WhatsApp',
      hoursLabel: 'Opening Hours',
      whatsappAction: 'Contact via WhatsApp',
    },
    collection: {
      kicker: 'Catalog',
      title: 'Lighting Collection',
      allLabel: 'All',
      productCountSuffix: 'models',
      emptyTitle: 'No models in this category yet.',
      emptyBody: 'Browse other collections or add a new luminaire from the administration panel.',
      viewDetail: 'Details',
      resetFilter: 'Show All Models',
    },
    detail: {
      backToCollection: 'Back to Collection',
      specsTitle: 'Technical Specifications',
      skuLabel: 'Product Code',
      categoryLabel: 'Category',
      dimensionsLabel: 'Dimensions',
      materialLabel: 'Material',
      kelvinLabel: 'Color Temp / Kelvin',
      socketLabel: 'Socket / LED Type',
      mountingLabel: 'Mounting',
      ipLabel: 'Ingress Protection',
      whatsappCta: 'Request Quote & Info (WhatsApp)',
      showroomNote:
        'For custom dimensions, bespoke finishes, or project quantities, reach out directly via WhatsApp or visit our İlkadım showroom.',
      relatedTitle: 'Related Pieces',
      drawingCaption: 'Technical Elevation',
      photoCaption: 'Gallery View',
      notFoundTitle: 'Product not found',
      notFoundBody: 'The luminaire you are looking for may have been removed or moved.',
    },
    projectsPage: {
      kicker: 'Case Studies & Applications',
      title: 'Projects & Architectural Solutions',
      intro:
        'Each interior demands a tailored lighting narrative shaped around ceiling volume, daylight exposure, and material texture.',
      consultTitle: 'Collaborate on your project',
      consultBody:
        'Share floor plans or interior photographs and we will prepare tailored Kelvin, proportion, and fixture recommendations.',
      consultCta: 'Project Consultation (WhatsApp)',
    },
    aboutPage: {
      kicker: 'About',
      title: 'A serene gallery of architectural light in Samsun.',
      intro:
        'Demirtaş Aydınlatma rejects crowded retail display in favor of calm architectural curation focused on material integrity and visual comfort.',
      paragraphs: [
        'Our showroom in Pazar, İlkadım pairs matte anthracite plaster walls with warm walnut alcoves and 2700K daylight ambiance so you can observe how light behaves on natural stone and timber.',
        'Bringing brushed brass, Spanish alabaster, solid travertine, and glare-free 48V technical systems together under one roof, we serve both private residences and architectural practices.',
      ],
      principlesTitle: 'Our Principles',
      principles: [
        {
          title: 'Material Honesty',
          body: 'Solid stone, machined brass, and high-CRI (92–97) optical components built to endure.',
        },
        {
          title: 'Visual Calm',
          body: 'Restrained warm illumination that deepens natural textures without harsh glare.',
        },
        {
          title: 'Project Guidance',
          body: 'Custom atrium sizing and technical specification assistance before installation.',
        },
      ],
    },
    contactPage: {
      kicker: 'Contact & Visit',
      title: 'Visit our showroom.',
      intro:
        'We welcome you to inspect luminaires in person, compare stone and brass finishes, or review your upcoming architectural project.',
      addressHeading: 'Showroom Address',
      phoneHeading: 'Phone & WhatsApp',
      hoursHeading: 'Opening Hours',
      directionsNote: 'Located in Pazar Mahallesi, central İlkadım.',
      whatsappCta: 'Message on WhatsApp',
      callCta: 'Call Showroom',
    },
    footer: {
      brandBlurb: 'Architectural lighting showroom and curated luminaire gallery.',
      colNav: 'Menu',
      colShowroom: 'Showroom',
      colHours: 'Hours',
      rights: '© 2026 Demirtaş Aydınlatma. All rights reserved.',
      managementLink: 'Admin',
    },
  },
};
