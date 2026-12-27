import { useState } from 'react';
import { addDays, toDay } from '../core/dates.ts';
import { addPrice, isActive, newId, removeStore, type Price, type StoreKind } from '../core/models.ts';
import { money } from '../core/money.ts';
import { useStore } from '../store.tsx';
import { AmountField, Button, Choice, Field, Row, Screen, Section, Sheet } from '../ui.tsx';

export function FlyersScreen() {
  const { data, update } = useStore();
  const [storeId, setStoreId] = useState<string | null>(null);
  const [adding, setAdding] = useState<'price' | 'store' | null>(null);
  const today = toDay(new Date());
  const shop = data.stores.find((s) => s.id === storeId);
  const active = data.prices.filter((p) => isActive(p, today));

  const priceRows = (rows: Price[]) =>
    rows.length === 0 ? (
      <Row label="None yet" />
    ) : (
      rows.map((p) => {
        const name = data.items.find((i) => i.id === p.itemId)?.name ?? '';
        return (
          <Row key={p.id} label={name} detail={p.saleEnds && `Until ${p.saleEnds}`} value={money(p.amount)}
            onDelete={() => update((d) => ({ ...d, prices: d.prices.filter((x) => x.id !== p.id) }))} />
        );
      })
    );

  return (
    <Screen title={shop ? shop.name : 'Flyers'}>
      {shop ? (
        <>
          <Section title="Store">
            <Button title="‹ All stores" onPress={() => setStoreId(null)} />
            <Button title="Add price or deal" onPress={() => setAdding('price')} />
          </Section>
          <Section title="This week's deals">{priceRows(active.filter((p) => p.storeId === shop.id && p.saleEnds))}</Section>
          <Section title="Regular prices">{priceRows(active.filter((p) => p.storeId === shop.id && !p.saleEnds))}</Section>
        </>
      ) : (
        <Section title="Stores">
          {data.stores.map((s) => {
            const deals = active.filter((p) => p.storeId === s.id && p.saleEnds).length;
            return (
              <Row key={s.id} label={s.name} detail={s.kind}
                value={deals === 0 ? '›' : `${deals} ${deals === 1 ? 'deal' : 'deals'} ›`}
                onPress={() => setStoreId(s.id)}
                onDelete={() => update((d) => removeStore(d, s.id))} />
            );
          })}
          <Button title="Add a local store or restaurant" onPress={() => setAdding('store')} />
        </Section>
      )}
      {adding === 'price' && shop && <AddPrice storeId={shop.id} onClose={() => setAdding(null)} />}
      {adding === 'store' && <AddStore onClose={() => setAdding(null)} />}
    </Screen>
  );
}

function AddPrice({ storeId, onClose }: { storeId: string; onClose: () => void }) {
  const { update } = useStore();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState(0);
  const [days, setDays] = useState('6');

  return (
    <Sheet title="Add price" canSave={name.trim() !== '' && amount > 0} onClose={onClose}
      onSave={() =>
        update((d) => addPrice(d, name, storeId, amount, days === 'regular' ? undefined : addDays(toDay(new Date()), Number(days))))
      }>
      <Field label="Item" value={name} onChangeText={setName} placeholder="e.g. Milk 2 L" />
      <AmountField label="Price" amount={amount} onChange={setAmount} />
      <Choice value={days} onChange={setDays}
        options={[
          { value: 'regular', label: 'Regular price' },
          { value: '0', label: 'Deal ends today' },
          { value: '2', label: 'Ends in 2 days' },
          { value: '6', label: 'Ends in 6 days' },
          { value: '13', label: 'Ends in 13 days' },
        ]} />
    </Sheet>
  );
}

function AddStore({ onClose }: { onClose: () => void }) {
  const { update } = useStore();
  const [name, setName] = useState('');
  const [kind, setKind] = useState<StoreKind>('Local store');

  return (
    <Sheet title="Add store" canSave={name.trim() !== ''} onClose={onClose}
      onSave={() => update((d) => ({ ...d, stores: [...d.stores, { id: newId(), name: name.trim(), kind }] }))}>
      <Field label="Name" value={name} onChangeText={setName} />
      <Choice value={kind} onChange={setKind}
        options={(['Grocery chain', 'Local store', 'Restaurant'] as const).map((k) => ({ value: k, label: k }))} />
    </Sheet>
  );
}
