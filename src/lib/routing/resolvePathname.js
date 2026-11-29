// Variable Mapping: l -> resolvePathname, e -> href, t -> target

// NOTE: module id: 676040
export function resolvePathname(href) {
  if (!href) return null;
  if (typeof href === 'object' && href.pathname) return href.pathname;

  const target = typeof href === 'object' ? href.toString() : href;
  try {
    if (target.startsWith('http://') || target.startsWith('https://')) return new URL(target).pathname;
    const [pathname] = target.split(/[?#]/);
    return pathname || '/';
  } catch {
    return target;
  }
}
