import { useState, type ReactNode } from 'react';
import {
  Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View, type TextInputProps,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { parseAmount } from './core/money.ts';

export const colors = { bg: '#f2f2f7', card: '#fff', text: '#111', muted: '#6b6b70', accent: '#0a7d4f', bad: '#c62828' };

export function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <Text style={styles.title}>{title}</Text>
      {children}
    </ScrollView>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>{title.toUpperCase()}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

type RowProps = { label: string; detail?: string; value?: string; bad?: boolean; onPress?: () => void; onDelete?: () => void };

export function Row({ label, detail, value, bad, onPress, onDelete }: RowProps) {
  return (
    <View style={styles.row}>
      <Pressable style={styles.main} onPress={onPress} disabled={!onPress}>
        <View style={styles.grow}>
          <Text style={styles.label}>{label}</Text>
          {detail ? <Text style={styles.detail}>{detail}</Text> : null}
        </View>
        {value ? <Text style={[styles.value, bad && { color: colors.bad }]}>{value}</Text> : null}
      </Pressable>
      {onDelete ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Delete ${label}`}
          hitSlop={10}
          onPress={() =>
            Alert.alert(`Delete ${label}?`, undefined, [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: onDelete },
            ])
          }
        >
          <Text style={styles.delete}>✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Button({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" style={styles.row} onPress={onPress} disabled={disabled}>
      <Text style={[styles.button, disabled && { color: colors.muted }]}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, ...input }: { label: string } & TextInputProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} style={styles.input} placeholderTextColor={colors.muted} {...input} />
    </View>
  );
}

/** A money entry that keeps what was typed and reports the number. */
export function AmountField({ label, amount, onChange }: { label: string; amount: number; onChange: (n: number) => void }) {
  const [text, setText] = useState(amount ? String(amount) : '');
  return (
    <Field
      label={label}
      value={text}
      placeholder="0.00"
      keyboardType="decimal-pad"
      onChangeText={(t) => {
        setText(t);
        onChange(parseAmount(t));
      }}
    />
  );
}

export function Choice<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.chips}>
      {options.map((o) => (
        <Pressable
          key={o.value}
          accessibilityRole="button"
          accessibilityState={{ selected: o.value === value }}
          style={[styles.chip, o.value === value && styles.chipOn]}
          onPress={() => onChange(o.value)}
        >
          <Text style={{ color: o.value === value ? '#fff' : colors.text }}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** A full-screen form with Cancel and Save. */
export function Sheet({ title, canSave, onSave, onClose, children }: {
  title: string; canSave: boolean; onSave: () => void; onClose: () => void; children: ReactNode;
}) {
  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.fill}>
          <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <Screen title={title}>
              <View style={styles.card}>{children}</View>
              <View style={[styles.card, styles.section]}>
                <Button title="Save" disabled={!canSave} onPress={() => { onSave(); onClose(); }} />
                <Button title="Cancel" onPress={onClose} />
              </View>
            </Screen>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  screen: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 32, fontWeight: '700', color: colors.text, marginBottom: 12 },
  section: { marginTop: 18 },
  heading: { fontSize: 12, color: colors.muted, marginBottom: 6, marginLeft: 12 },
  card: { backgroundColor: colors.card, borderRadius: 12, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#ddd' },
  grow: { flex: 1 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  label: { fontSize: 16, color: colors.text },
  detail: { fontSize: 13, color: colors.muted, marginTop: 2 },
  value: { fontSize: 16, color: colors.text },
  delete: { fontSize: 16, color: colors.bad },
  button: { fontSize: 16, color: colors.accent, fontWeight: '600' },
  input: { flex: 1, fontSize: 16, textAlign: 'right', color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 12 },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, backgroundColor: colors.bg },
  chipOn: { backgroundColor: colors.accent },
});
