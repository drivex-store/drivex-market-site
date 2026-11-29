'use client';

/*
 * Variable Mapping: l -> defaultLayout, e -> images, s -> className, o -> cursorRef,
 * i -> layout, c -> entrance, u -> driftVx, d -> driftVy, f -> ref, m -> grid,
 * h -> rootRef, x -> wrapperRef, p -> tilesRef, g -> position, b -> drag,
 * v -> viewport, C -> drift, y -> frameRef, w -> lastTime, j -> visible,
 * k -> revealed, N -> tiles, L -> bindTile, H -> reveal
 */
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { gsap } from 'gsap';
import { formatImageUrl } from '@/lib/utils/formatImageUrl'; // NOTE: module id: 632021

const defaultLayout = { cardW: 320, cardH: 180, gap: 48, cols: 6, rowCount: 6, offsetX: 184 };

// NOTE: module id: 73062
export const LibraryShowcase = forwardRef(function ({
  images, className = '', cursorRef = null, layout = null,
  entrance = null, driftVx = -28, driftVy = -14,
}, ref) {
  const grid = useMemo(() => ({ ...defaultLayout, ...(layout || {}) }), [layout]);
  const rootRef = useRef(null);
  const wrapperRef = useRef(null);
  const tilesRef = useRef([]);
  const position = useRef({ current: { x: 0, y: 0 }, target: { x: 0, y: 0 } });
  const drag = useRef({ active: false, startX: 0, startY: 0, baseX: 0, baseY: 0 });
  const viewport = useRef({ w: 0, h: 0 });
  const drift = useRef({ enabled: true, vx: driftVx, vy: driftVy });
  drift.current.vx = driftVx;
  drift.current.vy = driftVy;
  const frameRef = useRef(0);
  const lastTime = useRef(0);
  const visible = useRef(true);
  const revealed = useRef(false);

  const tiles = useMemo(() => {
    const result = [];
    const strideX = grid.cardW + grid.gap;
    const strideY = grid.cardH + grid.gap;
    let index = 0;
    for (let row = 0; row < grid.rowCount; row++) {
      const offsetX = row % 2 === 0 ? grid.offsetX : 0;
      const y = row * strideY;
      for (let col = 0; col < grid.cols; col++) {
        const x = offsetX + col * strideX;
        const image = images[index % images.length];
        result.push({ x, y, src: formatImageUrl(image, { width: 640 }) });
        index++;
      }
    }
    return result;
  }, [images, grid]);

  const bindTile = useCallback((index) => (element) => {
    if (!element) return;
    if (!tilesRef.current[index]) tilesRef.current[index] = {};
    const tile = tilesRef.current[index];
    tile.el = element;
    tile.img = element.querySelector('img');
    tile.x = tiles[index].x;
    tile.y = tiles[index].y;
    tile.w = grid.cardW;
    tile.h = grid.cardH;
    tile.extraX = 0;
    tile.extraY = 0;
    if (entrance === 'center-out' && !revealed.current) element.style.opacity = '0';
  }, [tiles, grid, entrance]);

  const reveal = useCallback(() => {
    if (entrance !== 'center-out' || revealed.current) return;
    revealed.current = true;
    const size = viewport.current;
    const centerX = size.w / 2;
    const centerY = size.h / 2;
    const offset = position.current.current;
    tilesRef.current.forEach((tile) => {
      if (!tile?.el) return;
      const distance = Math.hypot(
        tile.x + offset.x + (tile.extraX || 0) + tile.w / 2 - centerX,
        tile.y + offset.y + (tile.extraY || 0) + tile.h / 2 - centerY,
      );
      gsap.to(tile.el, {
        opacity: 1, duration: 0.6, ease: 'power2.out', delay: 0.0016 * distance, overwrite: true,
      });
    });
  }, [entrance]);

  useImperativeHandle(ref, () => ({ reveal }), [reveal]);

  useEffect(() => {
    if (entrance !== 'center-out') return;
    const timer = window.setTimeout(reveal, 4000);
    return () => window.clearTimeout(timer);
  }, [entrance, reveal]);

  useEffect(() => {
    const root = rootRef.current;
    const wrapper = wrapperRef.current;
    if (!root || !wrapper) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    drift.current.enabled = !reducedMotion;
    const loopWidth = grid.cols * (grid.cardW + grid.gap);
    const loopHeight = grid.rowCount * (grid.cardH + grid.gap);

    const measureViewport = () => {
      const bounds = root.getBoundingClientRect();
      viewport.current.w = bounds.width;
      viewport.current.h = bounds.height;
    };
    measureViewport();
    position.current.current.x = position.current.target.x = -(0.1 * viewport.current.w);
    position.current.current.y = position.current.target.y = -(0.1 * viewport.current.h);
    const observer = new IntersectionObserver((entries) => {
      visible.current = entries[0]?.isIntersecting ?? true;
    }, { rootMargin: '200px' });
    observer.observe(root);
    window.addEventListener('resize', measureViewport);

    const startDrag = (x, y) => {
      drag.current.active = true;
      drag.current.startX = x;
      drag.current.startY = y;
      drag.current.baseX = position.current.target.x;
      drag.current.baseY = position.current.target.y;
      wrapper.classList.add('is-dragging');
      if (!reducedMotion) {
        tilesRef.current.forEach((tile) => {
          if (tile?.img) gsap.to(tile.img, { scale: 0.95, duration: 0.3, ease: 'expo.out', overwrite: true });
        });
      }
    };
    const moveDrag = (x, y) => {
      if (!drag.current.active) return;
      position.current.target.x = drag.current.baseX + (x - drag.current.startX);
      position.current.target.y = drag.current.baseY + (y - drag.current.startY);
    };
    const endDrag = () => {
      if (!drag.current.active) return;
      drag.current.active = false;
      wrapper.classList.remove('is-dragging');
      tilesRef.current.forEach((tile) => {
        if (tile?.img) gsap.to(tile.img, { scale: 1, duration: 0.3, ease: 'expo.out', overwrite: true });
      });
    };
    const onMouseDown = (event) => {
      if (event.button === 0) {
        event.preventDefault();
        startDrag(event.clientX, event.clientY);
      }
    };
    const onMouseMove = (event) => moveDrag(event.clientX, event.clientY);
    const onMouseUp = () => endDrag();
    const onTouchStart = (event) => {
      const touch = event.touches[0];
      startDrag(touch.clientX, touch.clientY);
    };
    const onTouchMove = (event) => {
      if (!drag.current.active) return;
      event.preventDefault();
      const touch = event.touches[0];
      moveDrag(touch.clientX, touch.clientY);
    };
    const onTouchEnd = () => endDrag();
    wrapper.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    wrapper.addEventListener('touchstart', onTouchStart, { passive: true });
    wrapper.addEventListener('touchmove', onTouchMove, { passive: false });
    wrapper.addEventListener('touchend', onTouchEnd);

    const onPointerEnter = () => {
      cursorRef?.current?.setLabel?.('Drag');
    };
    const onPointerLeave = () => {
      cursorRef?.current?.clearLabel?.();
    };
    wrapper.addEventListener('pointerenter', onPointerEnter);
    wrapper.addEventListener('pointerleave', onPointerLeave);

    const update = (time) => {
      frameRef.current = requestAnimationFrame(update);
      if (!visible.current) {
        lastTime.current = time;
        return;
      }
      const elapsed = lastTime.current ? (time - lastTime.current) / 1000 : 0;
      lastTime.current = time;
      if (drift.current.enabled && !drag.current.active && elapsed > 0) {
        position.current.target.x += drift.current.vx * elapsed;
        position.current.target.y += drift.current.vy * elapsed;
      }
      const offset = position.current;
      offset.current.x += (offset.target.x - offset.current.x) * 0.08;
      offset.current.y += (offset.target.y - offset.current.y) * 0.08;
      const size = viewport.current;
      tilesRef.current.forEach((tile) => {
        if (!tile?.el) return;
        let x = tile.x + offset.current.x + tile.extraX;
        let y = tile.y + offset.current.y + tile.extraY;
        while (x + tile.w < 0) {
          tile.extraX += loopWidth;
          x += loopWidth;
        }
        while (x > size.w) {
          tile.extraX -= loopWidth;
          x -= loopWidth;
        }
        while (y + tile.h < 0) {
          tile.extraY += loopHeight;
          y += loopHeight;
        }
        while (y > size.h) {
          tile.extraY -= loopHeight;
          y -= loopHeight;
        }
        tile.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    };
    frameRef.current = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(frameRef.current);
      observer.disconnect();
      window.removeEventListener('resize', measureViewport);
      wrapper.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      wrapper.removeEventListener('touchstart', onTouchStart);
      wrapper.removeEventListener('touchmove', onTouchMove);
      wrapper.removeEventListener('touchend', onTouchEnd);
      wrapper.removeEventListener('pointerenter', onPointerEnter);
      wrapper.removeEventListener('pointerleave', onPointerLeave);
      cursorRef?.current?.clearLabel?.();
      tilesRef.current.forEach((tile) => {
        if (tile?.img) gsap.killTweensOf(tile.img);
      });
    };
  }, [grid]);

  return (
    <div ref={rootRef} className={`library-showcase relative h-full w-full overflow-hidden ${className}`.trim()} aria-hidden="true">
      <div ref={wrapperRef} className="library-showcase-wrap absolute inset-0 cursor-grab select-none [&.is-dragging]:cursor-grabbing">
        {tiles.map((tile, index) => (
          <div
            key={index}
            ref={bindTile(index)}
            className="absolute left-0 top-0 will-change-transform"
            style={{ width: `${grid.cardW}px`, height: `${grid.cardH}px` }}
          >
            <img
              src={tile.src}
              alt=""
              loading="lazy"
              draggable="false"
              className="block object-cover opacity-90 transition-opacity duration-300 hover:opacity-100"
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        ))}
      </div>
    </div>
  );
});
