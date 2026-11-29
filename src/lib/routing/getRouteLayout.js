// Variable Mapping: e -> pathname, t -> basePath, n -> rule, r -> suffix, a -> edgeToEdge
import { routeLayoutRules } from '@/lib/config/routes.config'; // NOTE: module id: 107255

// NOTE: module id: 107255
export function getRouteLayout(pathname) {
  for (const [basePath, rule] of Object.entries(routeLayoutRules)) {
    if (pathname !== basePath && !pathname.startsWith(`${basePath}/`)) continue;

    const suffix = pathname === basePath ? null : pathname.slice(basePath.length + 1).replace(/\/$/, '');
    const edgeToEdge = typeof rule.edgeToEdge === 'function'
      ? !!rule.edgeToEdge(suffix)
      : rule.edgeToEdge === 'subtree' || (rule.edgeToEdge === 'exact' && suffix === null);
    return {
      public: !!rule.public,
      edgeToEdge,
      sidebar: !!rule.sidebar && suffix === null,
      movesTransitionContent: typeof rule.movesTransitionContent === 'function' && !!rule.movesTransitionContent(suffix),
    };
  }

  return { public: false, edgeToEdge: false, sidebar: false, movesTransitionContent: false };
}
