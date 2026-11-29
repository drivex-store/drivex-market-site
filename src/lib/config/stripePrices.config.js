/*
 * Variable Mapping: r -> legacyPricesTest, n -> legacyPricesProd, l -> landingPricesTest,
 * i -> landingPricesProd, a -> launchOfferTest, o -> launchOfferProd, s -> legacyPrices,
 * F -> landingPrices, c -> launchOfferPrices, C -> quarterlyPricesTest, E -> quarterlyPricesProd,
 * d -> quarterlyPrices, h -> studioSeatPricesTest, p -> studioSeatPricesProd, m -> studioSeatPrices,
 * f -> seatCouponsTest, y -> seatCouponsProd, B -> kitPricesTest, K -> kitPricesProd, v -> kitPrices
 */
const forceProduction = process.env.NEXT_PUBLIC_FORCE_PRODUCTION === 'true';
const productionBuild = true;
const useProductionPrices = productionBuild || forceProduction;

const legacyPricesTest = {
  pro: 'price_1SmdgaRvKRKuKXmGKUEtcEIW',
  team: 'price_1Sme0wRvKRKuKXmGxvFcJSSH',
  lifetimePro: 'price_1So4YrRvKRKuKXmGGv53ZBWU',
};

const legacyPricesProd = {
  pro: 'price_1SgkfFRvKRKuKXmGBrzPYauv',
  team: 'price_1SgkfDRvKRKuKXmGDhPp0Iex',
  lifetimePro: 'price_1So4WaRvKRKuKXmGYkYZt35Z',
};

const landingPricesTest = {
  soloYearly: 'price_1UOGTcRvKRKuKXmGggrvYhSG',
  soloYearly249: 'price_1TdFEoRvKRKuKXmGEiYeo97J',
  soloMonthly: 'price_1TdFEoRvKRKuKXmGV7jD9iQh',
  studioYearly: 'price_1TdFEpRvKRKuKXmGRymGG43K',
  studioMonthly: 'price_1TdFEqRvKRKuKXmGB65QEdGD',
  studioPlusYearly: 'price_1TdFErRvKRKuKXmGK0DYsOMB',
  studioPlusMonthly: 'price_1TdFErRvKRKuKXmGxGTqkdgI',
};

const landingPricesProd = {
  soloYearly: 'price_1UOGTpRvKRKuKXmGKNOYxyHk',
  soloYearly249: 'price_1TdFH5RvKRKuKXmGDXlyHBFY',
  soloMonthly: 'price_1TdFH5RvKRKuKXmGV7QKmzVy',
  studioYearly: 'price_1TdFH6RvKRKuKXmGo7qkBvqi',
  studioMonthly: 'price_1TdFH7RvKRKuKXmGyVfG3wrm',
  studioPlusYearly: 'price_1TdFH8RvKRKuKXmGJOKCdxYD',
  studioPlusMonthly: 'price_1TdFH8RvKRKuKXmGss4l59Cn',
};

const launchOfferTest = {
  soloYearly: null,
  soloMonthly: null,
  studioYearly: null,
  studioMonthly: null,
  studioPlusYearly: null,
  studioPlusMonthly: null,
};

const launchOfferProd = {
  soloYearly: 'price_1TfRAbRvKRKuKXmGrVbCZJxA',
  soloMonthly: 'price_1TfRKuRvKRKuKXmGFpW9zSaJ',
  studioYearly: 'price_1TfRAcRvKRKuKXmG0pFVPJWM',
  studioMonthly: 'price_1TfRKvRvKRKuKXmG8QnoNbJw',
  studioPlusYearly: 'price_1TfRAcRvKRKuKXmG7hO4XkFp',
  studioPlusMonthly: 'price_1TfRKxRvKRKuKXmGR4qWpnDv',
};

const quarterlyPricesTest = {
  soloQuarterly: 'price_1U1UGJRvKRKuKXmGM8VegBXN',
  studioQuarterly: 'price_1U1UGKRvKRKuKXmGRpBeCyzG',
  studioPlusQuarterly: 'price_1U1UGMRvKRKuKXmGBf0wcs7Y',
};

