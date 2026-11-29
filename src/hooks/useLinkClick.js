// Variable Mapping: e -> href, a -> replace, i -> onClick, o -> router, t -> event
import { useContext } from 'react';
import { TransitionRouterContext } from '@/providers/TransitionRouterContext'; // NOTE: module id: 676040
import { setPendingTransitionPath } from '@/lib/routing/pendingTransitionPath'; // NOTE: module id: 842365

// NOTE: module id: 995289
export function useLinkClick(href, { replace = false, onClick } = {}) {
  const router = useContext(TransitionRouterContext);

  return (event) => {
    onClick?.(event);
    if (event.defaultPrevented || !router || event.metaKey || event.ctrlKey || event.shiftKey ||
        event.altKey || event.button === 1) return;

    if (typeof href === 'string' && href.startsWith('/')) {
      event.preventDefault();
      setPendingTransitionPath(href);
      if (replace) router.replace(href);
      else router.push(href);
    }
  };
}
