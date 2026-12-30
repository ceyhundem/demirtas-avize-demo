import React from 'react';
import { Locale } from '../types/catalog';

interface WallLightSwitchProps {
  isOn: boolean;
  onToggle: (nextOn: boolean) => void;
  locale: Locale;
  size?: 'detail' | 'compact';
  className?: string;
}

/**
 * Architectural single rocker wall switch ("tekli anahtar priz")
 * inspired by minimalist brushed brass & matte stone Italian switches.
 */
export const WallLightSwitch: React.FC<WallLightSwitchProps> = ({
  isOn,
  onToggle,
  locale,
  size = 'detail',
  className = '',
}) => {
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    onToggle(!isOn);
  };

  const stateLabel = isOn
    ? locale === 'tr'
      ? 'AÇIK'
      : 'ON'
    : locale === 'tr'
      ? 'KAPALI'
      : 'OFF';

  const actionLabel =
    locale === 'tr'
      ? isOn
        ? 'Işığı Kapat'
        : 'Işığı Aç'
      : isOn
        ? 'Switch Off'
        : 'Switch On';

  if (size === 'compact') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={isOn}
        aria-label={actionLabel}
        title={`${actionLabel} (${stateLabel})`}
        data-testid="card-wall-switch"
        className={`wall-switch-stage group/switch flex h-9 w-9 items-center justify-center border bg-[#F5F3EF]/92 backdrop-blur-[2px] transition-colors duration-300 ${
          isOn
            ? 'border-[#C9A25E]'
            : 'border-[#1C1D1F]/25 hover:border-[#C9A25E]'
        } ${className}`}
      >
        {/* Recessed architectural inner frame */}
        <span className="flex h-[24px] w-[20px] items-center justify-center border border-[#1C1D1F]/18 bg-[#EAE6DE] p-[2px]">
          <span
            className={`wall-switch-rocker relative flex h-full w-full items-start justify-center border bg-[#FCFBF8] pt-[3px] ${
              isOn
                ? 'wall-switch-rocker-on border-[#C9A25E]/60'
                : 'wall-switch-rocker-off border-[#1C1D1F]/15'
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-[3px] w-[3px] transition-all duration-300 ${
                isOn
                  ? 'bg-[#C9A25E] shadow-[0_0_6px_rgba(201,162,94,0.95)]'
                  : 'bg-[#1C1D1F]/20'
              }`}
            />
          </span>
        </span>
      </button>
    );
  }

  return (
    <div
      className={`flex items-center gap-4 border border-[#1C1D1F]/12 bg-[#EFECE6]/75 px-4 py-3 ${className}`}
    >
      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        aria-label={locale === 'tr' ? 'Işığı Aç / Kapat' : 'Toggle Light On / Off'}
        onClick={handleClick}
        data-testid="detail-wall-switch"
        className={`wall-switch-stage flex h-14 w-14 shrink-0 items-center justify-center border bg-[#F8F6F2] transition-colors duration-300 active:scale-[0.97] ${
          isOn
            ? 'border-[#C9A25E]'
            : 'border-[#1C1D1F]/22 hover:border-[#C9A25E]/80'
        }`}
      >
        {/* Matte brass/stone recessed surround */}
        <span className="flex h-10 w-8 items-center justify-center border border-[#1C1D1F]/18 bg-[#E6E2DA] p-[3px]">
          {/* Single tactile rocker paddle */}
          <span
            className={`wall-switch-rocker relative flex h-full w-full flex-col items-center justify-between border py-[4px] ${
              isOn
                ? 'wall-switch-rocker-on border-[#C9A25E]/55 bg-[#FFFDF9]'
                : 'wall-switch-rocker-off border-[#1C1D1F]/15 bg-[#F5F2EC]'
            }`}
          >
            {/* Subtle recessed brass indicator dot */}
            <span
              aria-hidden="true"
              className={`h-[4px] w-[4px] transition-all duration-300 ${
                isOn
                  ? 'bg-[#C9A25E] shadow-[0_0_8px_rgba(201,162,94,0.95)]'
                  : 'bg-[#1C1D1F]/22'
              }`}
            />
            {/* Fine center hairline crease */}
            <span
              aria-hidden="true"
              className="h-px w-3 bg-[#1C1D1F]/12"
            />
            <span className="h-[2px] w-[2px]" aria-hidden="true" />
          </span>
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <p className="text-[11px] tracking-[0.14em] text-[#1C1D1F]/55">
          {locale === 'tr' ? 'Işığı Aç / Kapat' : 'Light Switch'}
        </p>
        <div className="mt-1 flex items-center gap-2.5">
          <span
            data-testid="wall-switch-status"
            className={`font-sans text-xs font-medium tracking-[0.14em] transition-colors duration-300 ${
              isOn ? 'text-[#8E6F3A]' : 'text-[#1C1D1F]/70'
            }`}
          >
            {stateLabel}
          </span>
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 transition-all duration-300 ${
              isOn
                ? 'bg-[#C9A25E] shadow-[0_0_6px_rgba(201,162,94,0.85)]'
                : 'bg-[#1C1D1F]/18'
            }`}
          />
          <button
            type="button"
            onClick={handleClick}
            className="ml-auto border-b border-[#1C1D1F]/25 pb-0.5 text-[11px] tracking-[0.06em] text-[#1C1D1F]/65 transition-colors hover:border-[#C9A25E] hover:text-[#8E6F3A]"
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
