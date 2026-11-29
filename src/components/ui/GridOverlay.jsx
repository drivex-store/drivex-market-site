'use client';

// Variable Mapping: e -> visible, n -> setVisible, o -> direction, i -> setDirection, a -> hidden
import { useEffect, useState } from 'react';

// NOTE: module id: 830380
export function GridOverlay() {
  const [visible, setVisible] = useState(false);
  const [direction, setDirection] = useState(null);

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key === 'g') {
        event.preventDefault();
        setVisible((open) => {
          setDirection(open ? 'out' : 'in');
          return !open;
        });
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (direction !== 'out') return;
    const timer = setTimeout(() => setDirection(null), 1830);
    return () => clearTimeout(timer);
  }, [direction, 1830]);

  const hidden = !visible && direction !== 'out';
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[9999]"
      style={{ visibility: hidden ? 'hidden' : 'visible' }}
      aria-hidden="true"
    >
      <div className="v2-container h-full">
        <div className="grid grid-cols-12 gap-16 h-full">
          {Array.from({ length: 12 }).map((_, index) => (
            <div
              key={index}
              className="h-full origin-top"
              style={{
                background: 'color-mix(in srgb, var(--brand) 10%, transparent)',
                transform: visible ? 'scaleY(1)' : 'scaleY(0)',
                transitionProperty: 'transform',
                transitionDuration: '1500ms',
                transitionTimingFunction: 'var(--ease-power3-in-out)',
                transitionDelay: `${30 * index}ms`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
