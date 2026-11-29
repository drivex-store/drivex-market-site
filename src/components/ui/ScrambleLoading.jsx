'use client';

/*
 * Variable Mapping: e -> text, r -> className, n -> duration, i -> holdMs,
 * s -> ref, o -> scramble, c -> kill, e (timer) -> timer, a -> disposed, t -> run
 */
import { useEffect } from 'react';
import { useScramble } from '@/hooks/useScramble'; // NOTE: module id: 798851

// NOTE: module id: 531530
export function ScrambleLoading({ text = 'Loading', className = '', duration = 0.65, holdMs = 950 }) {
  const { ref, scramble, kill } = useScramble();

  useEffect(() => {
    let timer = null;
    let disposed = false;

    const run = () => {
      if (disposed) return;
      scramble({
        duration,
        onComplete: () => {
          if (!disposed) timer = setTimeout(run, holdMs);
        },
      });
    };

    timer = setTimeout(run, 150);
    return () => {
      disposed = true;
      if (timer) clearTimeout(timer);
      kill();
    };
  }, [scramble, kill, duration, holdMs]);

  return <span ref={ref} className={className} aria-label={text}>{text}</span>;
}
