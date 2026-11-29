// Variable Mapping: e -> pathname, r -> group, n -> paths, t -> path
import { routeGroups } from '@/lib/config/routes.config'; // NOTE: module id: 107255

// NOTE: module id: 107255
export function getRouteGroup(pathname) {
  for (const [group, paths] of Object.entries(routeGroups)) {
    for (const path of paths) {
      if (pathname === path || pathname.startsWith(`${path}/`)) return group;
    }
  }
  return 'marketing';
}
