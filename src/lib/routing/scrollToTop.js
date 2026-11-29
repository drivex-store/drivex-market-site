// Variable Mapping: h -> scrollToTop

// NOTE: module id: 791141
export function scrollToTop() {
  if (window.lenis) window.lenis.scrollTo(0, { immediate: true });
  else window.scrollTo({ top: 0, behavior: 'instant' });
}