const quarterlyPricesProd = {
  soloQuarterly: 'price_1U1UHGRvKRKuKXmGFm3YYFT2',
  studioQuarterly: 'price_1U1UHHRvKRKuKXmGQjtP5l3d',
  studioPlusQuarterly: 'price_1U1UHJRvKRKuKXmG3vkO8i8k',
};

const studioSeatPricesTest = {
  studioSeatsQuarterly: 'price_1UOGYARvKRKuKXmGElIa5dg4',
  studioSeatsYearly: 'price_1UOGYARvKRKuKXmG8nxsS6Eh',
};

const studioSeatPricesProd = {
  studioSeatsQuarterly: 'price_1UQ4ynRvKRKuKXmGt2iM71AC',
  studioSeatsYearly: 'price_1UQ4ynRvKRKuKXmG4NBjw67v',
};

const seatCouponsTest = {
  T2: '7hAlupjR',
  T3: 'aSe5S8ch',
};

const seatCouponsProd = {
  T2: '0L8QOlX4',
  T3: 'FFbRaEuc',
};

const kitPricesTest = {
  reveal: 'price_1TlTU4RvKRKuKXmGzj8ym0l2',
  menu: 'price_1U8HC9RvKRKuKXmGSeaIMCbI',
  'landing-pack': 'price_1UBAN6RvKRKuKXmGsqHMpbEY',
};

const kitPricesProd = {
  reveal: 'price_1TlTXHRvKRKuKXmGl62rlPoa',
  menu: 'price_1U8HFfRvKRKuKXmGVBlPxC8O',
  'landing-pack': 'price_1UBANXRvKRKuKXmG8FC9WzzA',
};


// NOTE: module id: 825740
export const legacyPrices = useProductionPrices ? legacyPricesProd : legacyPricesTest;

// NOTE: module id: 825740
export const landingPrices = useProductionPrices ? landingPricesProd : landingPricesTest;

const launchOfferPrices = useProductionPrices ? launchOfferProd : launchOfferTest;

// NOTE: module id: 825740
export const quarterlyPrices = useProductionPrices ? quarterlyPricesProd : quarterlyPricesTest;

// NOTE: module id: 825740
export const studioSeatPrices = useProductionPrices ? studioSeatPricesProd : studioSeatPricesTest;

const kitPrices = useProductionPrices ? kitPricesProd : kitPricesTest;

function mapSeatCoupons(prices, coupons, tier) {
  return Object.fromEntries(Object.values(prices)
    .filter(Boolean)
    .filter(() => coupons[tier])
    .map((priceId) => [priceId, coupons[tier]]));
}

function collectKnownPriceIds({
  prices = {},
  landingPricesTest = {},
  landingPricesProd = {},
  launchOfferTest = {},
  launchOfferProd = {},
  kitPricesTest = {},
  kitPricesProd = {},
  extra = [],
} = {}) {
  const ids = new Set();
  const addPriceId = (priceId) => {
    if (typeof priceId === 'string' && priceId.startsWith('price_')) ids.add(priceId);
  };

  const catalogs = [
    prices, landingPricesTest, landingPricesProd, launchOfferTest,
    launchOfferProd, kitPricesTest, kitPricesProd,
  ];
  for (const catalog of catalogs) {
    for (const priceId of Object.values(catalog || {})) addPriceId(priceId);
  }
  for (const priceId of extra) addPriceId(priceId);
}

// UNRESOLVED: The bundle evaluates these pricing collections at startup and discards the results.
[
  quarterlyPricesTest.soloQuarterly, quarterlyPricesTest.studioQuarterly, quarterlyPricesTest.studioPlusQuarterly,
  landingPricesTest.soloYearly249, landingPricesTest.studioYearly, landingPricesTest.studioPlusYearly,
  quarterlyPricesProd.soloQuarterly, quarterlyPricesProd.studioQuarterly, quarterlyPricesProd.studioPlusQuarterly,
  landingPricesProd.soloYearly249, landingPricesProd.studioYearly, landingPricesProd.studioPlusYearly,
];

