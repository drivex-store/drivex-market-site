'use client';

// Variable Mapping: e -> error, a -> reset, o -> accentColor, i -> backgroundColor, r -> textColor
// UNRESOLVED: This side-effect module's source and original path are absent from the chunk.

import { useEffect } from 'react';
import { sendGlobalErrorBeacon } from '@/lib/utils/sendGlobalErrorBeacon'; // NOTE: module id: 91731

const accentColor = '#fd551d';
const backgroundColor = '#141314';
const textColor = '#eeeeee';

// NOTE: module id: 91731
export default function GlobalError({ error, reset }) {
  useEffect(() => {
    try {
      if (typeof window.posthog?.captureException === 'function') {
        window.posthog.captureException(error, {
          $exception_level: 'error',
          source: 'global-error',
        });
      } else {
        sendGlobalErrorBeacon(error);
      }
    } catch {}
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: backgroundColor,
          color: textColor,
          fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
        }}
      >
        <div style={{ maxWidth: 480, padding: '0 24px', textAlign: 'center' }}>
          <div
            style={{
              width: 10,
              height: 10,
              background: accentColor,
              margin: '0 auto 28px',
            }}
          />
          <h1 style={{ fontSize: 28, lineHeight: 1.1, fontWeight: 500, margin: '0 0 12px' }}>
            Something broke.
          </h1>
          <p style={{ fontSize: 15, lineHeight: 1.5, opacity: 0.7, margin: '0 0 28px' }}>
            An unexpected error stopped the page from loading. Something went wrong on our side.
            Try again, or head back home.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button
              onClick={() => reset()}
              style={{
                background: accentColor,
                color: backgroundColor,
                border: 'none',
                padding: '10px 18px',
                fontSize: 13,
                cursor: 'pointer',
                fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                background: 'transparent',
                color: textColor,
                border: `1px solid ${textColor}1a`,
                padding: '10px 18px',
                fontSize: 13,
                textDecoration: 'none',
                fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
              }}
            >
              Go home
            </a>
          </div>
          {error?.digest ? (
            <p
              style={{
                marginTop: 24,
                fontSize: 11,
                opacity: 0.4,
                fontFamily: 'ui-monospace, monospace',
              }}
            >
              {error.digest}
            </p>
          ) : null}
        </div>
      </body>
    </html>
  );
}
