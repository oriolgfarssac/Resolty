// ChatGPT Business Standard at $25 per month, converted at 1.088 USD per EUR.
export const pricingDefaults = { employees: 5, subscriptions: 22.98, consumption: 8 };

export function compareCosts(employees: number, subscriptions: number, consumption: number, feeBps: number) {
  const existing = employees * Math.round(subscriptions * 100);
  const credits = employees * Math.round(consumption * 100);
  // Minimum top-up that leaves the requested credits after rounding the fee.
  const resolty = credits === 0 ? 0 : Math.floor((credits * 10000 - 5000) / (10000 - feeBps)) + 1;
  return { existing, resolty, monthly: existing - resolty, annual: (existing - resolty) * 12 };
}
