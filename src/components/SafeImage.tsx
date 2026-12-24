import React, { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { TechnicalDrawing, parseBlueprintVariant } from './TechnicalDrawing';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  tone?: 'light' | 'dark';
  compact?: boolean;
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  tone = 'light',
  compact = false,
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  const blueprintVariant = parseBlueprintVariant(src);
  if (blueprintVariant) {
    return (
      <TechnicalDrawing
        variant={blueprintVariant}
        tone={tone}
        compact={compact}
        className={className}
      />
    );
  }

  if (!src || failed) {
    const isDark = tone === 'dark';
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center ${
          isDark ? 'bg-[#202124] text-[#EDEBE6]/65' : 'bg-[#EAE6DE] text-[#1C1D1F]/60'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        <Lightbulb className="h-6 w-6 text-[#C9A25E]" strokeWidth={1.1} />
        <span className="max-w-[18ch] font-serif text-sm tracking-wide">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
