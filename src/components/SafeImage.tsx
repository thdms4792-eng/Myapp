import { BookOpen } from 'lucide-react';
import { useState } from 'react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3EFFB] to-[#E6DDF7] text-[#4E358A] ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="h-6 w-6 opacity-70" />
        {fallbackLabel && (
          <span className="mt-1 px-2 text-center text-[11px] font-medium opacity-80 line-clamp-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
