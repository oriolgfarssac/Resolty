export const subscriptionExample = {
  monthlyUsd: 25,
  usdPerEuro: 1.088,
  exchangeDate: '2026-12-09',
};

export const pricingDefaults = {
  employees: 5,
  subscriptions: Math.round(subscriptionExample.monthlyUsd * 100 / subscriptionExample.usdPerEuro) / 100,
  consumption: 8,
};

export function usableCredits(topupCents: number, feeBps: number) {
  return topupCents - Math.floor((topupCents * feeBps + 5000) / 10000);
}

export function compareCosts(employees: number, subscriptions: number, consumption: number, feeBps: number) {
  const existing = employees * Math.round(subscriptions * 100);
  const credits = employees * Math.round(consumption * 100);
  // Minimum top-up that leaves the requested credits after rounding the fee.
  const resolty = credits === 0 ? 0 : Math.floor((credits * 10000 - 5000) / (10000 - feeBps)) + 1;
  return { existing, resolty, monthly: existing - resolty, annual: (existing - resolty) * 12 };
}
