import { useState } from 'react';
import { Shirt } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
}

export function SafeImage({ src, alt, className = '', objectPosition }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#F1F5F9] text-[#64748B] ${className}`}
      >
        <Shirt className="h-8 w-8 stroke-[1.5] text-[#94A3B8]" aria-hidden="true" />
        <span className="mt-2 px-4 text-center text-xs font-medium text-[#64748B]">{alt}</span>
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
      style={objectPosition ? { objectPosition } : undefined}
    />
  );
}
