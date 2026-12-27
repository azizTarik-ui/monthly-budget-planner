import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPrice, emptyData } from '../src/core/models.ts';
import { weeklyPlan } from '../src/core/plan.ts';

const today = '2027-04-28'; // the last days of April: the whole remaining budget is the limit

function sample() {
  let data = { ...emptyData(), monthlyBudget: 20 };
  data = addPrice(data, 'Milk', 'Walmart', 6);
  data = addPrice(data, 'Milk', 'Sobeys', 5);
  data = addPrice(data, 'Chicken', 'Dominion', 18);
  data = addPrice(data, 'Bread', 'No Frills', 3);
  return data;
}

test('picks the cheapest store and leaves out what does not fit', () => {
  const plan = weeklyPlan(sample(), today);
  assert.deepEqual(plan.lines.map((l) => [l.item.name, l.store.name]), [['Milk', 'Sobeys'], ['Bread', 'No Frills']]);
  assert.deepEqual(plan.overLimit.map((l) => l.item.name), ['Chicken']);
  assert.equal(plan.total, 8);
});

test('ignores expired deals and restaurants', () => {
  let data = sample();
  data = { ...data, stores: [...data.stores, { id: 'cafe', name: 'Cafe', kind: 'Restaurant' as const }] };
  data = addPrice(data, 'Milk', 'Walmart', 1, '2027-04-27');
  data = addPrice(data, 'Milk', 'cafe', 1);
  assert.equal(weeklyPlan(data, today).lines[0].store.name, 'Sobeys');
});

test('has no limit until a budget is set', () => {
  const plan = weeklyPlan({ ...sample(), monthlyBudget: 0 }, today);
  assert.equal(plan.limit, null);
  assert.equal(plan.lines.length, 3);
});
