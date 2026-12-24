import React from 'react';

export type BlueprintVariant =
  | 'track'
  | 'ring'
  | 'sconce'
  | 'floor'
  | 'table'
  | 'atrium'
  | 'spot'
  | 'linear';

interface TechnicalDrawingProps {
  variant: BlueprintVariant;
  tone?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

export const TechnicalDrawing: React.FC<TechnicalDrawingProps> = ({
  variant,
  tone = 'light',
  compact = false,
  className = '',
}) => {
  const isDark = tone === 'dark';
  const bgClass = isDark ? 'bg-[#1A1B1D]' : 'bg-[#EFECE6]';
  const strokeMain = isDark ? '#EDEBE6' : '#1C1D1F';
  const strokeMuted = isDark ? 'rgba(237,235,230,0.28)' : 'rgba(28,29,31,0.24)';
  const strokeBrass = '#C9A25E';
  const labelFill = isDark ? 'rgba(237,235,230,0.62)' : 'rgba(28,29,31,0.58)';

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${bgClass} ${className}`}
      role="img"
      aria-label={`Architectural technical drawing: ${variant}`}
    >
      {/* Subtle architectural datum lines */}
      <svg
        viewBox={compact ? '48 16 304 268' : '0 0 400 300'}
        className={compact ? 'h-full w-full p-1' : 'h-full w-full p-[4%]'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <line x1="24" y1="24" x2="376" y2="24" stroke={strokeMuted} strokeWidth="0.6" strokeDasharray="3 4" />
        <line x1="24" y1="276" x2="376" y2="276" stroke={strokeMuted} strokeWidth="0.6" />
        <line x1="200" y1="24" x2="200" y2="276" stroke={strokeMuted} strokeWidth="0.5" strokeDasharray="2 6" />

        {variant === 'track' && (
          <g>
            {/* Ceiling recess plane */}
            <line x1="50" y1="88" x2="350" y2="88" stroke={strokeMain} strokeWidth="1" />
            {/* 48V Magnetic channel section */}
            <rect x="80" y="88" width="240" height="44" stroke={strokeMain} strokeWidth="1.2" />
            <rect x="88" y="96" width="224" height="28" stroke={strokeMuted} strokeWidth="0.8" />
            {/* Brass conductors */}
            <line x1="94" y1="104" x2="306" y2="104" stroke={strokeBrass} strokeWidth="1.4" />
            <line x1="94" y1="116" x2="306" y2="116" stroke={strokeBrass} strokeWidth="1.4" />
            {/* Linear diffuser module */}
            <rect x="110" y="132" width="90" height="14" stroke={strokeMain} strokeWidth="1" />
            <line x1="114" y1="139" x2="196" y2="139" stroke={strokeBrass} strokeWidth="2" opacity="0.85" />
            {/* Adjustable magnetic spot module */}
            <rect x="234" y="132" width="44" height="14" stroke={strokeMain} strokeWidth="1" />
            <path d="M244 146 L236 186 L276 186 L268 146 Z" stroke={strokeMain} strokeWidth="1" />
            <line x1="242" y1="186" x2="270" y2="186" stroke={strokeBrass} strokeWidth="1.5" />
            {/* Light cone rays */}
            <path d="M240 186 L205 268 M272 186 L307 268" stroke={strokeBrass} strokeWidth="0.7" strokeDasharray="3 4" opacity="0.75" />
            <path d="M114 146 L94 268 M196 146 L216 268" stroke={strokeMuted} strokeWidth="0.6" strokeDasharray="2 5" />
            {/* Dimension ticks */}
            <line x1="80" y1="70" x2="320" y2="70" stroke={strokeMuted} strokeWidth="0.7" />
            <line x1="80" y1="65" x2="80" y2="75" stroke={strokeMuted} strokeWidth="0.7" />
            <line x1="320" y1="65" x2="320" y2="75" stroke={strokeMuted} strokeWidth="0.7" />
            <text x="200" y="62" textAnchor="middle" fill={labelFill} fontSize="9" fontFamily="Inter, sans-serif" letterSpacing="1.6">
              48V DC · 26 × 52 MM
            </text>
            <text x="200" y="264" textAnchor="middle" fill={labelFill} fontSize="8.5" fontFamily="Inter, sans-serif" letterSpacing="1.8">
              TRIMLESS MAGNETIC RAIL
            </text>
          </g>
        )}

        {variant === 'linear' && (
          <g>
            <line x1="120" y1="24" x2="120" y2="132" stroke={strokeMuted} strokeWidth="0.9" />
            <line x1="280" y1="24" x2="280" y2="132" stroke={strokeMuted} strokeWidth="0.9" />
            <rect x="64" y="132" width="272" height="18" stroke={strokeMain} strokeWidth="1.2" />
            <line x1="68" y1="149" x2="332" y2="149" stroke={strokeBrass} strokeWidth="2.2" />
            <path d="M68 150 L48 250 M332 150 L352 250" stroke={strokeBrass} strokeWidth="0.6" strokeDasharray="3 5" opacity="0.65" />
            <line x1="64" y1="176" x2="336" y2="176" stroke={strokeMuted} strokeWidth="0.7" />
            <text x="200" y="192" textAnchor="middle" fill={labelFill} fontSize="9" fontFamily="Inter, sans-serif" letterSpacing="1.6">
              L 1200 / 2400 MM · 2700K
            </text>
          </g>
        )}

        {variant === 'spot' && (
          <g>
            {/* Ceiling plaster layer */}
            <rect x="52" y="102" width="102" height="16" stroke={strokeMuted} strokeWidth="0.8" />
            <rect x="246" y="102" width="102" height="16" stroke={strokeMuted} strokeWidth="0.8" />
            {/* Trimless cylinder body */}
            <rect x="160" y="60" width="80" height="58" stroke={strokeMain} strokeWidth="1.2" />
            <path d="M168 118 L180 76 L220 76 L232 118" stroke={strokeMain} strokeWidth="1" />
            {/* Deep optical baffle */}
            <line x1="180" y1="78" x2="220" y2="78" stroke={strokeBrass} strokeWidth="2.4" />
            <line x1="172" y1="92" x2="228" y2="92" stroke={strokeMuted} strokeWidth="0.7" />
            {/* Beam angle cone 36° */}
            <path d="M180 78 L112 264 M220 78 L288 264" stroke={strokeBrass} strokeWidth="0.8" strokeDasharray="3 4" opacity="0.8" />
            <path d="M164 218 A 96 96 0 0 0 236 218" stroke={strokeMuted} strokeWidth="0.7" />
            <text x="200" y="236" textAnchor="middle" fill={labelFill} fontSize="9" fontFamily="Inter, sans-serif" letterSpacing="1.5">
              36° · UGR &lt; 14
            </text>
            <text x="200" y="48" textAnchor="middle" fill={labelFill} fontSize="9" fontFamily="Inter, sans-serif" letterSpacing="1.6">
              Ø 68 MM CUT-OUT
            </text>
          </g>
        )}

        {variant === 'ring' && (
          <g>
            {/* Canopy */}
            <rect x="172" y="28" width="56" height="14" stroke={strokeMain} strokeWidth="1.1" />
            {/* Suspension cables */}
            <line x1="182" y1="42" x2="88" y2="152" stroke={strokeMuted} strokeWidth="0.8" />
            <line x1="218" y1="42" x2="312" y2="152" stroke={strokeMuted} strokeWidth="0.8" />
            <line x1="200" y1="42" x2="200" y2="196" stroke={strokeMuted} strokeWidth="0.8" />
            {/* Three concentric elliptical rings */}
            <ellipse cx="200" cy="152" rx="116" ry="22" stroke={strokeMain} strokeWidth="1.3" />
            <ellipse cx="200" cy="152" rx="112" ry="18" stroke={strokeBrass} strokeWidth="0.9" />
            <ellipse cx="200" cy="176" rx="84" ry="16" stroke={strokeMain} strokeWidth="1.2" />
            <ellipse cx="200" cy="198" rx="52" ry="11" stroke={strokeMain} strokeWidth="1.1" />
            {/* Dimensions */}
            <line x1="84" y1="234" x2="316" y2="234" stroke={strokeMuted} strokeWidth="0.7" />
            <line x1="84" y1="229" x2="84" y2="239" stroke={strokeMuted} strokeWidth="0.7" />
            <line x1="316" y1="229" x2="316" y2="239" stroke={strokeMuted} strokeWidth="0.7" />
            <text x="200" y="254" textAnchor="middle" fill={labelFill} fontSize="9" fontFamily="Inter, sans-serif" letterSpacing="1.6">
              Ø 1100 / Ø 800 / Ø 500 MM
            </text>
          </g>
        )}

        {variant === 'sconce' && (
          <g>
            {/* Front elevation */}
            <rect x="130" y="56" width="28" height="176" stroke={strokeMain} strokeWidth="1.2" />
            <rect x="122" y="100" width="8" height="88" stroke={strokeMain} strokeWidth="1" />
            <line x1="144" y1="62" x2="144" y2="226" stroke={strokeBrass} strokeWidth="1.2" opacity="0.85" />
            {/* Side elevation */}
            <line x1="256" y1="40" x2="256" y2="248" stroke={strokeMuted} strokeWidth="0.9" />
            <rect x="256" y="100" width="12" height="88" stroke={strokeMain} strokeWidth="1" />
            <rect x="268" y="56" width="24" height="176" stroke={strokeMain} strokeWidth="1.2" />
            <circle cx="268" cy="144" r="34" stroke={strokeBrass} strokeWidth="0.6" strokeDasharray="3 4" opacity="0.65" />
            <text x="144" y="258" textAnchor="middle" fill={labelFill} fontSize="8.5" fontFamily="Inter, sans-serif" letterSpacing="1.6">
              FRONT · 520 MM
            </text>
            <text x="274" y="258" textAnchor="middle" fill={labelFill} fontSize="8.5" fontFamily="Inter, sans-serif" letterSpacing="1.6">
              SIDE · 100 MM
            </text>
          </g>
        )}

        {variant === 'floor' && (
          <g>
            <line x1="168" y1="250" x2="168" y2="42" stroke={strokeMain} strokeWidth="1.8" />
            <rect x="140" y="246" width="56" height="8" stroke={strokeMain} strokeWidth="1.1" />
            <line x1="168" y1="78" x2="244" y2="78" stroke={strokeBrass} strokeWidth="1.6" />
            <line x1="244" y1="78" x2="244" y2="96" stroke={strokeBrass} strokeWidth="1.2" />
            <circle cx="244" cy="118" r="22" stroke={strokeMain} strokeWidth="1.1" />
            <circle cx="244" cy="118" r="16" stroke={strokeBrass} strokeWidth="0.6" strokeDasharray="2 3" opacity="0.7" />
            <line x1="112" y1="42" x2="112" y2="254" stroke={strokeMuted} strokeWidth="0.7" />
            <text x="104" y="150" textAnchor="end" fill={labelFill} fontSize="8.5" fontFamily="Inter, sans-serif" letterSpacing="1.5">
              1640 MM
            </text>
            <text x="206" y="270" textAnchor="middle" fill={labelFill} fontSize="8.5" fontFamily="Inter, sans-serif" letterSpacing="1.6">
              BASE Ø 280 MM
            </text>
          </g>
        )}

        {variant === 'table' && (
          <g>
            {/* Solid travertine cylinder base */}
            <rect x="168" y="142" width="64" height="106" stroke={strokeMain} strokeWidth="1.2" />
            <line x1="176" y1="158" x2="224" y2="158" stroke={strokeMuted} strokeWidth="0.6" strokeDasharray="2 4" />
            <line x1="176" y1="184" x2="224" y2="184" stroke={strokeMuted} strokeWidth="0.6" strokeDasharray="2 4" />
            {/* Spun brass dome */}
            <path d="M132 142 A 68 68 0 0 1 268 142 Z" stroke={strokeMain} strokeWidth="1.3" />
            <line x1="138" y1="142" x2="262" y2="142" stroke={strokeBrass} strokeWidth="1.8" />
            <path d="M142 142 L116 248 M258 142 L284 248" stroke={strokeBrass} strokeWidth="0.6" strokeDasharray="3 4" opacity="0.6" />
            <text x="200" y="268" textAnchor="middle" fill={labelFill} fontSize="8.5" fontFamily="Inter, sans-serif" letterSpacing="1.6">
              Ø 220 × H 320 MM
            </text>
          </g>
        )}

        {variant === 'atrium' && (
          <g>
            <rect x="148" y="28" width="104" height="12" stroke={strokeMain} strokeWidth="1.1" />
            {[160, 174, 186, 198, 210, 224, 238].map((x, idx) => {
              const lengths = [120, 176, 148, 214, 190, 158, 134];
              const yEnd = 40 + lengths[idx];
              return (
                <g key={x}>
                  <line x1={x} y1="40" x2={x} y2={yEnd} stroke={strokeMuted} strokeWidth="0.8" />
                  <rect x={x - 2} y={yEnd - 36} width="4" height="36" stroke={idx % 2 === 0 ? strokeMain : strokeBrass} strokeWidth="0.9" />
                </g>
              );
            })}
            <text x="200" y="270" textAnchor="middle" fill={labelFill} fontSize="8.5" fontFamily="Inter, sans-serif" letterSpacing="1.6">
              BESPOKE DROP · H 250–650 CM
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

export function parseBlueprintVariant(src: string): BlueprintVariant | null {
  if (!src.startsWith('blueprint:')) return null;
  const candidate = src.replace('blueprint:', '') as BlueprintVariant;
  const valid: BlueprintVariant[] = [
    'track',
    'ring',
    'sconce',
    'floor',
    'table',
    'atrium',
    'spot',
    'linear',
  ];
  return valid.includes(candidate) ? candidate : 'track';
}
