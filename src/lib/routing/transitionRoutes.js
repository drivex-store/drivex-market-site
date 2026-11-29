// Variable Mapping: p -> getGroundTheme, f -> getTransitionConfig, g -> getLayoutGroup, v -> firstSegment, y -> isSameSection
import { getRouteGroup } from '@/lib/routing/getRouteGroup'; // NOTE: module id: 107255
import { defaultTransition, lightPaths, transitionConfigs } from '@/lib/config/transition.config'; // NOTE: module id: 791141

// NOTE: module id: 791141
export function getGroundTheme(pathname) {
  const normalized = (pathname || '').split(/[?#]/)[0].replace(/(.)\/$/, '$1');
  return lightPaths.includes(normalized) ? 'light' : 'dark';
}

// NOTE: module id: 791141
export function getTransitionConfig(group) {
  return group in transitionConfigs ? transitionConfigs[group] : defaultTransition;
}

// NOTE: module id: 791141
export function getLayoutGroup(pathname) {
  const group = getRouteGroup(pathname);
  if (group !== 'app') return group;
  return typeof document !== 'undefined' && document.querySelector('[data-anon-app-shell]') ? 'marketing' : group;
}

function firstSegment(pathname) {
  return (pathname && typeof pathname === 'string' &&
    pathname.split('?')[0].split('#')[0].split('/').filter(Boolean)[0]) || '';
}

// NOTE: module id: 791141
export function isSameSection(currentPath, targetPath) {
  const current = firstSegment(currentPath);
  const target = firstSegment(targetPath);
  return current !== '' && current === target;
}
