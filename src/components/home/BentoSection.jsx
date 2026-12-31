'use client';

// Variable Mapping: s -> AWARD_HEIGHTS, c -> award, u -> formats, d -> agent, f -> valueHeight, m -> values, h -> CODE_OFFSETS, p -> code, g -> weekly, v -> Tile

import { useRef } from 'react';
import {
  EASE_ANNNIMATE_IN_OUT,
  IsometricScene,
  setBoxAccent,
  useIsometricTimeline,
} from '@/components/animations/Isometricscene'; // NOTE: module id: 576720
import { t } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import AnimatedHeading from '@/components/animations/AnimatedHeading'; // NOTE: module id: 963160
import Button from '@/components/ui/Button'; // NOTE: module id: 687989
import RevealText from '@/components/RevealText'; // NOTE: module id: 460391

const AWARD_HEIGHTS = [50, 80, 32];

const award = {
  model: () => [
    ...[-1, 0, 1].map((offset, index) => ({
      x: -24 + offset * 50,
      y: -24 - offset * 50,
      z: 0,
      w: 48,
      d: 48,
      h: AWARD_HEIGHTS[index],
    })),
    { x: -12, y: -12, z: AWARD_HEIGHTS[1], w: 24, d: 24, h: 24, accent: true },
  ],
  cycle: (timeline, model) => {
    timeline
      .to(
        model.slice(0, 3),
        { h: 6, duration: 0.6, ease: EASE_ANNNIMATE_IN_OUT, stagger: 0.05 },
        0,
      )
      .to(model[3], { z: 6, duration: 0.6, ease: EASE_ANNNIMATE_IN_OUT }, 0.05)
      .to(
        model[0],
        { h: AWARD_HEIGHTS[0], duration: 0.8, ease: EASE_ANNNIMATE_IN_OUT },
        0.9,
      )
      .to(
        model[2],
        { h: AWARD_HEIGHTS[2], duration: 0.8, ease: EASE_ANNNIMATE_IN_OUT },
        1,
      )
      .to(
        model[1],
        { h: AWARD_HEIGHTS[1], duration: 0.9, ease: EASE_ANNNIMATE_IN_OUT },
        1.15,
      )
      .to(
        model[3],
        { z: AWARD_HEIGHTS[1], duration: 0.9, ease: EASE_ANNNIMATE_IN_OUT },
        1.15,
      )
      .to({}, { duration: 0.5 });
  },
};

export const formats = {
  model: () =>
    [-1, 0, 1].map((offset) => ({
      x: -28 + offset * 52,
      y: -28 - offset * 52,
      z: 0,
      w: 56,
      d: 56,
      h: 56,
      accent: offset === 0,
    })),
  cycle: (timeline, model) => {
    timeline.to(
      model,
      { x: -28, y: -28, duration: 0.7, ease: EASE_ANNNIMATE_IN_OUT },
      0,
    );
    model.forEach((box) => {
      timeline.to(
        box,
        { x: box.x, y: box.y, duration: 0.8, ease: EASE_ANNNIMATE_IN_OUT },
        1,
      );
    });
    timeline.to({}, { duration: 0.5 });
  },
};

const agent = {
  model: () => {
    const boxes = [];

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        if (row !== 1 || col !== 1) {
          boxes.push({
            x: -68 + row * 48,
            y: -68 + col * 48,
            z: 0,
            w: 40,
            d: 40,
            h: 4,
            depth: row + col,
          });
        }
      }
    }

    boxes.sort((a, b) => a.depth - b.depth);
    const insertIndex = boxes.findIndex((box) => box.depth > 2);

    boxes.splice(
      insertIndex,
      0,
      { x: -20, y: -20, z: 0, w: 40, d: 40, h: 0, dashed: true },
      {
        x: -20,
        y: -20,
        z: 0,
        w: 40,
        d: 40,
        h: 40,
        accent: true,
        piece: true,
      },
    );

    return boxes;
  },
  cycle: (timeline, model) => {
    const piece = model.find((box) => box.piece);

    timeline
      .to(piece, { z: 80, duration: 0.7, ease: EASE_ANNNIMATE_IN_OUT }, 0)
      .to(piece, { z: 0, duration: 0.7, ease: EASE_ANNNIMATE_IN_OUT }, 1)
      .to({}, { duration: 0.6 });
  },
};

const valueHeight = (index) => 14 + 96 * (1 - Math.pow(2, (-10 * index) / 8));

export const values = {
  model: () =>
    Array.from({ length: 9 }, (_, index) => ({
      x: -66 + index * 16,
      y: -32,
      z: 0,
      w: 5,
      d: 64,
      h: valueHeight(index),
      accent: index === 8,
    })),
  cycle: (timeline, model) => {
    const state = { v: 0 };
    const syncHeights = () => {
      model.forEach((box, index) => {
        box.h =
          valueHeight(index) +
          (14 + (index / 8) * 96 - valueHeight(index)) * state.v;
      });
    };

    timeline
      .to(
        state,
        {
          v: 1,
          duration: 0.9,
          ease: EASE_ANNNIMATE_IN_OUT,
          onUpdate: syncHeights,
        },
        0,
      )
      .to(
        state,
        {
          v: 0,
          duration: 0.9,
          ease: EASE_ANNNIMATE_IN_OUT,
          onUpdate: syncHeights,
        },
        1.3,
      )
      .to({}, { duration: 0.5 });
  },
};

