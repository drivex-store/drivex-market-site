// Variable Mapping: c -> transitionConfigs, u -> defaultTransition, d -> lightPaths

// NOTE: module id: 791141
export const transitionConfigs = {
  app: {
    mechanism: 'fade',
    leave: { duration: 0.3, ease: 'power4.out' },
    enter: { duration: 0.4, ease: 'power4.out' },
  },
  sectionFade: {
    mechanism: 'fade',
    leave: { duration: 0.35, ease: 'power2.out' },
    enter: { duration: 0.5, ease: 'power2.out' },
  },
  marketing: {
    mechanism: 'ground',
    in: { duration: 0.3, ease: 'expo.out' },
    out: { duration: 0.4, ease: 'expo.out' },
  },
  auth: null,
  admin: {
    mechanism: 'fade',
    leave: { duration: 0.3, ease: 'power4.out' },
    enter: { duration: 0.5, ease: 'power4.out' },
  },
  standalone: {
    mechanism: 'ground',
    in: { duration: 0.3, ease: 'expo.out' },
    out: { duration: 0.4, ease: 'expo.out' },
  },
};

// NOTE: module id: 791141
export const defaultTransition = transitionConfigs.marketing;

// NOTE: module id: 791141
export const lightPaths = ['/pricing', '/kits', '/roadmap'];
