// Variable Mapping: a -> blackFridayConfig

// NOTE: module id: 144143
export const blackFridayConfig = {
  name: 'Black Friday 2026',
  milestones: [
    {
      key: 'goNoGo',
      label: 'Go/no-go',
      at: '2026-11-20T09:00:00Z',
      approximate: true,
    },
    {
      key: 'waitlistOffer',
      label: 'Waitlist offer',
      at: '2026-11-19T13:00:00Z',
      approximate: false,
    },
    {
      key: 'open',
      label: 'Drop opens',
      at: '2026-11-20T13:00:00Z',
      approximate: false,
    },
    {
      key: 'end',
      label: 'Offer ends',
      at: '2026-12-01T23:00:00Z',
      approximate: false,
    },
  ],
  promoCodes: [
    { code: 'WAITLIST35', percentOff: 35, from: 'waitlistOffer' },
    { code: 'BLACKFRIDAY25', percentOff: 25, from: 'open' },
  ],
  waitlistTag: 'bf-2026',
  extraSlugs: [],
  dropTarget: 50,
  launchPagePath: '/black-friday',
  baselineDays: 14,
  baselineDailyCents: 6400,
  launchCouponPattern: /black.?friday|\bbf\b|bf-?20\d\d|waitlist/i,
  waitlistPercent: 35,
  publicPercent: 25,
  gates: {
    yearlyPlans: 10,
    waitlistCounterMin: 20,
    closingSoonPace: 0.2,
  },
};

// NOTE: module id: 144143
export const blackFridayPhases = ['waitlist', 'listOffer', 'open', 'ended'];
