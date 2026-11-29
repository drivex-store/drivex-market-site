'use client';

// Variable Mapping: f -> GlobalErrorTracking, e -> reportedCount, t -> seen, r -> report, n -> onError, o -> onUnhandledRejection
import { useEffect } from 'react';
import { logger } from '@/lib/utils/logger'; // NOTE: module id: 943348

// NOTE: module id: 837558
export function GlobalErrorTracking() {
  useEffect(() => {
    let reportedCount = 0;
    const seen = new Set();
    const report = (source, error, context) => {
      const message = error?.message || String(error ?? '');
      if (!message || reportedCount >= 25) return;
      const key = source + '|' + message.slice(0, 200);
      if (!seen.has(key)) {
        seen.add(key);
        reportedCount += 1;
        try {
          logger.error.exception(error instanceof Error ? error : Error(message), { source, ...context });
        } catch {}
      }
    };
    const onError = (event) => {
      report('uncaught_error', event?.error || Error(event?.message || ''), {
        file: event?.filename,
        line: event?.lineno,
        path: window.location?.pathname,
      });
    };
    const onUnhandledRejection = (event) => {
      const reason = event?.reason;
      report('unhandled_rejection', reason instanceof Error ? reason : Error(String(reason ?? '')), {
        path: window.location?.pathname,
      });
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
    };
  }, []);
  return null;
}
