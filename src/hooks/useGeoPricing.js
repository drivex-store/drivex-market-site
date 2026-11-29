/*
 * Variable Mapping: a -> cachedPricing, l -> pendingRequest, r -> debugPricing,
 * n -> useGeoPricing, e (url) -> url, e (state) -> pricing
 */
import { useEffect, useState } from 'react';

let cachedPricing;
let pendingRequest = null;

function debugPricing(...args) {
  try {
    if (/[?&]pppdebug=1/.test(window.location.search)) console.log('[ppp]', ...args);
  } catch {}
}

function loadGeoPricing() {
  if (cachedPricing !== undefined) {
    debugPricing('cached answer', cachedPricing);
    return Promise.resolve(cachedPricing);
  }
  if (pendingRequest) return pendingRequest;

  let url = '/api/geo/ppp';
  try {
    const country = new URLSearchParams(window.location.search).get('pppcountry');
    if (country) url += `?country=${encodeURIComponent(country)}`;
  } catch {}

  debugPricing('fetching', url);
  pendingRequest = fetch(url, { cache: 'no-store' })
    .then((response) => {
      debugPricing(
        'response', response.status,
        'x-vercel-cache:', response.headers.get('x-vercel-cache'),
        'x-vercel-id:', response.headers.get('x-vercel-id'),
      );
      return response.ok ? response.json() : null;
    })
    .then((payload) => {
      debugPricing('parsed', payload);
      cachedPricing = payload?.tier === 'T2' || payload?.tier === 'T3'
        ? { tier: payload.tier, country: payload.country || null }
        : null;
      debugPricing('decided', cachedPricing);
      return cachedPricing;
    })
    .catch((error) => {
      debugPricing('fetch failed', error?.message);
      cachedPricing = null;
      return null;
    })
    .finally(() => {
      pendingRequest = null;
    });
  return pendingRequest;
}

// NOTE: module id: 12895
export function useGeoPricing() {
  const [pricing, setPricing] = useState(cachedPricing === undefined ? null : cachedPricing);

  useEffect(() => {
    let mounted = true;

    loadGeoPricing().then((result) => {
      debugPricing('hook resolved', result, 'mounted:', mounted);
      if (mounted && result) setPricing(result);
    });

    return () => {
      mounted = false;
    };
  }, []);

  return pricing;
}
