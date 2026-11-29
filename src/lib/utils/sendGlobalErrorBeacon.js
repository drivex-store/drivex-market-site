// Variable Mapping: e -> error, t -> payload, s -> posthogProjectToken

const posthogProjectToken = 'phc_Yecr0Uo2VzDFAMckw6XdMeHxMC8JorR3xFeMYmtBm3v';

// NOTE: module id: 91731
export function sendGlobalErrorBeacon(error) {
  if (!posthogProjectToken || typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') {
    return;
  }

  const payload = JSON.stringify({
    api_key: posthogProjectToken,
    event: '$exception',
    distinct_id: 'global-error-' + Math.random().toString(36).slice(2),
    properties: {
      $exception_level: 'error',
      $exception_type: error?.name || 'Error',
      $exception_message: error?.message || String(error),
      $exception_list: [
        {
          type: error?.name || 'Error',
          value: error?.message || String(error),
          mechanism: {
            handled: true,
            synthetic: false,
          },
        },
      ],
      source: 'global-error',
      ...(error?.digest ? { digest: error.digest } : {}),
    },
    timestamp: new Date().toISOString(),
  });

  navigator.sendBeacon('/relay-A8q3/e/', new Blob([payload], { type: 'application/json' }));
}
