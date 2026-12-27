import { summarize } from './budget.ts';
import { isActive, type AppData, type Day, type Item, type Price, type Store } from './models.ts';

export type Line = { item: Item; store: Store; price: Price; cost: number };

/** The lowest active price of an item at each grocery or local store, cheapest first. */
export function offers(data: AppData, itemId: string, today: Day): { store: Store; price: Price }[] {
  return data.stores
    .filter((store) => store.kind !== 'Restaurant')
    .flatMap((store) => {
      const [price] = data.prices
        .filter((p) => p.itemId === itemId && p.storeId === store.id && isActive(p, today))
        .sort((a, b) => a.amount - b.amount);
      return price ? [{ store, price }] : [];
    })
    .sort((a, b) => a.price.amount - b.price.amount);
}

/**
 * This week's list. Items earlier in the list are more important: each is bought
 * at its cheapest price while it still fits the weekly limit.
 */
export function weeklyPlan(data: AppData, today: Day) {
  const limit = data.monthlyBudget > 0 ? summarize(data, today).weeklyLimit : null;
  const lines: Line[] = [];
  const overLimit: Line[] = [];
  const unpriced: Item[] = [];
  let total = 0;

  for (const item of data.items.filter((i) => i.weeklyQuantity > 0)) {
    const [best] = offers(data, item.id, today);
    if (!best) {
      unpriced.push(item);
      continue;
    }
    const line = { item, ...best, cost: best.price.amount * item.weeklyQuantity };
    // The small allowance stops rounding errors from rejecting an exact fit.
    if (limit === null || total + line.cost <= limit + 0.001) {
      lines.push(line);
      total += line.cost;
    } else {
      overLimit.push(line);
    }
  }
  return { limit, total, lines, overLimit, unpriced };
}
