// Variable Mapping: i -> useRouterTransition, e -> transition
import { useContext } from 'react';
import { TransitionContext } from '@/providers/TransitionContext'; // NOTE: module id: 406262

// NOTE: module id: 406262
export function useRouterTransition() {
  const transition = useContext(TransitionContext);
  if (!transition) throw Error('useRouterTransition must be used within TransitionProvider');
  return transition;
}
