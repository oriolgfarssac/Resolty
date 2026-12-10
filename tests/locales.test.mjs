import assert from 'node:assert/strict';
import test from 'node:test';
import en from '../src/lib/en.ts';
import es from '../src/lib/es.ts';
import ca from '../src/lib/ca.ts';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, shape(child)]));
  }
  return typeof value === 'string' && value.trim() ? 'translated text' : value;
}

test('the three locales provide matching copy, including routing and calculator states', () => {
  assert.deepEqual(shape(es), shape(en));
  assert.deepEqual(shape(ca), shape(en));
  for (const locale of [en, es, ca]) {
    assert.deepEqual(locale.steps.modes.map(([mode]) => mode), ['Auto', 'Manual']);
    assert.match(locale.pricing.assumptions, /\{fee\}/);
  }
});