const CODE_OFFSETS = [
  [-18, 10],
  [14, -16],
  [-10, -14],
  [16, 12],
];

const code = {
  model: () =>
    CODE_OFFSETS.map((_, index) => ({
      x: -45,
      y: -45,
      z: index * 16,
      w: 90,
      d: 90,
      h: 10,
      accent: index === CODE_OFFSETS.length - 1,
    })),
  cycle: (timeline, model) => {
    model.forEach((box, index) => {
      timeline.to(
        box,
        {
          x: box.x + CODE_OFFSETS[index][0],
          y: box.y + CODE_OFFSETS[index][1],
          duration: 0.6,
          ease: EASE_ANNNIMATE_IN_OUT,
        },
        index * 0.05,
      );
    });
    model.forEach((box, index) => {
      timeline.to(
        box,
        {
          x: box.x,
          y: box.y,
          duration: 0.8,
          ease: EASE_ANNNIMATE_IN_OUT,
        },
        0.9 + (model.length - 1 - index) * 0.05,
      );
    });
    timeline.to({}, { duration: 0.5 });
  },
};

export const weekly = {
  model: () => [
    ...Array.from({ length: 9 }, (_, index) => ({
      x: -117 + index * 26,
      y: -40,
      z: 0,
      w: 4,
      d: 80,
      h: 110,
      accent: index === 8,
    })),
    { x: 117, y: -40, z: 0, w: 4, d: 80, h: 110, accent: true, o: 0 },
  ],
  cycle: (timeline, model, elements) => {
    model.slice(0, 9).forEach((box, index) => {
      timeline.to(
        box,
        {
          x: -117 + (index - 1) * 26,
          duration: 0.8,
          ease: EASE_ANNNIMATE_IN_OUT,
        },
        0,
      );
    });
    timeline
      .to(
        elements[0],
        { opacity: 0, duration: 0.8, ease: EASE_ANNNIMATE_IN_OUT },
        0,
      )
      .add(() => setBoxAccent(elements[8], false), 0.15)
      .to(
        model[9],
        { x: 91, duration: 0.8, ease: EASE_ANNNIMATE_IN_OUT },
        0.1,
      )
      .to(
        elements[9],
        { opacity: 1, duration: 0.8, ease: EASE_ANNNIMATE_IN_OUT },
        0.1,
      )
      .to({}, { duration: 0.5 })
      .add(() => {
        model.slice(0, 9).forEach((box, index) => {
          box.x = -117 + index * 26;
        });
        model[9].x = 117;
      })
      .set(elements[0], { opacity: 1 })
      .add(() => setBoxAccent(elements[8], true))
      .set(elements[9], { opacity: 0 });
  },
};

export function Tile({ className = '', fig, title, line, children = null }) {
  const scopeRef = useRef(null);
  const { rest, onEnter, onLeave } = useIsometricTimeline(scopeRef, fig);

  return (
    <div
      ref={scopeRef}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={`col-span-12 flex flex-col gap-32 bg-background p-24 lg:p-40 ${className}`}
    >
      <div
        aria-hidden="true"
        className="flex h-[160px] items-center justify-center md:h-[200px] lg:h-[260px]"
      >
        <IsometricScene boxes={rest} />
      </div>
      <div className="flex flex-col gap-8">
        <h3 className="text-body font-medium">{title}</h3>
        <p className="text-body-sm max-w-[44ch] text-foreground-muted">{line}</p>
      </div>
      {children}
    </div>
  );
}

// NOTE: module id: 392197
export default function BentoSection({ count = 0 }) {
  const renderTile = (key, fig, className, params) => (
    <Tile
      key={key}
      className={className}
      fig={fig}
      title={t(`home-v3.bento.${key}.title`)}
      line={t(`home-v3.bento.${key}.line`, params)}
    />
  );

  return (
    <section
      data-theme="dark"
      className="bg-background py-64 text-foreground lg:py-160"
    >
      <div className="v2-container flex flex-col gap-48 lg:gap-64">
        <AnimatedHeading
          as="h2"
          sizeClass="text-h2"
          className="max-w-[18ch] font-medium text-balance"
          trigger="scroll"
        >
          {t('home-v3.bento.headline')}
        </AnimatedHeading>
        <div className="v3-rail grid grid-cols-12 gap-px border border-border bg-border [--rail-gap:0px] max-md:border-0 max-md:bg-transparent max-md:*:border-y max-md:*:border-r max-md:*:border-border max-md:[&>:first-child]:border-l">
          {renderTile('award', award, 'md:col-span-6 lg:col-span-5')}
          {renderTile('agent', agent, 'md:col-span-6 lg:col-span-4')}
          {renderTile('formats', formats, 'md:col-span-6 lg:col-span-3')}
          {renderTile('values', values, 'md:col-span-6 lg:col-span-3')}
          {renderTile('code', code, 'md:col-span-6 lg:col-span-4')}
          {renderTile('weekly', weekly, 'md:col-span-6 lg:col-span-5', {
            count,
          })}
        </div>
        <RevealText trigger="scroll" className="flex justify-center">
          <Button href="/animations" theme="brand">
            {t('home-v3.bento.browse')}
          </Button>
        </RevealText>
      </div>
    </section>
  );
}
