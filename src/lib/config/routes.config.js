// Variable Mapping: t -> routeGroups, r -> routeLayoutRules

// NOTE: module id: 107255
export const routeGroups = {
  marketing: [
    '/', '/pricing', '/faq', '/blog', '/privacy-policy', '/tos', '/built-with',
    '/platform', '/starter-pack', '/vue', '/learn', '/patterns', '/tools', '/compare',
    '/alternatives', '/docs', '/developers', '/affiliate', '/packs/landing', '/black-friday',
  ],
  auth: [
    '/login', '/auth', '/welcome', '/checkout', '/checkout-success', '/checkout-canceled',
    '/forgot-password', '/oauth/consent', '/confirmed', '/unsubscribe',
  ],
  app: ['/animations', '/roadmap', '/settings', '/help', '/onboarding', '/discord', '/changelog', '/account/kits'],
  admin: ['/admin'],
  standalone: ['/newsletter'],
};

// NOTE: module id: 107255
export const routeLayoutRules = {
  '/animations': {
    public: true,
    edgeToEdge: (suffix) => suffix === null || suffix.split('/').length === 1,
    movesTransitionContent: (suffix) => suffix !== null && suffix !== 'saved' && suffix.split('/').length === 1,
  },
  '/roadmap': { public: true, edgeToEdge: 'exact' },
  '/changelog': { public: true, edgeToEdge: 'exact', sidebar: true },
  '/help': { edgeToEdge: 'exact' },
  '/account/kits': { edgeToEdge: 'subtree' },
};
