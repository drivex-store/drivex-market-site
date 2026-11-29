// Variable Mapping: l -> AnimationContext, c -> defaultAnimation
import { createContext } from 'react';

// NOTE: module id: 488463
export const AnimationContext = createContext(null);

// NOTE: module id: 488463
export const defaultAnimation = {
  revealed: false,
  revealPage: () => {},
  whenRevealed: () => {},
  addReadyGate: () => () => {},
  onGatesClear: () => () => {},
  triggerPageEnter: () => {},
  getHasTriggered: () => false,
};
