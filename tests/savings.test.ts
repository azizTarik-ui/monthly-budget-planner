import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPrice, emptyData, type AppData } from '../src/core/models.ts';
import { savingsTips } from '../src/core/savings.ts';

test('gives no tips with nothing entered', () => {
  assert.deepEqual(savingsTips(emptyData(), '2027-04-10'), []);
});

test('flags overspending, a split-store saving and a big deal', () => {
  let data: AppData = {
    ...emptyData(),
    monthlyBudget: 100,
    expenses: [{ id: '1', day: '2027-04-02', amount: 80, kind: 'Groceries', note: '' }],
  };
  data = addPrice(data, 'Rice', 'Walmart', 10);
  data = addPrice(data, 'Rice', 'Walmart', 6, '2027-04-15');
  data = addPrice(data, 'Eggs', 'Walmart', 5);
  data = addPrice(data, 'Eggs', 'Sobeys', 4);
  data = addPrice(data, 'Rice', 'Sobeys', 9);
  const tips = savingsTips(data, '2027-04-10').join('\n');
  assert.match(tips, /used 80%/);
  assert.match(tips, /saves \$1\.00 compared with getting everything at Walmart/);
  assert.match(tips, /Rice is 40% off at Walmart/);
});
