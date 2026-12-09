export const pricingDefaults = { employees: 5, subscriptions: 20, consumption: 20 };

export function compareCosts(employees: number, subscriptions: number, consumption: number, feeBps: number) {
  const existing = employees * Math.round(subscriptions * 100);
  const credits = employees * Math.round(consumption * 100);
  const fee = Math.floor((credits * feeBps + 5000) / 10000);
  const resolty = credits + fee;
  return { existing, resolty, monthly: existing - resolty, annual: (existing - resolty) * 12 };
}
