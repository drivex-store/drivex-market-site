// Variable Mapping: u -> ref, D -> target, e -> observer
import { useEffect } from 'react';

// NOTE: module id: 771267
export function useBrandPulse(ref) {
  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      target.getAnimations({ subtree: true }).forEach((animation) => {
        if (entry.isIntersecting) animation.play();
        else animation.pause();
      });
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [ref]);
}
