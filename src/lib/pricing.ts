export const pricingDefaults = { employees: 5, subscriptions: 20, consumption: 20 };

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
