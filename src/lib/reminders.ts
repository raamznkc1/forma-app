import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { tx } from '../i18n';

export interface ReminderSettings {
  workout: { enabled: boolean; days: number[]; hour: number; minute: number }; // days: 0=Pzt … 6=Paz
  water: { enabled: boolean; fromHour: number; toHour: number; everyHours: number };
  weighIn: { enabled: boolean; day: number; hour: number };
}

export const DEFAULT_REMINDERS: ReminderSettings = {
  workout: { enabled: false, days: [0, 2, 4], hour: 18, minute: 0 },
  water: { enabled: false, fromHour: 9, toHour: 21, everyHours: 2 },
  weighIn: { enabled: false, day: 0, hour: 8 },
};

export const remindersSupported = Platform.OS !== 'web';

if (remindersSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/** 0=Pazartesi → expo weekday (1=Pazar … 7=Cumartesi) */
const toExpoWeekday = (d: number) => ((d + 1) % 7) + 1;

export async function ensurePermission() {
  if (!remindersSupported) return false;
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('reminders', {
    name: tx('Hatırlatıcılar', 'Reminders'),
    // eslint-disable-next-line import/namespace -- re-exported via export *
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function applyReminders(r: ReminderSettings) {
  if (!remindersSupported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const any = r.workout.enabled || r.water.enabled || r.weighIn.enabled;
  if (!any) return;
  if (!(await ensurePermission())) return;

  await ensureChannel();

  const W = Notifications.SchedulableTriggerInputTypes.WEEKLY;
  const D = Notifications.SchedulableTriggerInputTypes.DAILY;

  if (r.workout.enabled) {
    for (const d of r.workout.days) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: tx('Antrenman zamanı 💪', 'Time to train 💪'),
          body: tx('Bugün antrenman günün. Hadi FORMA\'yı aç ve başla!', "It's a training day. Open FORMA and get going!"),
        },
        trigger: { type: W, weekday: toExpoWeekday(d), hour: r.workout.hour, minute: r.workout.minute, channelId: 'reminders' },
      });
    }
  }

  if (r.water.enabled) {
    for (let h = r.water.fromHour; h <= r.water.toHour; h += Math.max(1, r.water.everyHours)) {
      await Notifications.scheduleNotificationAsync({
        content: { title: tx('Su iç 💧', 'Drink water 💧'), body: tx('Bir bardak su içip kaydetmeyi unutma.', "Have a glass of water and log it.") },
        trigger: { type: D, hour: h, minute: 0, channelId: 'reminders' },
      });
    }
  }

  if (r.weighIn.enabled) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: tx('Haftalık ölçüm 📏', 'Weekly check-in 📏'),
        body: tx('Aç karnına tartıl ve ölçülerini kaydet.', 'Weigh in before breakfast and log your measurements.'),
      },
      trigger: { type: W, weekday: toExpoWeekday(r.weighIn.day), hour: r.weighIn.hour, minute: 0, channelId: 'reminders' },
    });
  }
}

/** Dinlenme bitince bildirim (telefon kilitliyken de duyulsun). İzin yoksa sessizce geçer. */
export async function scheduleRestDone(seconds: number): Promise<string | null> {
  if (!remindersSupported || seconds < 5) return null;
  try {
    const perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) return null;
    await ensureChannel();
    return await Notifications.scheduleNotificationAsync({
      content: { title: tx('Dinlenme bitti ⏱', 'Rest is over ⏱'), body: tx('Sıradaki sete geç!', 'Time for your next set!') },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.round(seconds), channelId: 'reminders' },
    });
  } catch {
    return null;
  }
}

export function cancelScheduled(id: string | null) {
  if (!remindersSupported || !id) return;
  Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
}
