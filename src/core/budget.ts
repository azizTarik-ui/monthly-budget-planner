import type { AppData, Day, ExpenseKind } from './models.ts';

export function summarize(data: AppData, today: Day) {
  const month = today.slice(0, 7);
  const spent = (kind: ExpenseKind) =>
    data.expenses
      .filter((e) => e.kind === kind && e.day.startsWith(month))
      .reduce((total, e) => total + e.amount, 0);

  const diningBudget = Math.min(data.diningBudget, data.monthlyBudget);
  const groceryBudget = data.monthlyBudget - diningBudget;
  const grocerySpent = spent('Groceries');
  const diningSpent = spent('Restaurants');

  const [year, monthNumber, day] = today.split('-').map(Number);
  const daysLeft = new Date(year, monthNumber, 0).getDate() - day + 1;
  const groceryLeft = groceryBudget - grocerySpent;

  return {
    groceryBudget,
    grocerySpent,
    groceryLeft,
    diningBudget,
    diningSpent,
    diningLeft: diningBudget - diningSpent,
    daysLeft,
    /** What can be spent on groceries over the next seven days (or the rest of the month). */
    weeklyLimit: (Math.max(0, groceryLeft) * Math.min(7, daysLeft)) / daysLeft,
  };
}
