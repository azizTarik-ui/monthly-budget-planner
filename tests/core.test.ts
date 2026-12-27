import assert from 'node:assert/strict';
import { test } from 'node:test';
import { summarize } from '../src/core/budget.ts';
import { addDays } from '../src/core/dates.ts';
import { addPrice, emptyData, isActive, removeStore } from '../src/core/models.ts';
import { money, parseAmount } from '../src/core/money.ts';

test('splits the budget and counts only this month', () => {
  const data = {
    ...emptyData(),
    monthlyBudget: 600,
    diningBudget: 100,
    expenses: [
      { id: '1', day: '2027-04-02', amount: 80, kind: 'Groceries' as const, note: '' },
      { id: '2', day: '2027-04-03', amount: 30, kind: 'Restaurants' as const, note: '' },
      { id: '3', day: '2027-03-30', amount: 999, kind: 'Groceries' as const, note: '' },
    ],
  };
  const s = summarize(data, '2027-04-17');
  assert.equal(s.groceryLeft, 420);
  assert.equal(s.diningLeft, 70);
  assert.equal(s.daysLeft, 14);
  assert.equal(s.weeklyLimit, 210);
});

test('the last days of a month allow all that is left', () => {
  assert.equal(summarize({ ...emptyData(), monthlyBudget: 300 }, '2027-04-28').weeklyLimit, 300);
});

test('same item name is reused and the price replaced', () => {
  let data = addPrice(emptyData(), 'Milk', 'Walmart', 6);
  data = addPrice(data, ' milk ', 'Walmart', 5.5);
  data = addPrice(data, 'MILK', 'Walmart', 4, '2027-04-10');
  assert.equal(data.items.length, 1);
  assert.deepEqual(data.prices.map((p) => p.amount), [5.5, 4]);
});

test('a deal lasts through its end day', () => {
  const price = { id: '1', itemId: '1', storeId: '1', amount: 1, saleEnds: '2027-04-30' };
  assert.equal(isActive(price, '2027-04-30'), true);
  assert.equal(isActive(price, addDays('2027-04-30', 1)), false);
});

test('removing a store removes its prices', () => {
  const data = removeStore(addPrice(emptyData(), 'Eggs', 'Sobeys', 4), 'Sobeys');
  assert.equal(data.prices.length, 0);
  assert.equal(data.stores.length, 3);
});

test('formats and reads money', () => {
  assert.equal(money(1234.5), '$1,234.50');
  assert.equal(money(-50), '-$50.00');
  assert.equal(parseAmount('12,5'), 12.5);
  assert.equal(parseAmount('abc'), 0);
});
