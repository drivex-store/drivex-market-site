'use client';

// Variable Mapping: a -> prefersReducedMotion, s -> COS_30, l -> projectIso, h -> formatPoint, u -> getBoxFaces, c -> BASE_FACE_OPACITIES, g -> ACCENT_FACE_OPACITIES, f -> computeViewBox, p -> DEFAULT_BOX_CLASS, d -> ACCENT_BOX_CLASS

import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(CustomEase);
CustomEase.create('annnimateInOut', 'M0,0 C0.7,0 0.16,1 1,1');
CustomEase.create('annnimate', 'M0,0 C0.3,0.9 0.1,1 1,1');

export const EASE_ANNNIMATE = 'annnimate';

export const EASE_ANNNIMATE_IN_OUT = 'annnimateInOut';

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const COS_30 = Math.cos(Math.PI / 6);

const projectIso = (x, y, z) => [(x - y) * COS_30, (x + y) * 0.5 - z];

export const formatPoint = (point) =>
  `${point[0].toFixed(2)},${point[1].toFixed(2)}`;

export function getBoxFaces({ x, y, z, w, d, h }) {
  return [
    [
      projectIso(x, y + d, z),
      projectIso(x + w, y + d, z),
      projectIso(x + w, y + d, z + h),
      projectIso(x, y + d, z + h),
    ],
    [
      projectIso(x + w, y, z),
      projectIso(x + w, y + d, z),
      projectIso(x + w, y + d, z + h),
      projectIso(x + w, y, z + h),
    ],
    [
      projectIso(x, y, z + h),
      projectIso(x + w, y, z + h),
      projectIso(x + w, y + d, z + h),
      projectIso(x, y + d, z + h),
    ],
  ];
}

const BASE_FACE_OPACITIES = [0.46, 0.4, 0.52];
const ACCENT_FACE_OPACITIES = [0.75, 0.88, 1];

export function computeViewBox(boxes, padding = 24) {
  const points = boxes
    .filter((box) => box.o !== 0)
    .flatMap((box) => getBoxFaces(box).flat());
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const minX = Math.min(...xs) - padding;
  const minY = Math.min(...ys) - padding;

  return `${minX} ${minY} ${Math.max(...xs) + padding - minX} ${Math.max(...ys) + padding - minY}`;
}

const DEFAULT_BOX_CLASS = 'fill-background text-foreground';
const ACCENT_BOX_CLASS = 'fill-background text-brand';

export const setBoxAccent = (element, isAccent) => {
  element.setAttribute('class', isAccent ? ACCENT_BOX_CLASS : DEFAULT_BOX_CLASS);
  [...element.children].forEach((child, index) => {
    child.setAttribute(
      'stroke-opacity',
      (isAccent ? ACCENT_FACE_OPACITIES : BASE_FACE_OPACITIES)[index],
    );
  });
};

// NOTE: module id: 576720
export function IsometricScene({ boxes }) {
  return (
    <svg
      viewBox={computeViewBox(boxes)}
      className="h-full w-full overflow-visible"
      strokeLinejoin="miter"
    >
      {boxes.map((box, boxIndex) => (
        <g
          key={boxIndex}
          data-box
          className={box.accent ? ACCENT_BOX_CLASS : DEFAULT_BOX_CLASS}
          strokeDasharray={box.dashed ? '3 3' : undefined}
          style={box.o != null ? { opacity: box.o } : undefined}
        >
          {getBoxFaces(box).map((face, faceIndex) => (
            <polygon
              key={faceIndex}
              points={face.map(formatPoint).join(' ')}
              stroke="currentColor"
              strokeOpacity={
                (box.accent ? ACCENT_FACE_OPACITIES : BASE_FACE_OPACITIES)[
                  faceIndex
                ]
              }
              strokeDasharray={faceIndex !== 0 || box.dashed ? undefined : '2 1.5'}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

export function useIsometricTimeline(scopeRef, spec, extraDeps = []) {
  const timelineRef = useRef(null);
  const isHoveredRef = useRef(false);
  const rest = useMemo(() => spec.model(), [spec, ...extraDeps]);

  useGSAP(
    () => {
      const boxElements = gsap.utils.selector(scopeRef.current)('[data-box]');
      const model = spec.model();
      const timeline = gsap.timeline({
        paused: true,
        onUpdate: () => {
          model.forEach((box, boxIndex) => {
            getBoxFaces(box).forEach((face, faceIndex) => {
              boxElements[boxIndex]?.children[faceIndex]?.setAttribute(
                'points',
                face.map(formatPoint).join(' '),
              );
            });
          });
        },
        onComplete: () => !spec.hold && isHoveredRef.current && timeline.restart(),
      });

      spec.cycle(timeline, model, boxElements);
      timelineRef.current = timeline;

      return () => timeline.kill();
    },
    { scope: scopeRef, dependencies: [spec, ...extraDeps] },
  );

  return {
    rest,
    onEnter: () => {
      isHoveredRef.current = true;
      const timeline = timelineRef.current;

      if (!prefersReducedMotion() && timeline) {
        if (spec.hold) {
          timeline.play();
        } else if (!timeline.isActive()) {
          timeline.restart();
        }
      }
    },
    onLeave: () => {
      isHoveredRef.current = false;

      if (spec.hold) {
        timelineRef.current?.reverse();
      }
    },
    play: () => {
      isHoveredRef.current = false;
      const timeline = timelineRef.current;

      if (!prefersReducedMotion() && timeline) {
        timeline.restart();
      }
    },
  };
}