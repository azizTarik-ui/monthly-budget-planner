import { useState } from 'react';
import { summarize } from '../core/budget.ts';
import { addDays, toDay } from '../core/dates.ts';
import { newId, type ExpenseKind } from '../core/models.ts';
import { money } from '../core/money.ts';
import { ReminderSection } from './ReminderSection.tsx';
import { useStore } from '../store.tsx';
import { AmountField, Button, Choice, Field, Row, Screen, Section, Sheet } from '../ui.tsx';

export function BudgetScreen() {
  const { data, update } = useStore();
  const [adding, setAdding] = useState(false);
  const s = summarize(data, toDay(new Date()));
  const expenses = [...data.expenses].sort((a, b) => b.day.localeCompare(a.day));

  return (
    <Screen title="Budget">
      <Section title="This month">
        <AmountField label="Total budget" amount={data.monthlyBudget}
          onChange={(monthlyBudget) => update((d) => ({ ...d, monthlyBudget }))} />
        <AmountField label="Of which restaurants" amount={data.diningBudget}
          onChange={(diningBudget) => update((d) => ({ ...d, diningBudget }))} />
      </Section>
      <Section title="Groceries">
        <Row label="Spent" value={money(s.grocerySpent)} />
        <Row label="Left" value={money(s.groceryLeft)} bad={s.groceryLeft < 0} />
        <Row label="Limit for the next 7 days" value={money(s.weeklyLimit)} />
      </Section>
      <Section title="Restaurants">
        <Row label="Spent" value={money(s.diningSpent)} />
        <Row label="Left" value={money(s.diningLeft)} bad={s.diningLeft < 0} />
      </Section>
      <Section title="Expenses">
        {expenses.map((e) => (
          <Row key={e.id} label={e.note || e.kind} detail={e.day} value={money(e.amount)}
            onDelete={() => update((d) => ({ ...d, expenses: d.expenses.filter((x) => x.id !== e.id) }))} />
        ))}
        <Button title="Add expense" onPress={() => setAdding(true)} />
      </Section>
      <ReminderSection />
      {adding && <AddExpense onClose={() => setAdding(false)} />}
    </Screen>
  );
}

function AddExpense({ onClose }: { onClose: () => void }) {
  const { update } = useStore();
  const [amount, setAmount] = useState(0);
  const [kind, setKind] = useState<ExpenseKind>('Groceries');
  const [daysAgo, setDaysAgo] = useState('0');
  const [note, setNote] = useState('');

  return (
    <Sheet title="Add expense" canSave={amount > 0} onClose={onClose}
      onSave={() =>
        update((d) => ({
          ...d,
          expenses: [...d.expenses, { id: newId(), day: addDays(toDay(new Date()), -Number(daysAgo)), amount, kind, note: note.trim() }],
        }))
      }>
      <AmountField label="Amount" amount={amount} onChange={setAmount} />
      <Choice value={kind} onChange={setKind}
        options={[{ value: 'Groceries', label: 'Groceries' }, { value: 'Restaurants', label: 'Restaurants' }]} />
      <Choice value={daysAgo} onChange={setDaysAgo}
        options={[0, 1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: n === 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n} days ago` }))} />
      <Field label="Note" value={note} onChangeText={setNote} placeholder="Optional" />
    </Sheet>
  );
}
