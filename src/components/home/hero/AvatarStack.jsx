'use client';

// Variable Mapping: s -> FALLBACK_AVATARS, c -> DEFAULT_NAMES, g -> rootRef, v -> itemRefs, x -> labelRef

import { useRef } from 'react';
import gsap from 'gsap';
import { useRevealTimeline } from '@/hooks/useRevealTimeline'; // NOTE: module id: 228414
import { EASE_ANNNIMATE } from '@/components/animations/Isometricscene'; // NOTE: module id: 576720
import { getTestimonial } from '@/lib/testimonials'; // NOTE: module id: 967791
import { t } from '@/lib/i18n/translate'; // NOTE: module id: 398682

const FALLBACK_AVATARS = {
  'Jordan Gilroy': '/imgs/jordan_avatar.avif',
  'Elliott Mangham': '/imgs/elliott_avatar.avif',
};

const DEFAULT_NAMES = [
  'Kyle Craven',
  'Matt Thompson',
  'Jordan Gilroy',
  'Elliott Mangham',
  'Edoardo Lunardi',
];

// NOTE: module id: 192739
export default function AvatarStack({
  names = DEFAULT_NAMES,
  label = t('home-v3.hero.facesLabel'),
  tone = 'muted',
  trigger = 'pageEnter',
  delay = 0,
  className = '',
}) {
  const faces = names
    .map((name) => ({
      name,
      src: getTestimonial(name)?.avatarSrc || FALLBACK_AVATARS[name],
    }))
    .filter((face) => face.src);

  const rootRef = useRef(null);
  const itemRefs = useRef([]);
  const labelRef = useRef(null);

  useRevealTimeline(rootRef, {
    mode: trigger === 'pageEnter' ? 'hero' : 'scroll',
    deps: [delay],
    build: () =>
      gsap
        .timeline({ paused: true, defaults: { ease: EASE_ANNNIMATE } })
        .fromTo(
          itemRefs.current.filter(Boolean),
          { autoAlpha: 0, scale: 0.5 },
          { autoAlpha: 1, scale: 1, duration: 0.6, stagger: 0.05 },
          delay,
        )
        .fromTo(
          labelRef.current,
          { autoAlpha: 0, x: -8 },
          { autoAlpha: 1, x: 0, duration: 0.6 },
          delay + 0.25,
        ),
  });

  return (
    <div ref={rootRef} className={`flex items-center gap-12 ${className}`}>
      <ul className="flex">
        {faces.map((face, index) => (
          <li
            key={face.name}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            className="relative size-32 overflow-hidden rounded-full not-first:-ml-12"
            style={{ zIndex: faces.length - index }}
          >
            <img
              src={face.src}
              alt={face.name}
              className="absolute inset-0 object-cover"
              style={{ width: '100%', height: '100%' }}
            />
          </li>
        ))}
      </ul>
      <p
        ref={labelRef}
        className={`text-body-sm text-left ${tone === 'light' ? 'text-foreground-reading' : 'text-foreground-muted'}`}
      >
        {label}
      </p>
    </div>
  );
}
