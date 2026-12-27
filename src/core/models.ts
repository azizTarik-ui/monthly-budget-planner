export type ExpenseKind = 'Groceries' | 'Restaurants';
export type StoreKind = 'Grocery chain' | 'Local store' | 'Restaurant';

/** Dates are local calendar days written as YYYY-MM-DD, so they compare as text. */
export type Day = string;

export type Expense = { id: string; day: Day; amount: number; kind: ExpenseKind; note: string };
export type Store = { id: string; name: string; kind: StoreKind };
export type Item = { id: string; name: string; weeklyQuantity: number };
/** The price of one item at one store. A price with an end day is a flyer deal. */
export type Price = { id: string; itemId: string; storeId: string; amount: number; saleEnds?: Day };

/** Everything the app saves on the phone. */
export type AppData = {
  monthlyBudget: number;
  diningBudget: number;
  expenses: Expense[];
  stores: Store[];
  items: Item[];
  prices: Price[];
  /** Weekday (1 is Sunday) and hour of the weekly reminder, if it is on. */
  reminder?: { weekday: number; hour: number };
};

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const emptyData = (): AppData => ({
  monthlyBudget: 0,
  diningBudget: 0,
  expenses: [],
  stores: ['Walmart', 'Sobeys', 'Dominion', 'No Frills'].map((name) => ({
    id: name,
    name,
    kind: 'Grocery chain' as const,
  })),
  items: [],
  prices: [],
});

export const isActive = (price: Price, today: Day) => !price.saleEnds || today <= price.saleEnds;

/**
 * Saves a price, reusing an item with the same name. It replaces the earlier
 * price of the same sort (regular or deal) for that item and store.
 */
export function addPrice(
  data: AppData,
  itemName: string,
  storeId: string,
  amount: number,
  saleEnds?: Day,
): AppData {
  const name = itemName.trim();
  if (!name || !(amount > 0)) return data;
  const existing = data.items.find((i) => i.name.toLowerCase() === name.toLowerCase());
  const item = existing ?? { id: newId(), name, weeklyQuantity: 1 };
  const others = data.prices.filter(
    (p) => !(p.itemId === item.id && p.storeId === storeId && !p.saleEnds === !saleEnds),
  );
  return {
    ...data,
    items: existing ? data.items : [...data.items, item],
    prices: [...others, { id: newId(), itemId: item.id, storeId, amount, saleEnds }],
  };
}

export const removeStore = (data: AppData, id: string): AppData => ({
  ...data,
  stores: data.stores.filter((s) => s.id !== id),
  prices: data.prices.filter((p) => p.storeId !== id),
});