[
  mapSeatCoupons(studioSeatPricesTest, seatCouponsTest, 'T2'),
  quarterlyPricesTest.soloQuarterly, quarterlyPricesTest.studioQuarterly, quarterlyPricesTest.studioPlusQuarterly,
  landingPricesTest.soloYearly, landingPricesTest.studioYearly, landingPricesTest.studioPlusYearly,
  kitPricesTest.reveal, kitPricesTest.menu,
  mapSeatCoupons(studioSeatPricesTest, seatCouponsTest, 'T3'),
  quarterlyPricesTest.soloQuarterly, quarterlyPricesTest.studioQuarterly, quarterlyPricesTest.studioPlusQuarterly,
  landingPricesTest.soloYearly, landingPricesTest.studioYearly, landingPricesTest.studioPlusYearly,
  kitPricesTest.reveal, kitPricesTest.menu,
  mapSeatCoupons(studioSeatPricesProd, seatCouponsProd, 'T2'),
  quarterlyPricesProd.soloQuarterly, quarterlyPricesProd.studioQuarterly, quarterlyPricesProd.studioPlusQuarterly,
  landingPricesProd.soloYearly, landingPricesProd.studioYearly, landingPricesProd.studioPlusYearly,
  kitPricesProd.reveal, kitPricesProd.menu,
  mapSeatCoupons(studioSeatPricesProd, seatCouponsProd, 'T3'),
  quarterlyPricesProd.soloQuarterly, quarterlyPricesProd.studioQuarterly, quarterlyPricesProd.studioPlusQuarterly,
  landingPricesProd.soloYearly, landingPricesProd.studioYearly, landingPricesProd.studioPlusYearly,
  kitPricesProd.reveal, kitPricesProd.menu,
];

(useProductionPrices
  ? { list: 'NBcCFTmG', public: 'Nto8wUc0' }
  : { list: 'Nec7M8FU', public: 'T5ZsbrEe' }
).list;
new Set([
  quarterlyPrices.soloQuarterly, landingPrices.soloYearly, studioSeatPrices.studioSeatsQuarterly,
  studioSeatPrices.studioSeatsYearly, kitPrices.reveal, kitPrices.menu,
].filter(Boolean));
new Set([
  ...Object.values(landingPrices), ...Object.values(quarterlyPrices), ...Object.values(launchOfferPrices),
  ...Object.values(studioSeatPrices), legacyPrices.pro, legacyPrices.team,
].filter(Boolean));
new Set([
  landingPricesTest.soloMonthly, landingPricesTest.studioMonthly, landingPricesTest.studioPlusMonthly,
  landingPricesProd.soloMonthly, landingPricesProd.studioMonthly, landingPricesProd.studioPlusMonthly,
  launchOfferTest.soloMonthly, launchOfferTest.studioMonthly, launchOfferTest.studioPlusMonthly,
  launchOfferProd.soloMonthly, launchOfferProd.studioMonthly, launchOfferProd.studioPlusMonthly,
].filter(Boolean));
new Set(
  [landingPricesTest, landingPricesProd, quarterlyPricesTest, quarterlyPricesProd, launchOfferTest, launchOfferProd]
    .flatMap((prices) => Object.entries(prices))
    .filter(([key]) => key.startsWith('studio'))
    .map(([, priceId]) => priceId)
    .filter(Boolean),
);
new Set([landingPricesTest.soloYearly249, landingPricesProd.soloYearly249].filter(Boolean));
collectKnownPriceIds({
  prices: { ...legacyPricesTest, ...legacyPricesProd },
  landingPricesTest,
  landingPricesProd,
  launchOfferTest,
  launchOfferProd,
  kitPricesTest,
  kitPricesProd,
  extra: [
    ...Object.values(quarterlyPricesTest), ...Object.values(quarterlyPricesProd),
    ...Object.values(studioSeatPricesTest), ...Object.values(studioSeatPricesProd),
  ].filter(Boolean),
});

// NOTE: module id: 825740
export const launchKitSlugs = ['landing-pack'];
