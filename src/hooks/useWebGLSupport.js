import { useState } from 'react';

// Variable Mapping: e -> cachedSupport, o -> checkWebGLSupport, f -> useWebGLSupport
let cachedSupport;

function checkWebGLSupport() {
  if (typeof document === 'undefined') return true;
  if (cachedSupport !== undefined) return cachedSupport;

  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2')
      || canvas.getContext('webgl')
      || canvas.getContext('experimental-webgl');
    cachedSupport = Boolean(context);

    try {
      context?.getExtension?.('WEBGL_lose_context')?.loseContext?.();
    } catch {}
  } catch {
    cachedSupport = false;
  }

  return cachedSupport;
}

// NOTE: module id: 143848
export function useWebGLSupport() {
  const [supported] = useState(checkWebGLSupport);
  return supported;
}
