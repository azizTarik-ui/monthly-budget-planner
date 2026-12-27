import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Show the reminder even if the app is open when it fires.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Replaces any earlier reminder. Returns false if notifications are not allowed. */
export async function scheduleReminder(weekday: number, hour: number): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Weekly reminder',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return false;
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Plan this week’s shop', body: 'Check the new flyers and add this week’s deals.' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      channelId: 'reminders',
      weekday, // 1 is Sunday
      hour,
      minute: 0,
    },
  });
  return true;
}

export const cancelReminder = () => Notifications.cancelAllScheduledNotificationsAsync();
