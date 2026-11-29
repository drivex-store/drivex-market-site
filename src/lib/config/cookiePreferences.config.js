// Variable Mapping: c -> cookieCategories

// NOTE: module id: 42223
export const cookieCategories = [
  {
    id: 'essential',
    name: 'Essential',
    description: 'Authentication, payments, and your own preferences. Always on.',
    cookies: 'Supabase Auth · Stripe · annnimate_consent',
    required: true,
  },
  {
    id: 'analytics',
    name: 'Analytics',
    description: 'Off: anonymous pageviews only (no cookies, no recording). On: persistent visitor ID, session recording with inputs masked, click and form capture.',
    cookies: 'PostHog (EU)',
    required: false,
  },
  {
    id: 'functional',
    name: 'Functional',
    description: 'Live chat support so you can ask a question without leaving the page.',
    cookies: 'Crisp',
    required: false,
  },
];
