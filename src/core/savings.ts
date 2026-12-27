import { summarize } from './budget.ts';
import { isActive, type AppData, type Day } from './models.ts';
import { money } from './money.ts';
import { offers, weeklyPlan } from './plan.ts';

const DEAL_WORTH_STOCKING = 0.2;

/** Tips worked out only from the prices and spending that were entered. */
export function savingsTips(data: AppData, today: Day): string[] {
  const tips: string[] = [];
  const s = summarize(data, today);
  const plan = weeklyPlan(data, today);
  const dayOfMonth = Number(today.slice(8));
  const monthGone = dayOfMonth / (dayOfMonth + s.daysLeft - 1);

  if (s.groceryBudget > 0 && s.grocerySpent / s.groceryBudget > monthGone + 0.1) {
    const used = Math.round((s.grocerySpent / s.groceryBudget) * 100);
    tips.push(`You have used ${used}% of the grocery budget with ${s.daysLeft} days left. Stick to the plan this week.`);
  }
  if (data.monthlyBudget > 0 && s.diningLeft < 0) {
    tips.push(`Restaurant spending is ${money(-s.diningLeft)} over budget.`);
  }
  if (plan.overLimit.length > 0) {
    const names = plan.overLimit.map((l) => l.item.name).join(', ');
    tips.push(`Leave for later or find cheaper: ${names}.`);
  }

  // What the whole list would cost at a single store that has a price for all of it.
  const lines = [...plan.lines, ...plan.overLimit];
  const best = lines.reduce((sum, l) => sum + l.cost, 0);
  const singleStore = data.stores
    .flatMap((store) => {
      let total = 0;
      for (const line of lines) {
        const offer = offers(data, line.item.id, today).find((o) => o.store.id === store.id);
        if (!offer) return [];
        total += offer.price.amount * line.item.weeklyQuantity;
      }
      return lines.length > 0 ? [{ store, total }] : [];
    })
    .sort((a, b) => a.total - b.total)[0];
  if (singleStore && singleStore.total - best >= 0.01) {
    tips.push(
      `Buying each item where it is cheapest saves ${money(singleStore.total - best)} compared with getting everything at ${singleStore.store.name}.`,
    );
  }

  for (const deal of data.prices.filter((p) => p.saleEnds && isActive(p, today))) {
    const regular = data.prices.find((p) => !p.saleEnds && p.itemId === deal.itemId && p.storeId === deal.storeId);
    if (!regular) continue;
    const off = 1 - deal.amount / regular.amount;
    if (off < DEAL_WORTH_STOCKING) continue;
    // Only suggest stocking up on the cheapest place to get it.
    if (offers(data, deal.itemId, today)[0]?.price.id !== deal.id) continue;
    const item = data.items.find((i) => i.id === deal.itemId)?.name;
    const store = data.stores.find((x) => x.id === deal.storeId)?.name;
    tips.push(`${item} is ${Math.round(off * 100)}% off at ${store} until ${deal.saleEnds}. If it keeps, buy extra.`);
  }
  return tips;
}
