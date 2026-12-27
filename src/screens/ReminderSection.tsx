import { Alert } from 'react-native';
import { cancelReminder, scheduleReminder } from '../reminders.ts';
import { useStore } from '../store.tsx';
import { Button, Choice, Row, Section } from '../ui.tsx';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = [{ hour: 9, label: '9 am' }, { hour: 12, label: 'Noon' }, { hour: 18, label: '6 pm' }, { hour: 20, label: '8 pm' }];

export function ReminderSection() {
  const { data, update } = useStore();
  const reminder = data.reminder;

  // Thursday is when most Canadian grocery flyers start.
  const set = async (weekday = 5, hour = 18) => {
    try {
      if (!(await scheduleReminder(weekday, hour))) {
        Alert.alert('Notifications are off', 'Allow them for this app in your phone settings.');
        return;
      }
      update((d) => ({ ...d, reminder: { weekday, hour } }));
    } catch {
      Alert.alert('Could not set the reminder');
    }
  };
  const off = async () => {
    await cancelReminder();
    update((d) => ({ ...d, reminder: undefined }));
  };

  return (
    <Section title="Weekly reminder">
      {reminder ? (
        <>
          <Choice value={String(reminder.weekday)} onChange={(v) => set(Number(v), reminder.hour)}
            options={DAYS.map((label, i) => ({ value: String(i + 1), label }))} />
          <Choice value={String(reminder.hour)} onChange={(v) => set(reminder.weekday, Number(v))}
            options={HOURS.map((h) => ({ value: String(h.hour), label: h.label }))} />
          <Button title="Turn reminder off" onPress={off} />
        </>
      ) : (
        <>
          <Row label="Off" detail="A nudge to check the flyers and plan your shop" />
          <Button title="Turn reminder on" onPress={() => set()} />
        </>
      )}
    </Section>
  );
}
