// Local reminders for the sealed-bid auction. Scheduled on the phone, so they arrive
// even if the app is closed and need no server or push token.
import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

const CHANNEL = 'auction'

async function ready(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Auction reminders',
      importance: Notifications.AndroidImportance.HIGH,
    })
  }
  const current = await Notifications.getPermissionsAsync()
  if (current.granted) return true
  return (await Notifications.requestPermissionsAsync()).granted
}

/** Schedules "reveal now" at the reveal window's opening and a last call an hour before it closes.
 * Returns how many reminders were scheduled (0 if permission was refused or both times passed). */
export async function scheduleRevealReminders(lot: string, revealOpens: number, revealCloses: number) {
  if (!(await ready())) return 0
  const tag = `reveal:${lot}`
  for (const n of await Notifications.getAllScheduledNotificationsAsync()) {
    if (n.content.data?.tag === tag) await Notifications.cancelScheduledNotificationAsync(n.identifier)
  }
  const now = Date.now() / 1000
  const plan = [
    {
      at: revealOpens + 30,
      title: 'Reveal your sealed bid',
      body: 'The reveal window is open. Open Netback Pocket to reveal your bid.',
    },
    {
      at: revealCloses - 3600,
      title: 'One hour left to reveal',
      body: 'Unrevealed bids do not fill. Open Netback Pocket and reveal now.',
    },
  ].filter((p) => p.at > now + 5)
  for (const p of plan) {
    await Notifications.scheduleNotificationAsync({
      content: { title: p.title, body: p.body, data: { tag, lot } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(p.at * 1000),
        channelId: CHANNEL,
      },
    })
  }
  return plan.length
}

export async function revealRemindersScheduled(lot: string) {
  const tag = `reveal:${lot}`
  return (await Notifications.getAllScheduledNotificationsAsync()).some((n) => n.content.data?.tag === tag)
}
