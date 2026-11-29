// Variable Mapping: s -> backgroundColor, o -> firstLayer, c -> secondLayer, d -> thirdLayer, u -> fourthLayer, e -> size, l -> className, r -> titleId, n -> maskId, i -> filterId
import { memo, useId } from 'react';

const backgroundColor = '#141314';
const firstLayer = { color: '#fd551d', translateX: 1, translateY: 1, rotate: 45, scale: 1.3 };
const secondLayer = { color: '#fd8d68', translateX: -1, translateY: -1, rotate: -30, scale: 1.25 };
const thirdLayer = { color: '#fb460d', translateX: 2, translateY: -2, rotate: 120, scale: 1.15 };
const fourthLayer = { color: '#fd7142', translateX: -2, translateY: 2, rotate: -75, scale: 1.2 };

// NOTE: module id: 813920
export const LegacyAvatar = memo(function ({ size = 32, className = '' }) {
  const titleId = useId();
  const maskId = useId();
  const filterId = useId();

  return (
    <div
      className={`inline-flex items-center justify-center overflow-hidden select-none legacy-avatar ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 60 60" fill="none" role="img" aria-label="Founding Member" width={size} height={size}>
        <title id={titleId}>Founding Member</title>
        <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={60} height={60}>
          <rect width={60} height={60} rx={120} fill="#FFFFFF" />
        </mask>
        <g mask={`url(#${maskId})`}>
          <rect width={60} height={60} fill={backgroundColor} />
          <path
            filter={`url(#${filterId})`}
            d="M32.414 59.35L50.376 70.5H72.5v-71H33.728L26.5 13.381l19.057 27.08L32.414 59.35z"
            fill={firstLayer.color}
            style={{ mixBlendMode: 'screen' }}
            transform={`
              translate(${firstLayer.translateX} ${firstLayer.translateY})
              rotate(${firstLayer.rotate} 30 30)
              scale(${firstLayer.scale})
            `}
          />
          <path
            filter={`url(#${filterId})`}
            style={{ mixBlendMode: 'multiply' }}
            d="M22.216 24L0 46.75l14.108 38.129L78 86l-3.081-59.276-22.378 4.005 12.972 20.186-23.35 27.395L22.215 24z"
            fill={secondLayer.color}
            transform={`
              translate(${secondLayer.translateX} ${secondLayer.translateY})
              rotate(${secondLayer.rotate} 30 30)
              scale(${secondLayer.scale})
            `}
          />
          {thirdLayer && (
            <path
              filter={`url(#${filterId})`}
              style={{ mixBlendMode: 'soft-light' }}
              d="M45.5 8.5L58 21v20L45.5 54.5 28 41V21l17.5-12.5z"
              fill={thirdLayer.color}
              transform={`
                translate(${thirdLayer.translateX} ${thirdLayer.translateY})
                rotate(${thirdLayer.rotate} 30 30)
                scale(${thirdLayer.scale})
              `}
            />
          )}
          {fourthLayer && (
            <path
              filter={`url(#${filterId})`}
              style={{ mixBlendMode: 'overlay' }}
              d="M15 35L30 15l25 10-5 30-25 5-10-25z"
              fill={fourthLayer.color}
              transform={`
                translate(${fourthLayer.translateX} ${fourthLayer.translateY})
                rotate(${fourthLayer.rotate} 30 30)
                scale(${fourthLayer.scale})
              `}
            />
          )}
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
