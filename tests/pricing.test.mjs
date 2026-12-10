import assert from 'node:assert/strict';
import test from 'node:test';
import { compareCosts, comparisonShares, priceControls, pricingDefaults } from '../src/lib/pricing.ts';

test('calculator defaults retain the cent-rounded fee deduction and annual comparison', () => {
  const { employees, subscriptions, consumption } = pricingDefaults;
  const estimate = compareCosts(employees, subscriptions, consumption, 1500);
  assert.deepEqual(estimate, {
    existing: 11490, resolty: 4706, monthly: 6784, annual: 81408, difference: -6784 / 11490,
  });
});

test('zero baselines, higher costs, and break-even stay distinct', () => {
  assert.deepEqual(compareCosts(1, 0, 0, 1500), {
    existing: 0, resolty: 0, monthly: 0, annual: 0, difference: null,
  });
  assert.equal(compareCosts(1, 0, 8, 1500).difference, null);
  assert.equal(compareCosts(1, 5, 0, 1500).difference, -1);
  assert.equal(compareCosts(1, 5, 4.25, 1500).difference, 0);
  assert(compareCosts(1, 5, 8, 1500).difference > 0);
  assert.deepEqual(comparisonShares(0, 0), [0, 0]);
  assert.deepEqual(comparisonShares(400, 800), [50, 100]);
});

test('slider defaults and precise limits use the same pricing logic', () => {
  for (const { key, min, max, preciseMax } of priceControls) {
    assert(pricingDefaults[key] >= min && pricingDefaults[key] <= max && max < preciseMax);
  }
  assert.equal(compareCosts(10_000, 99_999.99, .01, 1500).resolty, 11_765);
  for (const fee of [0, 1, 1500, 5000, 9999]) {
    const net = (cents) => cents - Math.floor((cents * fee + 5000) / 10000);
    for (let credits = 1; credits <= 1000; credits++) {
      const gross = compareCosts(1, 0, credits / 100, fee).resolty;
      assert.equal(net(gross), credits);
      assert.equal(net(gross - 1), credits - 1);
    }
  }
});
