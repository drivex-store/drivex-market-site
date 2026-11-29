'use client';

/*
 * Variable Mapping: e -> src, l -> alt, r -> name, n -> avatarIndex, i -> size,
 * s -> className, o -> imageError, c -> setImageError, d -> label, u -> showFallback
 */
import { memo, useEffect, useState } from 'react';
import { AIAvatar } from '@/components/avatar/AIAvatar'; // NOTE: module id: 813920
import { FallbackAvatar } from '@/components/avatar/FallbackAvatar'; // NOTE: module id: 813920
import { LegacyAvatar } from '@/components/avatar/LegacyAvatar'; // NOTE: module id: 813920

// NOTE: module id: 813920
export const Avatar = memo(function ({ src, alt, name, avatarIndex, size = 40, className = '' }) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (src) setImageError(false);
  }, [src]);

  const label = name || alt || 'User';
  const showFallback = !src || imageError;

  return (
    <div
      className={`relative inline-flex items-center justify-center overflow-hidden select-none rounded-full ${className}`}
      style={{ width: size, height: size }}
      title={label}
    >
      {showFallback ? (
        <FallbackAvatar name={label} avatarIndex={avatarIndex} size={size} />
      ) : (
        <img
          src={src}
          alt={alt || label}
          onError={() => {
            setImageError(true);
          }}
          className="w-full h-full object-cover"
        />
      )}
    </div>
  );
});

Avatar.Fallback = FallbackAvatar;
Avatar.AI = AIAvatar;
Avatar.Legacy = LegacyAvatar;
