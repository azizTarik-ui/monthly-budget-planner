import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';
import { emptyData, type AppData } from './core/models.ts';

const KEY = 'budget-planner';

type Value = { data: AppData; update: (change: (data: AppData) => AppData) => void };
const Context = createContext<Value | null>(null);

/** Holds the app's data and saves it on the phone. Shows nothing until the data has loaded. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const changed = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(async (text) => {
        if (!text) return setData(emptyData());
        try {
          setData({ ...emptyData(), ...JSON.parse(text) });
        } catch {
          // Keep the unreadable copy so the next save does not destroy it.
          await AsyncStorage.setItem(`${KEY}-unreadable`, text);
          setData(emptyData());
        }
      })
      .catch(() => Alert.alert('Could not load your data', 'Close the app and open it again.'));
  }, []);

  useEffect(() => {
    if (data && changed.current) {
      AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() =>
        Alert.alert('Could not save your last change'),
      );
    }
  }, [data]);

  if (!data) return null;
  const update = (change: (d: AppData) => AppData) => {
    changed.current = true;
    setData((current) => change(current!));
  };
  return <Context.Provider value={{ data, update }}>{children}</Context.Provider>;
}

export const useStore = () => useContext(Context)!;
