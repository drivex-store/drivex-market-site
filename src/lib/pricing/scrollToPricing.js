// Variable Mapping: e -> pathname, t -> section, r -> offset

// NOTE: module id: 245647
export function scrollToPricing(pathname) {
  const section = document.querySelector(pathname === '/pricing' ? '#pricing-tiers' : '#pricing');
  if (!section) return;
  const offset = -(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--v2-header-h')) || 72) - 24;
  if (window.lenis?.scrollTo) {
    window.lenis.scrollTo(section, { offset });
  } else {
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
