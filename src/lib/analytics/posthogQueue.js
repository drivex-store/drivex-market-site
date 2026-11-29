/*
 * Variable Mapping: t -> queue, r -> flushTimer, n -> deadline, a -> pendingProperties,
 * i -> flushQueue, o -> startPolling, s -> capture
 */

let queue = [];
let flushTimer = null;
let deadline = 0;
let pendingProperties = null;

function flushQueue() {
  const posthog = window.posthog;
  if (!posthog || typeof posthog.capture !== 'function') {
    if (Date.now() > deadline) {
      queue = [];
      pendingProperties = null;
      clearInterval(flushTimer);
      flushTimer = null;
    }
    return;
  }

  if (pendingProperties && typeof posthog.register === 'function') {
    try {
      posthog.register(pendingProperties);
    } catch {}
  }
  pendingProperties = null;
  const events = queue;
  queue = [];
  clearInterval(flushTimer);
  flushTimer = null;
  for (const { eventName, properties, options, at } of events) {
    try {
      posthog.capture(eventName, properties, { ...(options || {}), timestamp: at });
    } catch {}
  }
}

function startPolling() {
  if (!flushTimer) {
    deadline = Date.now() + 20000;
    flushTimer = setInterval(flushQueue, 200);
  }
}

// NOTE: module id: 943348
export function capture(eventName, properties = {}, options) {
  const posthog = window.posthog;
  if (posthog && typeof posthog.capture === 'function') {
    if (queue.length || pendingProperties) flushQueue();
    try {
      posthog.capture(eventName, properties, options);
    } catch {}
    return;
  }
  if (queue.length < 30) {
    queue.push({ eventName, properties, options, at: new Date() });
    startPolling();
  }
}

// NOTE: module id: 943348
export function register(properties) {
  const posthog = window.posthog;
  if (posthog && typeof posthog.capture === 'function' && typeof posthog.register === 'function') {
    try {
      posthog.register(properties);
    } catch {}
    return;
  }
  pendingProperties = { ...(pendingProperties || {}), ...properties };
  startPolling();
}
