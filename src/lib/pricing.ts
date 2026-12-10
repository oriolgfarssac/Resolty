// ChatGPT Business Standard at $25 per month, converted at 1.088 USD per EUR.
export const pricingDefaults = { employees: 5, subscriptions: 22.98, consumption: 8 };

export const priceControls = [
  { key: 'employees', min: 1, max: 100, preciseMax: 10_000, step: 1 },
  { key: 'subscriptions', min: 0, max: 100, preciseMax: 100_000, step: .01 },
  { key: 'consumption', min: 0, max: 50, preciseMax: 100_000, step: .01 },
] as const;

export function comparisonShares(existing: number, resolty: number) {
  const scale = Math.max(existing, resolty, 1);
  return [existing / scale * 100, resolty / scale * 100];
}

export function compareCosts(employees: number, subscriptions: number, consumption: number, feeBps: number) {
  const existing = employees * Math.round(subscriptions * 100);
  const credits = employees * Math.round(consumption * 100);
  // Minimum top-up that leaves the requested credits after rounding the fee.
  const resolty = credits === 0 ? 0 : Math.floor((credits * 10000 - 5000) / (10000 - feeBps)) + 1;
  const monthly = existing - resolty;
  const difference = existing === 0 ? null : (resolty - existing) / existing;
  return { existing, resolty, monthly, annual: monthly * 12, difference };
}
