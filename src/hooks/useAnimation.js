// Variable Mapping: d -> useAnimation, e -> animation
import { useContext } from 'react';
import { AnimationContext, defaultAnimation } from '@/providers/AnimationContext'; // NOTE: module id: 488463

// NOTE: module id: 488463
export function useAnimation() {
  const animation = useContext(AnimationContext);
  return animation || defaultAnimation;
}
