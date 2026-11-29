// Variable Mapping: a -> debugEnabled, i -> isPerfDebugEnabled, o -> now, s -> logPerf, u -> measurePerf

let debugEnabled = null;

function isPerfDebugEnabled() {
  if (debugEnabled !== null) return debugEnabled;
  try {
    debugEnabled = new URLSearchParams(window.location.search).has('perf') ||
      window.localStorage?.getItem('anm-perf') === '1';
  } catch {
    debugEnabled = false;
  }
  if (debugEnabled) {
    console.log('%c[perf] debug logging ON (remove ?perf=1 to silence)', 'color:#fd551d;font-weight:bold');
  }
  return debugEnabled;
}

const now = () => typeof performance !== 'undefined' ? performance.now() : 0;

// NOTE: module id: 991763
export function logPerf(label, details) {
  if (!isPerfDebugEnabled()) return;
  const seconds = (now() / 1000).toFixed(2);
  if (details !== undefined) console.log(`[perf +${seconds}s] ${label}`, details);
  else console.log(`[perf +${seconds}s] ${label}`);
}

// NOTE: module id: 991763
export function measurePerf(label, callback) {
  if (!isPerfDebugEnabled()) return callback();
  const startedAt = now();
  const result = callback();
  console.log(`[perf] ${label} took ${(now() - startedAt).toFixed(1)}ms`);
  return result;
}
