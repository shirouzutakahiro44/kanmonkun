import AsyncStorage from '@react-native-async-storage/async-storage';
import { Settings } from '../types/settings';
import { CATEGORIES } from '../data/cards';

const SETTINGS_KEY = '@kanmonkun/settings';

export const DEFAULT_SETTINGS: Settings = {
  cardsPerSession: 3,
  enabledCategories: [...CATEGORIES],
  reminderEnabled: false,
  reminderHour: 9,
  reminderMinute: 0,
};

export async function getSettings(): Promise<Settings> {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  if (!raw) return DEFAULT_SETTINGS;
  const parsed = JSON.parse(raw) as Partial<Settings>;
  return {
    cardsPerSession: parsed.cardsPerSession ?? DEFAULT_SETTINGS.cardsPerSession,
    enabledCategories:
      parsed.enabledCategories && parsed.enabledCategories.length > 0
        ? parsed.enabledCategories
        : DEFAULT_SETTINGS.enabledCategories,
    reminderEnabled: parsed.reminderEnabled ?? DEFAULT_SETTINGS.reminderEnabled,
    reminderHour: parsed.reminderHour ?? DEFAULT_SETTINGS.reminderHour,
    reminderMinute: parsed.reminderMinute ?? DEFAULT_SETTINGS.reminderMinute,
  };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
