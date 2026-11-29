// Variable Mapping: e -> pathname, t -> href, r -> target

// NOTE: module id: 76624
export function isNavPathActive(pathname, href) {
  if (!pathname || !href) return false;
  const target = href.split(/[?#]/)[0];
  return !!target.startsWith('/') && (
    target === '/' ? pathname === '/' : pathname === target || pathname.startsWith(`${target}/`)
  );
}
