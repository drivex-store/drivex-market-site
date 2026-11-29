// Variable Mapping: e -> name, l -> avatarIndex, r -> size, n -> className, i -> titleId, s -> maskId, o -> filterId, c -> index, d -> palette
import { memo, useId } from 'react';
import { avatarPalettes } from '@/lib/config/avatarPalettes.config'; // NOTE: module id: 813920
import { hashAvatarName } from '@/lib/avatar/hashAvatarName'; // NOTE: module id: 813920
import { LegacyAvatar } from '@/components/avatar/LegacyAvatar'; // NOTE: module id: 813920

// NOTE: module id: 813920
export const FallbackAvatar = memo(function ({ name, avatarIndex, size = 40, className = '' }) {
  const titleId = useId();
  const maskId = useId();
  const filterId = useId();

  if (avatarIndex === 4) return <LegacyAvatar size={size} className={className} />;

  let index = avatarIndex;
  if (index == null) index = hashAvatarName(name || 'User') % avatarPalettes.length;
  const palette = avatarPalettes[index % avatarPalettes.length];

  return (
    <div
      className={`inline-flex items-center justify-center overflow-hidden select-none w-full ${className}`}
      style={{ height: size }}
    >
      <svg viewBox="0 0 60 60" fill="none" role="img" aria-label={name} width="100%" height={size}>
        <title id={titleId}>{name}</title>
        <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={60} height={60}>
          <rect width={60} height={60} rx={120} fill="#FFFFFF" />
        </mask>
        <g mask={`url(#${maskId})`}>
          <rect width={60} height={60} fill={palette.bgColor} />
          <path
            filter={`url(#${filterId})`}
            d="M32.414 59.35L50.376 70.5H72.5v-71H33.728L26.5 13.381l19.057 27.08L32.414 59.35z"
            fill={palette.path1.color}
            transform={`
              translate(${palette.path1.translateX} ${palette.path1.translateY})
              rotate(${palette.path1.rotate} 30 30)
              scale(${palette.path1.scale})
            `}
          />
          <path
            filter={`url(#${filterId})`}
            style={{ mixBlendMode: 'overlay' }}
            d="M22.216 24L0 46.75l14.108 38.129L78 86l-3.081-59.276-22.378 4.005 12.972 20.186-23.35 27.395L22.215 24z"
            fill={palette.path2.color}
            transform={`
              translate(${palette.path2.translateX} ${palette.path2.translateY})
              rotate(${palette.path2.rotate} 30 30)
              scale(${palette.path2.scale})
            `}
          />
        </g>
        <defs>
          <filter id={filterId} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feFlood floodOpacity={0} result="BackgroundImageFix" />
            <feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
            <feGaussianBlur stdDeviation={7} result="effect1_foregroundBlur" />
          </filter>
        </defs>
      </svg>
    </div>
  );
});
