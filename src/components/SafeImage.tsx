import React, { useState } from 'react';
import { Landmark } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#005B3B] to-[#003D2B] text-white/90 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Landmark className="h-7 w-7 text-[#E8BD35] opacity-90" />
        {fallbackTitle && (
          <span className="mt-2 px-3 text-center text-xs font-medium text-white/85">
            {fallbackTitle}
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
};
