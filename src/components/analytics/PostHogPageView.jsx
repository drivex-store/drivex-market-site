'use client';

// Variable Mapping: e -> pathname, t -> searchParams, r -> query, n -> url
import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { getPageViewSearchParams } from '@/lib/analytics/getPageViewSearchParams'; // NOTE: module id: 837558

// NOTE: module id: 837558
export function PostHogPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  useEffect(() => {
    if (!pathname || !window.posthog || typeof window.posthog.capture !== 'function') return;
    const query = getPageViewSearchParams(searchParams);
    let url = window.origin + pathname;
    if (query) url += '?' + query;
    window.posthog.capture('$pageview', {
      $current_url: url,
      $pathname: pathname,
      $search_params: query,
    });
  }, [pathname, searchParams]);
  return null;
}
