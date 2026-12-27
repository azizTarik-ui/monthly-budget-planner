import { Pressable, StyleSheet, Text, View } from 'react-native';
import { toDay } from '../core/dates.ts';
import { money } from '../core/money.ts';
import { weeklyPlan, type Line } from '../core/plan.ts';
import { savingsTips } from '../core/savings.ts';
import { useStore } from '../store.tsx';
import { colors, Row, Screen, Section } from '../ui.tsx';

export function PlanScreen() {
  const { data, update } = useStore();
  const plan = weeklyPlan(data, toDay(new Date()));
  const tips = savingsTips(data, toDay(new Date()));
  const storeIds = [...new Set(plan.lines.map((l) => l.store.id))];
  const lineRow = (l: Line) => (
    <Row key={l.item.id} label={l.item.name} value={money(l.cost)}
      detail={`${l.item.weeklyQuantity} × ${money(l.price.amount)}${l.price.saleEnds ? ' (deal)' : ''}`} />
  );

  const setQuantity = (id: string, by: number) =>
    update((d) => ({
      ...d,
      items: d.items.map((i) => (i.id === id ? { ...i, weeklyQuantity: Math.max(0, i.weeklyQuantity + by) } : i)),
    }));
  const moveUp = (index: number) =>
    update((d) => {
      const items = [...d.items];
      [items[index - 1], items[index]] = [items[index], items[index - 1]];
      return { ...d, items };
    });

  return (
    <Screen title="This week">
      <Section title="Summary">
        <Row label="Planned" value={money(plan.total)} />
        <Row label="Weekly limit" value={plan.limit === null ? 'Set a budget' : money(plan.limit)} />
      </Section>
      {tips.length > 0 && (
        <Section title="Ways to save">
          {tips.map((tip) => (
            <Row key={tip} label={tip} />
          ))}
        </Section>
      )}
      {storeIds.map((id) => {
        const lines = plan.lines.filter((l) => l.store.id === id);
        return (
          <Section key={id} title={`${lines[0].store.name} · ${money(lines.reduce((sum, l) => sum + l.cost, 0))}`}>
            {lines.map(lineRow)}
          </Section>
        );
      })}
      {plan.overLimit.length > 0 && (
        <Section title="Does not fit this week">{plan.overLimit.map(lineRow)}</Section>
      )}
      {plan.unpriced.length > 0 && (
        <Section title="No price yet">
          {plan.unpriced.map((i) => (
            <Row key={i.id} label={i.name} detail="Add a price in Flyers" />
          ))}
        </Section>
      )}
      <Section title="My items, most important first">
        {data.items.length === 0 && <Row label="No items yet" detail="Add prices in Flyers and items appear here" />}
        {data.items.map((item, index) => (
          <View key={item.id} style={styles.item}>
            <Text style={styles.name}>{item.name}</Text>
            {index > 0 && <Small label={`Move ${item.name} up`} text="↑" onPress={() => moveUp(index)} />}
            <Small label={`Less ${item.name}`} text="−" onPress={() => setQuantity(item.id, -1)} />
            <Text style={styles.quantity}>{item.weeklyQuantity}</Text>
            <Small label={`More ${item.name}`} text="+" onPress={() => setQuantity(item.id, 1)} />
          </View>
        ))}
      </Section>
    </Screen>
  );
}

function Small({ label, text, onPress }: { label: string; text: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} style={styles.small} onPress={onPress}>
      <Text style={styles.smallText}>{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, paddingLeft: 14 },
  name: { flex: 1, fontSize: 16, color: colors.text },
  quantity: { minWidth: 24, textAlign: 'center', fontSize: 16 },
  small: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  smallText: { fontSize: 18, color: colors.accent },
});
