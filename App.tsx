import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BudgetScreen } from './src/screens/BudgetScreen.tsx';
import { FlyersScreen } from './src/screens/FlyersScreen.tsx';
import { PlanScreen } from './src/screens/PlanScreen.tsx';
import { StoreProvider } from './src/store.tsx';
import { colors } from './src/ui.tsx';

const tabs = [
  { name: 'Budget', Screen: BudgetScreen },
  { name: 'Plan', Screen: PlanScreen },
  { name: 'Flyers', Screen: FlyersScreen },
];

export default function App() {
  const [tab, setTab] = useState(0);
  const { Screen } = tabs[tab];
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.fill}>
        <StoreProvider>
          <View style={styles.fill}>
            <Screen />
          </View>
          <View style={styles.bar}>
            {tabs.map((t, i) => (
              <Pressable key={t.name} style={styles.tab} accessibilityRole="tab"
                accessibilityState={{ selected: i === tab }} onPress={() => setTab(i)}>
                <Text style={[styles.tabText, i === tab && styles.tabOn]}>{t.name}</Text>
              </Pressable>
            ))}
          </View>
        </StoreProvider>
      </SafeAreaView>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  bar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#ccc', backgroundColor: colors.card },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  tabText: { color: colors.muted, fontSize: 14 },
  tabOn: { color: colors.accent, fontWeight: '700' },
});
