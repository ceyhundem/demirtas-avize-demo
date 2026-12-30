import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Category, Locale, Product } from '../types/catalog';

interface HouseLightingNavigatorProps {
  categories: Category[];
  products?: Product[];
  activeCategorySlug: string | null;
  locale: Locale;
  onSelectCategory: (slug: string | null) => void;
}

/* ======================================================================== */
/* Architectural 3D Isometric Projection Helper                             */
/* Low-horizon volumetric angle (~20° pitch) maximizes interior clarity,    */
/* vertical chandelier drop presence, and wide showroom viewport framing.   */
/* ======================================================================== */
const OX = 468;
const OY = 282;
const COS = 0.935;
const SIN = 0.325;

type Vec3 = [number, number, number];
type Pt = [number, number];

function iso(x: number, y: number, z: number): Pt {
  return [OX + (x - y) * COS, OY + (x + y) * SIN - z];
}

function pts(coords: Vec3[]): string {
  return coords
    .map(([x, y, z]) => {
      const [px, py] = iso(x, y, z);
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');
}

function ptAttr(x: number, y: number, z: number) {
  const [px, py] = iso(x, y, z);
  return { x: px, y: py };
}

/** Draw an axis-aligned 3D cuboid with independently shaded top, front-left, and front-right faces. */
interface IsoBoxProps {
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
  topFill: string;
  leftFill: string; // face at y + dy
  rightFill: string; // face at x + dx
  stroke?: string;
  strokeWidth?: number;
  strokeOpacity?: number;
  className?: string;
}

const IsoBox: React.FC<IsoBoxProps> = ({
  x,
  y,
  z,
  dx,
  dy,
  dz,
  topFill,
  leftFill,
  rightFill,
  stroke = 'rgba(255,255,255,0.06)',
  strokeWidth = 0.7,
  strokeOpacity = 1,
  className,
}) => (
  <g className={className}>
    {/* Front-left face (y + dy) */}
    <polygon
      points={pts([
        [x, y + dy, z],
        [x + dx, y + dy, z],
        [x + dx, y + dy, z + dz],
        [x, y + dy, z + dz],
      ])}
      fill={leftFill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeOpacity={strokeOpacity}
    />
    {/* Front-right face (x + dx) */}
    <polygon
      points={pts([
        [x + dx, y, z],
        [x + dx, y + dy, z],
        [x + dx, y + dy, z + dz],
        [x + dx, y, z + dz],
      ])}
      fill={rightFill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeOpacity={strokeOpacity}
    />
    {/* Top face (z + dz) */}
    <polygon
      points={pts([
        [x, y, z + dz],
        [x + dx, y, z + dz],
        [x + dx, y + dy, z + dz],
        [x, y + dy, z + dz],
      ])}
      fill={topFill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeOpacity={strokeOpacity}
    />
  </g>
);

const VIEW_W = 1160;
const VIEW_H = 576;

interface FixtureAnchor {
  slug: string;
  coord: Vec3;
  elbow: Pt;
  labelEnd: Pt;
  align: 'start' | 'end';
}

const FIXTURE_ANCHORS: FixtureAnchor[] = [
  {
    slug: 'galeri-boslugu',
    coord: [106, 112, 244],
    elbow: [255, 72],
    labelEnd: [212, 72],
    align: 'end',
  },
  {
    slug: 'teknik-aydinlatma',
    coord: [284, 34, 240],
    elbow: [776, 68],
    labelEnd: [802, 68],
    align: 'start',
  },
  {
    slug: 'aplik',
    coord: [438, 12, 186],
    elbow: [962, 212],
    labelEnd: [986, 212],
    align: 'start',
  },
  {
    slug: 'avize',
    coord: [272, 124, 86],
    elbow: [328, 492],
    labelEnd: [298, 492],
    align: 'end',
  },
  {
    slug: 'lambader',
    coord: [392, 178, 86],
    elbow: [856, 526],
    labelEnd: [880, 526],
    align: 'start',
  },
  {
    slug: 'abajur',
    coord: [462, 62, 72],
    elbow: [962, 358],
    labelEnd: [986, 358],
    align: 'start',
  },
];

const FALLBACK_LABELS: Record<string, { tr: string; en: string }> = {
  avize: { tr: 'Avize', en: 'Chandeliers' },
  'galeri-boslugu': { tr: 'Galeri Boşluğu', en: 'Double-Height Voids' },
  aplik: { tr: 'Aplik', en: 'Wall Sconces' },
  lambader: { tr: 'Lambader', en: 'Floor Lamps' },
  abajur: { tr: 'Abajur', en: 'Table Lamps' },
  'teknik-aydinlatma': { tr: 'Teknik Aydınlatma', en: 'Technical Lighting' },
};

export const HouseLightingNavigator: React.FC<HouseLightingNavigatorProps> = ({
  categories,
  products = [],
  activeCategorySlug,
  locale,
  onSelectCategory,
}) => {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const normalizedActive =
    activeCategorySlug && activeCategorySlug !== 'all' ? activeCategorySlug : null;

  const productCountsBySlug = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cat of categories) {
      map[cat.seo.slug] = products.filter((p) => p.categoryId === cat.id).length;
    }
    return map;
  }, [categories, products]);

  const getLabel = (slug: string): string => {
    const found = categories.find((c) => c.seo.slug === slug);
    if (found) return found.name[locale];
    return FALLBACK_LABELS[slug]?.[locale] ?? slug;
  };

  const getCountLabel = (slug: string): string => {
    const count = productCountsBySlug[slug] ?? 0;
    if (locale === 'tr') return `${count} model`;
    return `${count} ${count === 1 ? 'model' : 'models'}`;
  };

  const focusedSlug = hoveredSlug ?? normalizedActive;
  const isFixtureLit = (slug: string) =>
    hoveredSlug === slug || normalizedActive === slug;
  const hasFocus = Boolean(focusedSlug);

  const handleFixtureKeyDown = (
    event: React.KeyboardEvent<SVGGElement>,
    slug: string
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectCategory(slug);
    }
  };

  const activeLabel = normalizedActive
    ? getLabel(normalizedActive)
    : locale === 'tr'
      ? 'Tüm Koleksiyon'
      : 'All Collections';

  // Anchor coordinates for lighting graphics
  const atriumCenter = ptAttr(106, 112, 236);
  const trackStart = ptAttr(212, 34, 240);
  const trackEnd = ptAttr(358, 34, 240);
  const sconcePt = ptAttr(438, 12, 186);
  const avizeCenter = ptAttr(272, 124, 124);
  const floorLampBase = ptAttr(414, 178, 0);
  const floorLampTop = ptAttr(414, 178, 102);
  const floorLampHead = ptAttr(392, 178, 86);
  const abajurBase = ptAttr(462, 62, 36);

  return (
    <div
      data-testid="house-navigator"
      className="mt-10 overflow-hidden border border-[#1C1D1F]/16 bg-[#171614]"
    >
      {/* Interactive 3D Isometric Cutaway Stage */}
      <div className="relative w-full overflow-hidden bg-gradient-to-b from-[#211F1D] via-[#1B1A18] to-[#141312]">
        {/* Ambient architectural backdrop vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 52% 48%, rgba(201,162,94,0.10) 0%, rgba(20,19,18,0) 72%)',
          }}
        />

        {/* Minimalist Gallery Stage Header */}
        <div className="relative z-10 flex items-center justify-between gap-4 border-b border-white/[0.08] px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.04em] text-[#EDEBE6]/82">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9A25E] shadow-[0_0_8px_rgba(201,162,94,0.85)]" />
            <span>
              {locale === 'tr'
                ? 'Keşfetmek istediğiniz armatüre tıklayın'
                : 'Click any fixture to explore'}
            </span>
          </div>
          <span className="hidden text-[10px] tracking-[0.18em] text-[#C9A25E]/80 sm:inline whitespace-nowrap">
            {locale === 'tr' ? 'İZOMETRİK KESİT' : 'ISOMETRIC CUTAWAY'}
          </span>
        </div>

        {/* SVG Stage */}
        <div className="relative mx-auto w-full max-w-[1200px]">
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            role="group"
            aria-label={
              locale === 'tr'
                ? 'İnteraktif 3B izometrik mimari ev kesiti kategori filtresi'
                : 'Interactive 3D isometric architectural house cutaway category filter'
            }
            className="block h-auto w-full select-none"
          >
            <defs>
              {/* Soft ground cast shadow */}
              <radialGradient id="isoGroundShadow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#070706" stopOpacity="0.82" />
                <stop offset="68%" stopColor="#0B0A09" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#0B0A09" stopOpacity="0" />
              </radialGradient>

              {/* Architectural concrete walls */}
              <linearGradient id="isoWallLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4A453F" />
                <stop offset="55%" stopColor="#3B3732" />
                <stop offset="100%" stopColor="#2F2C28" />
              </linearGradient>

              <linearGradient id="isoWallRight" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#5C564E" />
                <stop offset="52%" stopColor="#48433D" />
                <stop offset="100%" stopColor="#37332E" />
              </linearGradient>

              <linearGradient id="isoWallCutTop" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7A7368" />
                <stop offset="100%" stopColor="#5D574F" />
              </linearGradient>

              {/* Warm European Oak Wood Floors */}
              <linearGradient id="isoOakFloor" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7D6449" />
                <stop offset="48%" stopColor="#654F38" />
                <stop offset="100%" stopColor="#4B3A29" />
              </linearGradient>

              <linearGradient id="isoOakFloorUpper" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#886E52" />
                <stop offset="55%" stopColor="#6C553E" />
                <stop offset="100%" stopColor="#52402E" />
              </linearGradient>

              {/* Travertine & Dark Basalt Plinth */}
              <linearGradient id="isoPlinthTop" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#35322E" />
                <stop offset="100%" stopColor="#262421" />
              </linearGradient>

              {/* Warm Volumetric Light Gradients */}
              <radialGradient id="isoWarmHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE7AE" stopOpacity="0.92" />
                <stop offset="32%" stopColor="#F0BD68" stopOpacity="0.5" />
                <stop offset="68%" stopColor="#C9A25E" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#C9A25E" stopOpacity="0" />
              </radialGradient>

              <radialGradient id="isoFloorPool" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE4A3" stopOpacity="0.65" />
                <stop offset="45%" stopColor="#DDA94F" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#C9A25E" stopOpacity="0" />
              </radialGradient>

              <linearGradient id="isoVolCone" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFE7AD" stopOpacity="0.72" />
                <stop offset="45%" stopColor="#E6B65C" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#C9A25E" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="isoSconceWashUp" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#FFE4A0" stopOpacity="0.82" />
                <stop offset="50%" stopColor="#DFAF5A" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#C9A25E" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="isoSconceWashDown" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFE4A0" stopOpacity="0.82" />
                <stop offset="50%" stopColor="#DFAF5A" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#C9A25E" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="isoBrassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5D999" />
                <stop offset="52%" stopColor="#C9A25E" />
                <stop offset="100%" stopColor="#8E6F3A" />
              </linearGradient>

              <linearGradient id="isoGlassRail" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#EDEBE6" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#EDEBE6" stopOpacity="0.06" />
              </linearGradient>

              {/* Soft blur for realistic architectural light wash */}
              <filter id="isoSoftBlur" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="8" />
              </filter>

              <filter id="isoGlowBlur" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="16" />
              </filter>

              {/* Subtle architectural floor plank pattern */}
              <pattern
                id="isoWoodGrain"
                width="26"
                height="16"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(19)"
              >
                <line x1="0" y1="8" x2="26" y2="8" stroke="rgba(28,20,12,0.18)" strokeWidth="0.9" />
              </pattern>
            </defs>

            {/* ==================== GROUND SHADOW & SUBTLE GRID ==================== */}
            <ellipse
              cx={OX + 115}
              cy={OY + 150}
              rx="410"
              ry="135"
              fill="url(#isoGroundShadow)"
            />

            {/* Subtle architectural reference hairlines extending around plinth */}
            <g opacity="0.14" stroke="#EDEBE6" strokeWidth="0.6">
              <line x1={iso(-80, 260, -20)[0]} y1={iso(-80, 260, -20)[1]} x2={iso(610, 260, -20)[0]} y2={iso(610, 260, -20)[1]} />
              <line x1={iso(560, -60, -20)[0]} y1={iso(560, -60, -20)[1]} x2={iso(560, 320, -20)[0]} y2={iso(560, 320, -20)[1]} />
            </g>

            {/* ==================== MAIN ARCHITECTURAL SHELL ==================== */}
            <g
              className="transition-all duration-500"
              style={{
                opacity: hasFocus ? 0.78 : 0.94,
                filter: hasFocus ? 'brightness(0.84)' : 'brightness(0.96)',
              }}
            >
              {/* Thick Basalt Foundation Plinth */}
              <IsoBox
                x={-22}
                y={-22}
                z={-20}
                dx={562}
                dy={282}
                dz={20}
                topFill="url(#isoPlinthTop)"
                leftFill="#1B1917"
                rightFill="#252320"
                stroke="rgba(255,255,255,0.08)"
              />

              {/* Ground Floor Warm Oak Slab */}
              <polygon
                points={pts([
                  [0, 0, 0],
                  [520, 0, 0],
                  [520, 240, 0],
                  [0, 240, 0],
                ])}
                fill="url(#isoOakFloor)"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="0.8"
              />
              <polygon
                points={pts([
                  [0, 0, 0],
                  [520, 0, 0],
                  [520, 240, 0],
                  [0, 240, 0],
                ])}
                fill="url(#isoWoodGrain)"
              />

              {/* Back-Right Architectural Concrete Wall (y = -18..0, full length x = -18..520) */}
              <IsoBox
                x={-18}
                y={-18}
                z={0}
                dx={538}
                dy={18}
                dz={246}
                topFill="url(#isoWallCutTop)"
                leftFill="url(#isoWallRight)"
                rightFill="#2C2925"
                stroke="rgba(255,255,255,0.1)"
              />

              {/* Back-Left Architectural Concrete Wall (x = -18..0, full depth y = 0..240) */}
              <IsoBox
                x={-18}
                y={0}
                z={0}
                dx={18}
                dy={240}
                dz={246}
                topFill="url(#isoWallCutTop)"
                leftFill="#272421"
                rightFill="url(#isoWallLeft)"
                stroke="rgba(255,255,255,0.1)"
              />

              {/* Double-Height Recessed Daylight Skylight Window on Back-Left Wall */}
              <polygon
                points={pts([
                  [1, 34, 46],
                  [1, 134, 46],
                  [1, 134, 214],
                  [1, 34, 214],
                ])}
                fill="#1D2229"
                stroke="#6C665E"
                strokeWidth="1.2"
              />
              <line x1={iso(1, 84, 46)[0]} y1={iso(1, 84, 46)[1]} x2={iso(1, 84, 214)[0]} y2={iso(1, 84, 214)[1]} stroke="#4F4B44" strokeWidth="1.4" />
              <line x1={iso(1, 34, 130)[0]} y1={iso(1, 34, 130)[1]} x2={iso(1, 134, 130)[0]} y2={iso(1, 134, 130)[1]} stroke="#4F4B44" strokeWidth="1.2" />

              {/* Subtle Architectural Wood Slats Accent on Ground Dining Wall */}
              {Array.from({ length: 12 }).map((_, i) => {
                const wx = 198 + i * 10;
                const b = iso(wx, 1, 0);
                const t = iso(wx, 1, 124);
                return (
                  <line
                    key={`slat-${i}`}
                    x1={b[0]}
                    y1={b[1]}
                    x2={t[0]}
                    y2={t[1]}
                    stroke="#694E35"
                    strokeWidth="2.4"
                    strokeOpacity="0.55"
                  />
                );
              })}

              {/* Mezzanine Divider Wall Slice (Separates Upper Gallery & Sconce Alcove) */}
              <IsoBox
                x={392}
                y={0}
                z={128}
                dx={8}
                dy={120}
                dz={118}
                topFill="url(#isoWallCutTop)"
                leftFill="#302C28"
                rightFill="#514B43"
                stroke="rgba(255,255,255,0.08)"
              />

              {/* Gallery Framed Artworks under Magnetic Track Rail */}
              {[
                { x: 214, w: 40, h: 48, z: 162, fill: '#2B2825' },
                { x: 268, w: 46, h: 52, z: 160, fill: '#352D26' },
                { x: 328, w: 38, h: 44, z: 164, fill: '#26292B' },
              ].map((art, i) => (
                <g key={`art-${i}`}>
                  <polygon
                    points={pts([
                      [art.x, 1, art.z],
                      [art.x + art.w, 1, art.z],
                      [art.x + art.w, 1, art.z + art.h],
                      [art.x, 1, art.z + art.h],
                    ])}
                    fill={art.fill}
                    stroke="#C9A25E"
                    strokeWidth="0.9"
                    strokeOpacity="0.45"
                  />
                  <polygon
                    points={pts([
                      [art.x + 6, 1, art.z + 7],
                      [art.x + art.w - 6, 1, art.z + 7],
                      [art.x + art.w - 6, 1, art.z + art.h - 7],
                      [art.x + 6, 1, art.z + art.h - 7],
                    ])}
                    fill="#EDEBE6"
                    fillOpacity="0.08"
                  />
                </g>
              ))}

              {/* ==================== CANTILEVERED WALNUT STAIRCASE (Left Atrium) ==================== */}
              <g>
                {Array.from({ length: 8 }).map((_, idx) => {
                  const sx = 2 + idx * 21;
                  const sz = 14 + idx * 14.5;
                  return (
                    <IsoBox
                      key={`stair-${idx}`}
                      x={sx}
                      y={16}
                      z={sz}
                      dx={28}
                      dy={62}
                      dz={6}
                      topFill="#826549"
                      leftFill="#523E2B"
                      rightFill="#3E2F21"
                      stroke="rgba(255,255,255,0.06)"
                    />
                  );
                })}
              </g>

              {/* ==================== MEZZANINE FLOOR SLAB (Open Atrium Left) ==================== */}
              <IsoBox
                x={186}
                y={0}
                z={120}
                dx={334}
                dy={196}
                dz={10}
                topFill="url(#isoOakFloorUpper)"
                leftFill="#2A2724"
                rightFill="#383430"
                stroke="rgba(255,255,255,0.12)"
              />
              {/* Wood plank grain on mezzanine */}
              <polygon
                points={pts([
                  [186, 0, 130],
                  [520, 0, 130],
                  [520, 196, 130],
                  [186, 196, 130],
                ])}
                fill="url(#isoWoodGrain)"
                opacity="0.7"
              />

              {/* Glass Balustrade along Mezzanine Atrium Edge */}
              <polygon
                points={pts([
                  [186, 80, 130],
                  [186, 196, 130],
                  [186, 196, 162],
                  [186, 80, 162],
                ])}
                fill="url(#isoGlassRail)"
                stroke="#EDEBE6"
                strokeOpacity="0.32"
                strokeWidth="0.9"
              />
              {/* Brass Handrail Cap */}
              <line
                x1={iso(186, 80, 162)[0]}
                y1={iso(186, 80, 162)[1]}
                x2={iso(186, 196, 162)[0]}
                y2={iso(186, 196, 162)[1]}
                stroke="#C9A25E"
                strokeOpacity="0.7"
                strokeWidth="1.4"
              />

              {/* Partial Overhead Cutaway Ceiling Canopy (Upper Zone) */}
              <IsoBox
                x={-18}
                y={-18}
                z={246}
                dx={538}
                dy={112}
                dz={8}
                topFill="#3A3631"
                leftFill="#23211E"
                rightFill="#2D2A26"
                stroke="rgba(255,255,255,0.1)"
              />
              {/* Skylight Cut Frame above Atrium */}
              <polygon
                points={pts([
                  [34, 18, 254.2],
                  [172, 18, 254.2],
                  [172, 82, 254.2],
                  [34, 82, 254.2],
                ])}
                fill="#222B35"
                fillOpacity="0.55"
                stroke="#C9A25E"
                strokeOpacity="0.5"
                strokeWidth="1"
              />

              {/* ==================== SCULPTED FURNITURE ==================== */}
              {/* Ground Area Rug under Dining Table */}
              <polygon
                points={pts([
                  [198, 72, 0.8],
                  [354, 72, 0.8],
                  [354, 212, 0.8],
                  [198, 212, 0.8],
                ])}
                fill="#35312C"
                stroke="rgba(201,162,94,0.18)"
                strokeWidth="0.8"
              />

              {/* Dining Chairs (Back & Front) */}
              <IsoBox x={232} y={96} z={0} dx={22} dy={22} dz={22} topFill="#584C3F" leftFill="#3D342B" rightFill="#493E34" />
              <IsoBox x={286} y={96} z={0} dx={22} dy={22} dz={22} topFill="#584C3F" leftFill="#3D342B" rightFill="#493E34" />
              {/* Architectural Dining Table */}
              <IsoBox x={236} y={134} z={0} dx={10} dy={10} dz={32} topFill="#2B2825" leftFill="#1E1C1A" rightFill="#252220" />
              <IsoBox x={302} y={134} z={0} dx={10} dy={10} dz={32} topFill="#2B2825" leftFill="#1E1C1A" rightFill="#252220" />
              <IsoBox
                x={216}
                y={122}
                z={32}
                dx={116}
                dy={48}
                dz={6}
                topFill="#9A8368"
                leftFill="#635240"
                rightFill="#76634D"
                stroke="rgba(255,255,255,0.14)"
              />
              {/* Front Dining Chairs */}
              <IsoBox x={234} y={178} z={0} dx={22} dy={20} dz={22} topFill="#635547" leftFill="#41372D" rightFill="#504438" />
              <IsoBox x={288} y={178} z={0} dx={22} dy={20} dz={22} topFill="#635547" leftFill="#41372D" rightFill="#504438" />

              {/* Modern Sculpted Lounge Armchair (Lower Right near Lambader) */}
              <g>
                <IsoBox x={378} y={168} z={0} dx={42} dy={40} dz={16} topFill="#857B6E" leftFill="#585149" rightFill="#6C645A" />
                <IsoBox x={378} y={168} z={16} dx={42} dy={11} dz={24} topFill="#968B7D" leftFill="#645C53" rightFill="#786F64" />
                <IsoBox x={378} y={179} z={16} dx={9} dy={29} dz={14} topFill="#8B8073" leftFill="#5C554C" rightFill="#6E665C" />
                {/* Accent pillow */}
                <IsoBox x={392} y={182} z={16} dx={18} dy={6} dz={13} topFill="#C9A25E" leftFill="#8E6F3A" rightFill="#A68449" />
              </g>

              {/* Textured Walnut Side Console (Lower Right under Abajur) */}
              <g>
                <IsoBox
                  x={436}
                  y={36}
                  z={0}
                  dx={54}
                  dy={48}
                  dz={36}
                  topFill="#795E44"
                  leftFill="#4B3828"
                  rightFill="#5C4632"
                  stroke="rgba(255,255,255,0.1)"
                />
                {/* Console recessed brass line */}
                <line
                  x1={iso(436, 84, 24)[0]}
                  y1={iso(436, 84, 24)[1]}
                  x2={iso(490, 84, 24)[0]}
                  y2={iso(490, 84, 24)[1]}
                  stroke="#C9A25E"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
              </g>

              {/* Minimal Upper Gallery Low Bench */}
              <IsoBox
                x={224}
                y={18}
                z={130}
                dx={128}
                dy={24}
                dz={14}
                topFill="#6B5641"
                leftFill="#433528"
                rightFill="#514030"
              />
            </g>

            {/* (Seamless dimming is applied directly to the architectural shell group above so no edge box appears) */}

            {/* ==================================================================== */}
            {/* 1. GALERİ BOŞLUĞU (Multi-Tier Cascading Atrium Pendant)              */}
            {/* ==================================================================== */}
            <g
              role="button"
              tabIndex={0}
              aria-label={getLabel('galeri-boslugu')}
              aria-pressed={normalizedActive === 'galeri-boslugu'}
              data-testid="fixture-galeri-boslugu"
              onMouseEnter={() => setHoveredSlug('galeri-boslugu')}
              onMouseLeave={() => setHoveredSlug(null)}
              onFocus={() => setHoveredSlug('galeri-boslugu')}
              onBlur={() => setHoveredSlug(null)}
              onClick={() => onSelectCategory('galeri-boslugu')}
              onKeyDown={(e) => handleFixtureKeyDown(e, 'galeri-boslugu')}
              className="cursor-pointer outline-none"
              style={{
                opacity: hasFocus && !isFixtureLit('galeri-boslugu') ? 0.55 : 1,
                transition: 'opacity 350ms ease, transform 350ms ease',
              }}
            >
              {/* Generous hit target */}
              <polygon
                points={pts([
                  [46, 20, 246],
                  [168, 20, 246],
                  [168, 175, 16],
                  [46, 175, 16],
                ])}
                fill="transparent"
              />

              {/* Floor light bounce */}
              <ellipse
                cx={iso(106, 118, 4)[0]}
                cy={iso(106, 118, 4)[1]}
                rx="82"
                ry="34"
                fill="url(#isoFloorPool)"
                filter="url(#isoSoftBlur)"
                className="transition-opacity duration-500"
                style={{ opacity: isFixtureLit('galeri-boslugu') ? 0.95 : 0.22 }}
              />

              {/* Volumetric ambient glow */}
              <ellipse
                cx={atriumCenter.x}
                cy={atriumCenter.y + 82}
                rx={isFixtureLit('galeri-boslugu') ? 96 : 62}
                ry={isFixtureLit('galeri-boslugu') ? 132 : 84}
                fill="url(#isoWarmHalo)"
                filter="url(#isoGlowBlur)"
                className={`transition-all duration-500 ${
                  isFixtureLit('galeri-boslugu') ? 'opacity-95' : 'fixture-ambient-breathe'
                }`}
              />

              {/* Cascading pendant drops */}
              <g className="iso-float-slow">
                {/* Canopy */}
                <polygon
                  points={pts([
                    [80, 86, 245],
                    [132, 86, 245],
                    [132, 138, 245],
                    [80, 138, 245],
                  ])}
                  fill={isFixtureLit('galeri-boslugu') ? '#D6AF66' : '#33302B'}
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="0.9"
                />
                {[
                  { x: 92, y: 98, len: 108 },
                  { x: 118, y: 98, len: 142 },
                  { x: 106, y: 112, len: 178 },
                  { x: 94, y: 126, len: 152 },
                  { x: 118, y: 126, len: 92 },
                ].map((d, i) => {
                  const top = iso(d.x, d.y, 244);
                  const bot = iso(d.x, d.y, 244 - d.len);
                  const lit = isFixtureLit('galeri-boslugu');
                  return (
                    <g key={`atrium-drop-${i}`}>
                      <line
                        x1={top[0]}
                        y1={top[1]}
                        x2={bot[0]}
                        y2={bot[1]}
                        stroke={lit ? '#EBC980' : '#A99C87'}
                        strokeWidth={lit ? '1.3' : '0.9'}
                        strokeOpacity={lit ? 0.95 : 0.6}
                      />
                      {lit && (
                        <circle
                          cx={bot[0]}
                          cy={bot[1]}
                          r="16"
                          fill="url(#isoWarmHalo)"
                          opacity="0.9"
                        />
                      )}
                      <rect
                        x={bot[0] - 3.6}
                        y={bot[1] - 18}
                        width="7.2"
                        height="22"
                        rx="3.6"
                        fill={lit ? '#FFF1C9' : '#B9AA92'}
                        stroke={lit ? '#C9A25E' : '#575046'}
                        strokeWidth="1"
                      />
                    </g>
                  );
                })}
              </g>
            </g>

            {/* ==================================================================== */}
            {/* 2. TEKNİK AYDINLATMA (48V Magnetic Track Rail & Sharp Wall Beams)    */}
            {/* ==================================================================== */}
            <g
              role="button"
              tabIndex={0}
              aria-label={getLabel('teknik-aydinlatma')}
              aria-pressed={normalizedActive === 'teknik-aydinlatma'}
              data-testid="fixture-teknik-aydinlatma"
              onMouseEnter={() => setHoveredSlug('teknik-aydinlatma')}
              onMouseLeave={() => setHoveredSlug(null)}
              onFocus={() => setHoveredSlug('teknik-aydinlatma')}
              onBlur={() => setHoveredSlug(null)}
              onClick={() => onSelectCategory('teknik-aydinlatma')}
              onKeyDown={(e) => handleFixtureKeyDown(e, 'teknik-aydinlatma')}
              className="cursor-pointer outline-none"
              style={{
                opacity: hasFocus && !isFixtureLit('teknik-aydinlatma') ? 0.55 : 1,
                transition: 'opacity 350ms ease',
              }}
            >
              {/* Generous hit target */}
              <polygon
                points={pts([
                  [202, 4, 246],
                  [374, 4, 246],
                  [374, 58, 134],
                  [202, 58, 134],
                ])}
                fill="transparent"
              />

              {/* Volumetric downlight beams grazing framed artwork */}
              {[234, 290, 344].map((sx, idx) => {
                const topL = iso(sx - 4, 34, 232);
                const topR = iso(sx + 4, 34, 232);
                const botL = iso(sx - 28, 1, 134);
                const botR = iso(sx + 28, 1, 134);
                const lit = isFixtureLit('teknik-aydinlatma');
                return (
                  <g key={`track-beam-${idx}`}>
                    <polygon
                      points={`${topL[0]},${topL[1]} ${topR[0]},${topR[1]} ${botR[0]},${botR[1]} ${botL[0]},${botL[1]}`}
                      fill="url(#isoVolCone)"
                      className="transition-opacity duration-500"
                      style={{ opacity: lit ? 0.95 : 0.2 }}
                    />
                    {/* Spot head */}
                    <circle
                      cx={iso(sx, 34, 234)[0]}
                      cy={iso(sx, 34, 234)[1]}
                      r={lit ? 5.5 : 4.2}
                      fill={lit ? '#FFEBB8' : '#262421'}
                      stroke={lit ? '#EAB308' : '#968B79'}
                      strokeWidth="1.2"
                    />
                  </g>
                );
              })}

              {/* 48V Magnetic Track Rail */}
              <line
                x1={trackStart.x}
                y1={trackStart.y}
                x2={trackEnd.x}
                y2={trackEnd.y}
                stroke={isFixtureLit('teknik-aydinlatma') ? '#F3C76A' : '#1E1D1B'}
                strokeWidth="7"
                strokeLinecap="round"
                className="transition-colors duration-300"
              />
              <line
                x1={trackStart.x}
                y1={trackStart.y}
                x2={trackEnd.x}
                y2={trackEnd.y}
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.1"
              />
            </g>

            {/* ==================================================================== */}
            {/* 3. APLİK (Sculptural Alabaster Wall Sconce — Hourglass Wash)         */}
            {/* ==================================================================== */}
            <g
              role="button"
              tabIndex={0}
              aria-label={getLabel('aplik')}
              aria-pressed={normalizedActive === 'aplik'}
              data-testid="fixture-aplik"
              onMouseEnter={() => setHoveredSlug('aplik')}
              onMouseLeave={() => setHoveredSlug(null)}
              onFocus={() => setHoveredSlug('aplik')}
              onBlur={() => setHoveredSlug(null)}
              onClick={() => onSelectCategory('aplik')}
              onKeyDown={(e) => handleFixtureKeyDown(e, 'aplik')}
              className="cursor-pointer outline-none"
              style={{
                opacity: hasFocus && !isFixtureLit('aplik') ? 0.55 : 1,
                transition: 'opacity 350ms ease',
              }}
            >
              {/* Hit area */}
              <rect x={sconcePt.x - 42} y={sconcePt.y - 68} width="84" height="140" fill="transparent" />

              {/* Hourglass up/down light wash on wall */}
              <polygon
                points={`${sconcePt.x - 7},${sconcePt.y - 22} ${sconcePt.x + 7},${sconcePt.y - 22} ${sconcePt.x + 38},${sconcePt.y - 84} ${sconcePt.x - 38},${sconcePt.y - 84}`}
                fill="url(#isoSconceWashUp)"
                filter="url(#isoSoftBlur)"
                className="transition-opacity duration-500"
                style={{ opacity: isFixtureLit('aplik') ? 0.96 : 0.25 }}
              />
              <polygon
                points={`${sconcePt.x - 7},${sconcePt.y + 22} ${sconcePt.x + 7},${sconcePt.y + 22} ${sconcePt.x + 38},${sconcePt.y + 84} ${sconcePt.x - 38},${sconcePt.y + 84}`}
                fill="url(#isoSconceWashDown)"
                filter="url(#isoSoftBlur)"
                className="transition-opacity duration-500"
                style={{ opacity: isFixtureLit('aplik') ? 0.96 : 0.25 }}
              />
              {/* Halo */}
              <ellipse
                cx={sconcePt.x}
                cy={sconcePt.y}
                rx="40"
                ry="56"
                fill="url(#isoWarmHalo)"
                className={`transition-opacity duration-500 ${
                  isFixtureLit('aplik') ? 'opacity-90' : 'fixture-ambient-breathe'
                }`}
              />
              {/* Brass backplate + alabaster prism */}
              <rect
                x={sconcePt.x - 7}
                y={sconcePt.y - 26}
                width="14"
                height="52"
                rx="3"
                fill={isFixtureLit('aplik') ? '#FFF0C4' : '#B8AA94'}
                stroke={isFixtureLit('aplik') ? '#C9A25E' : '#574F44'}
                strokeWidth="1.4"
              />
              <rect
                x={sconcePt.x - 8}
                y={sconcePt.y - 5}
                width="16"
                height="10"
                rx="1.5"
                fill="url(#isoBrassGrad)"
              />
            </g>

            {/* ==================================================================== */}
            {/* 4. AVİZE (Sculptural Triple-Ring Brass Chandelier above Dining)      */}
            {/* ==================================================================== */}
            <g
              role="button"
              tabIndex={0}
              aria-label={getLabel('avize')}
              aria-pressed={normalizedActive === 'avize'}
              data-testid="fixture-avize"
              onMouseEnter={() => setHoveredSlug('avize')}
              onMouseLeave={() => setHoveredSlug(null)}
              onFocus={() => setHoveredSlug('avize')}
              onBlur={() => setHoveredSlug(null)}
              onClick={() => onSelectCategory('avize')}
              onKeyDown={(e) => handleFixtureKeyDown(e, 'avize')}
              className="cursor-pointer outline-none"
              style={{
                opacity: hasFocus && !isFixtureLit('avize') ? 0.55 : 1,
                transition: 'opacity 350ms ease',
              }}
            >
              {/* Hit area */}
              <ellipse cx={avizeCenter.x} cy={avizeCenter.y + 32} rx="78" ry="52" fill="transparent" />

              {/* Warm pool cast onto dining table surface */}
              <ellipse
                cx={iso(272, 146, 38)[0]}
                cy={iso(272, 146, 38)[1]}
                rx="68"
                ry="26"
                fill="url(#isoFloorPool)"
                filter="url(#isoSoftBlur)"
                className="transition-opacity duration-500"
                style={{ opacity: isFixtureLit('avize') ? 1 : 0.24 }}
              />

              {/* Volumetric halo around chandelier rings */}
              <ellipse
                cx={avizeCenter.x}
                cy={avizeCenter.y + 30}
                rx={isFixtureLit('avize') ? 90 : 58}
                ry={isFixtureLit('avize') ? 60 : 38}
                fill="url(#isoWarmHalo)"
                filter="url(#isoGlowBlur)"
                className={`transition-all duration-500 ${
                  isFixtureLit('avize') ? 'opacity-95' : 'fixture-ambient-breathe'
                }`}
              />

              {/* Chandelier rings */}
              <g className="iso-float-slow">
                <line
                  x1={avizeCenter.x}
                  y1={avizeCenter.y}
                  x2={avizeCenter.x}
                  y2={avizeCenter.y + 36}
                  stroke={isFixtureLit('avize') ? '#F1CE83' : '#968976'}
                  strokeWidth="1.2"
                />
                <line
                  x1={avizeCenter.x - 16}
                  y1={avizeCenter.y + 2}
                  x2={avizeCenter.x - 42}
                  y2={avizeCenter.y + 26}
                  stroke={isFixtureLit('avize') ? '#E5BC6E' : '#857968'}
                  strokeWidth="0.9"
                />
                <line
                  x1={avizeCenter.x + 16}
                  y1={avizeCenter.y + 2}
                  x2={avizeCenter.x + 42}
                  y2={avizeCenter.y + 26}
                  stroke={isFixtureLit('avize') ? '#E5BC6E' : '#857968'}
                  strokeWidth="0.9"
                />

                {/* Outer Brass Ring */}
                <ellipse
                  cx={avizeCenter.x}
                  cy={avizeCenter.y + 28}
                  rx="48"
                  ry="16"
                  fill="none"
                  stroke={isFixtureLit('avize') ? '#FFE4A1' : '#BDA988'}
                  strokeWidth={isFixtureLit('avize') ? '3.8' : '2.6'}
                  className="transition-all duration-300"
                />
                {/* Mid Ring */}
                <ellipse
                  cx={avizeCenter.x}
                  cy={avizeCenter.y + 40}
                  rx="33"
                  ry="11"
                  fill="none"
                  stroke={isFixtureLit('avize') ? '#FFF1C7' : '#C9B798'}
                  strokeWidth={isFixtureLit('avize') ? '3.2' : '2.1'}
                  className="transition-all duration-300"
                />
                {/* Inner Ring */}
                <ellipse
                  cx={avizeCenter.x}
                  cy={avizeCenter.y + 50}
                  rx="19"
                  ry="6.8"
                  fill="none"
                  stroke={isFixtureLit('avize') ? '#FFFFFF' : '#D5C7AD'}
                  strokeWidth={isFixtureLit('avize') ? '2.6' : '1.8'}
                  className="transition-all duration-300"
                />
              </g>
            </g>

            {/* ==================================================================== */}
            {/* 5. LAMBADER (Arc Floor Lamp glowing beside Lounge Armchair)          */}
            {/* ==================================================================== */}
            <g
              role="button"
              tabIndex={0}
              aria-label={getLabel('lambader')}
              aria-pressed={normalizedActive === 'lambader'}
              data-testid="fixture-lambader"
              onMouseEnter={() => setHoveredSlug('lambader')}
              onMouseLeave={() => setHoveredSlug(null)}
              onFocus={() => setHoveredSlug('lambader')}
              onBlur={() => setHoveredSlug(null)}
              onClick={() => onSelectCategory('lambader')}
              onKeyDown={(e) => handleFixtureKeyDown(e, 'lambader')}
              className="cursor-pointer outline-none"
              style={{
                opacity: hasFocus && !isFixtureLit('lambader') ? 0.55 : 1,
                transition: 'opacity 350ms ease',
              }}
            >
              {/* Hit area */}
              <rect x={floorLampHead.x - 36} y={floorLampTop.y - 26} width="78" height="145" fill="transparent" />

              {/* Soft radial floor bounce beside chair */}
              <ellipse
                cx={iso(394, 178, 18)[0]}
                cy={iso(394, 178, 18)[1]}
                rx="46"
                ry="22"
                fill="url(#isoFloorPool)"
                filter="url(#isoSoftBlur)"
                className="transition-opacity duration-500"
                style={{ opacity: isFixtureLit('lambader') ? 0.95 : 0.22 }}
              />

              {/* Sphere halo */}
              <circle
                cx={floorLampHead.x}
                cy={floorLampHead.y}
                r={isFixtureLit('lambader') ? 54 : 34}
                fill="url(#isoWarmHalo)"
                filter="url(#isoGlowBlur)"
                className={`transition-all duration-500 ${
                  isFixtureLit('lambader') ? 'opacity-95' : 'fixture-ambient-breathe'
                }`}
              />

              {/* Marble plinth base */}
              <ellipse
                cx={floorLampBase.x}
                cy={floorLampBase.y}
                rx="14"
                ry="6"
                fill={isFixtureLit('lambader') ? '#D4AC60' : '#403B34'}
                stroke="#EDEBE6"
                strokeOpacity="0.22"
                strokeWidth="0.9"
              />
              {/* Arc stem */}
              <path
                d={`M ${floorLampBase.x} ${floorLampBase.y} L ${floorLampTop.x} ${floorLampTop.y + 14} Q ${floorLampTop.x} ${floorLampTop.y - 16} ${floorLampHead.x} ${floorLampHead.y - 8}`}
                fill="none"
                stroke={isFixtureLit('lambader') ? '#F4D186' : '#A89A84'}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Opal glass globe */}
              <circle
                cx={floorLampHead.x}
                cy={floorLampHead.y}
                r="11.5"
                fill={isFixtureLit('lambader') ? '#FFF7DC' : '#BFB29B'}
                stroke={isFixtureLit('lambader') ? '#E3B65B' : '#575045'}
                strokeWidth="1.4"
              />
            </g>

            {/* ==================================================================== */}
            {/* 6. ABAJUR (Spun Brass Dome Lamp on Walnut Console)                   */}
            {/* ==================================================================== */}
            <g
              role="button"
              tabIndex={0}
              aria-label={getLabel('abajur')}
              aria-pressed={normalizedActive === 'abajur'}
              data-testid="fixture-abajur"
              onMouseEnter={() => setHoveredSlug('abajur')}
              onMouseLeave={() => setHoveredSlug(null)}
              onFocus={() => setHoveredSlug('abajur')}
              onBlur={() => setHoveredSlug(null)}
              onClick={() => onSelectCategory('abajur')}
              onKeyDown={(e) => handleFixtureKeyDown(e, 'abajur')}
              className="cursor-pointer outline-none"
              style={{
                opacity: hasFocus && !isFixtureLit('abajur') ? 0.55 : 1,
                transition: 'opacity 350ms ease',
              }}
            >
              {/* Hit area */}
              <circle cx={abajurBase.x} cy={abajurBase.y - 18} r="42" fill="transparent" />

              {/* Downward pool onto console surface */}
              <ellipse
                cx={abajurBase.x}
                cy={abajurBase.y + 1}
                rx="38"
                ry="16"
                fill="url(#isoFloorPool)"
                filter="url(#isoSoftBlur)"
                className="transition-opacity duration-500"
                style={{ opacity: isFixtureLit('abajur') ? 1 : 0.25 }}
              />
              {/* Soft warm halo */}
              <circle
                cx={abajurBase.x}
                cy={abajurBase.y - 22}
                r={isFixtureLit('abajur') ? 48 : 30}
                fill="url(#isoWarmHalo)"
                filter="url(#isoGlowBlur)"
                className={`transition-all duration-500 ${
                  isFixtureLit('abajur') ? 'opacity-95' : 'fixture-ambient-breathe'
                }`}
              />

              {/* Travertine cylindrical base */}
              <rect
                x={abajurBase.x - 8}
                y={abajurBase.y - 20}
                width="16"
                height="21"
                rx="2"
                fill={isFixtureLit('abajur') ? '#EEDFC2' : '#B7AB97'}
                stroke="#5F5649"
                strokeWidth="1"
              />
              {/* Spun brass dome */}
              <path
                d={`M ${abajurBase.x - 19} ${abajurBase.y - 20} C ${abajurBase.x - 19} ${abajurBase.y - 42}, ${abajurBase.x + 19} ${abajurBase.y - 42}, ${abajurBase.x + 19} ${abajurBase.y - 20} Z`}
                fill={isFixtureLit('abajur') ? '#FFE5A6' : 'url(#isoBrassGrad)'}
                stroke={isFixtureLit('abajur') ? '#E0B253' : '#7E6538'}
                strokeWidth="1.2"
              />
            </g>

            {/* ==================== PERSISTENT HOTSPOTS & CALLOUT PINS ==================== */}
            {FIXTURE_ANCHORS.map((anchor) => {
              const lit = isFixtureLit(anchor.slug);
              const isSelected = normalizedActive === anchor.slug;
              const isHovered = hoveredSlug === anchor.slug;
              const [cx, cy] = iso(...anchor.coord);
              const [ex, ey] = anchor.elbow;
              const [lx, ly] = anchor.labelEnd;
              const labelText = getLabel(anchor.slug);
              const showCount = isHovered || isSelected;
              const displayText = showCount
                ? `${labelText} · ${productCountsBySlug[anchor.slug] ?? 0}`
                : labelText;
              const boxW = Math.max(82, displayText.length * 7.8 + 24);
              const boxH = 28;
              const boxX = anchor.align === 'start' ? lx : lx - boxW;
              const boxY = ly - boxH / 2;
              const textX = boxX + boxW / 2;

              return (
                <g
                  key={`callout-${anchor.slug}`}
                  role="button"
                  tabIndex={-1}
                  aria-label={labelText}
                  data-testid={isHovered ? 'house-tooltip' : undefined}
                  onMouseEnter={() => setHoveredSlug(anchor.slug)}
                  onMouseLeave={() => setHoveredSlug(null)}
                  onClick={() => onSelectCategory(anchor.slug)}
                  className="cursor-pointer outline-none"
                >
                  {/* Hairline leader connector (desktop / tablet) */}
                  <polyline
                    points={`${cx.toFixed(1)},${cy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)} ${lx.toFixed(1)},${ly.toFixed(1)}`}
                    fill="none"
                    stroke={lit ? '#C9A25E' : '#EDEBE6'}
                    strokeOpacity={lit ? 0.92 : 0.3}
                    strokeWidth={lit ? 1.25 : 0.85}
                    className="hidden transition-all duration-300 sm:block"
                  />

                  {/* Persistent warm-brass pulsing hotspot target dot */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={lit ? 13 : 10}
                    fill="none"
                    stroke="#C9A25E"
                    strokeWidth={lit ? 1.9 : 1.5}
                    strokeOpacity={lit ? 0.9 : 0.65}
                    className="iso-hotspot-ping pointer-events-none"
                    style={{
                      transformOrigin: `${cx}px ${cy}px`,
                      animationDelay: `${FIXTURE_ANCHORS.indexOf(anchor) * 0.35}s`,
                    }}
                  />
                  {lit && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r="12"
                      fill="#C9A25E"
                      fillOpacity="0.24"
                      stroke="#E9C783"
                      strokeWidth="1.3"
                      className="pointer-events-none"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={lit ? 6 : 5}
                    fill={lit ? '#FFE7AD' : '#C9A25E'}
                    stroke="#161616"
                    strokeWidth="1.5"
                    className="transition-all duration-300"
                  />

                  {/* Crisp minimal callout badge (desktop / tablet) */}
                  <g className="hidden sm:block">
                    <rect
                      x={boxX}
                      y={boxY}
                      width={boxW}
                      height={boxH}
                      rx="3"
                      fill={lit ? '#1E1B16' : '#141312'}
                      fillOpacity={lit ? 0.96 : 0.86}
                      stroke={lit ? '#C9A25E' : '#EDEBE6'}
                      strokeOpacity={lit ? 0.95 : 0.24}
                      strokeWidth={lit ? 1.15 : 0.8}
                      className="transition-all duration-300"
                    />
                    <text
                      x={textX}
                      y={ly + 4.2}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight={lit ? '600' : '500'}
                      letterSpacing="0.02em"
                      fill={lit ? '#F6DFA8' : '#EDEBE6'}
                      fillOpacity={lit ? 1 : 0.88}
                      className="select-none transition-colors duration-300"
                    >
                      {displayText}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Quick Synchronized Category Tab Strip Underneath */}
      <div className="border-t border-white/[0.08] bg-[#141312]">
        <div
          role="tablist"
          aria-label={locale === 'tr' ? 'Hızlı kategori seçimi' : 'Quick category selection'}
          className="no-scrollbar flex items-center gap-1 overflow-x-auto px-4 py-2.5 sm:px-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!normalizedActive}
            onClick={() => onSelectCategory(null)}
            className={`relative shrink-0 border-b px-3 py-2 text-[11px] font-medium tracking-[0.06em] uppercase transition-colors whitespace-nowrap ${
              !normalizedActive
                ? 'border-[#C9A25E] text-[#EDEBE6]'
                : 'border-transparent text-[#EDEBE6]/52 hover:text-[#EDEBE6]/88'
            }`}
          >
            {locale === 'tr' ? 'Tümü' : 'All'}
            <span className="ml-1.5 tabular-nums text-[10px] text-[#C9A25E]/80">
              {products.length}
            </span>
          </button>

          {categories.map((cat) => {
            const slug = cat.seo.slug;
            const isSelected = normalizedActive === slug;
            const isHovered = hoveredSlug === slug;
            const count = productCountsBySlug[slug] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onMouseEnter={() => setHoveredSlug(slug)}
                onMouseLeave={() => setHoveredSlug(null)}
                onClick={() => onSelectCategory(slug)}
                className={`relative shrink-0 border-b px-3 py-2 text-[11px] font-medium tracking-[0.06em] uppercase transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'border-[#C9A25E] text-[#EDEBE6]'
                    : isHovered
                      ? 'border-[#C9A25E]/55 text-[#F6DFA8]'
                      : 'border-transparent text-[#EDEBE6]/55 hover:text-[#EDEBE6]/90'
                }`}
              >
                {cat.name[locale]}
                <span className="ml-1.5 tabular-nums text-[10px] text-[#C9A25E]/72">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Active Zone Status & Reset Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-[#171614] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="text-[10px] tracking-[0.16em] text-[#EDEBE6]/45">
            {locale === 'tr' ? 'SEÇİLİ ALAN' : 'ACTIVE ZONE'}
          </span>
          <span
            data-testid="house-active-label"
            className="font-serif text-[18px] leading-none text-[#EDEBE6]"
          >
            {activeLabel}
          </span>
          {normalizedActive && (
            <span className="inline-flex items-center border border-[#C9A25E]/40 bg-[#C9A25E]/12 px-2 py-0.5 tabular-nums text-[10px] font-medium text-[#E9C783]">
              {getCountLabel(normalizedActive)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelectCategory(null)}
          data-testid="house-reset-btn"
          className={`inline-flex min-h-[34px] items-center gap-1.5 border px-3.5 text-[11px] font-medium tracking-[0.04em] transition-all whitespace-nowrap ${
            normalizedActive
              ? 'border-[#C9A25E] bg-[#C9A25E] text-[#161616] hover:bg-[#D9B573]'
              : 'border-white/20 bg-white/[0.04] text-[#EDEBE6]/78 hover:border-[#C9A25E]/65 hover:text-[#EDEBE6]'
          }`}
        >
          <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
          <span>{locale === 'tr' ? 'Tüm Koleksiyonu Göster' : 'Show All Collections'}</span>
        </button>
      </div>
    </div>
  );
};
