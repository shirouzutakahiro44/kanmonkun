import React, { useCallback, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { getSettings, saveSettings } from '../storage/settingsStore';
import { getAllCategories } from '../storage/cardStore';
import {
  cancelDailyReminder,
  requestNotificationPermission,
  scheduleDailyReminder,
} from '../lib/notifications';
import { showAlert } from '../lib/alert';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const MIN_CARDS = 1;
const MAX_CARDS = 5;
const MINUTE_STEP = 5;

function pad2(n: number): string {
  return n.toString().padStart(2, '0');
}

export function SettingsScreen({ navigation }: Props) {
  const [cardsPerSession, setCardsPerSession] = useState(3);
  const [categories, setCategories] = useState<string[]>([]);
  const [enabledCategories, setEnabledCategories] = useState<string[]>([]);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderHour, setReminderHour] = useState(9);
  const [reminderMinute, setReminderMinute] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [settings, allCategories] = await Promise.all([
          getSettings(),
          getAllCategories(),
        ]);
        setCardsPerSession(settings.cardsPerSession);
        // これまで有効だったカテゴリを引き継ぎつつ、新しく増えたカテゴリはデフォルトで有効にする
        const stillEnabled = settings.enabledCategories.filter((c) =>
          allCategories.includes(c)
        );
        const newlyAdded = allCategories.filter(
          (c) => !settings.enabledCategories.includes(c)
        );
        setCategories(allCategories);
        setEnabledCategories([...stillEnabled, ...newlyAdded]);
        setReminderEnabled(settings.reminderEnabled);
        setReminderHour(settings.reminderHour);
        setReminderMinute(settings.reminderMinute);
        setLoaded(true);
      })();
    }, [])
  );

  const toggleCategory = (category: string) => {
    setEnabledCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleToggleReminder = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        showAlert(
          '通知が許可されていません',
          '端末の設定アプリからかんもんくんの通知を許可してください。'
        );
        return;
      }
    }
    setReminderEnabled(value);
  };

  const handleSave = async () => {
    await saveSettings({
      cardsPerSession,
      enabledCategories:
        enabledCategories.length > 0 ? enabledCategories : categories,
      reminderEnabled,
      reminderHour,
      reminderMinute,
    });
    if (Platform.OS !== 'web') {
      if (reminderEnabled) {
        await scheduleDailyReminder(reminderHour, reminderMinute);
      } else {
        await cancelDailyReminder();
      }
    }
    navigation.goBack();
  };

  if (!loaded) {
    return <View style={styles.container} />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>1回に出すカード枚数</Text>
      <View style={styles.stepperRow}>
        <TouchableOpacity
          style={styles.stepperButton}
          onPress={() => setCardsPerSession((n) => Math.max(MIN_CARDS, n - 1))}
        >
          <Text style={styles.stepperButtonText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.stepperValue}>{cardsPerSession}</Text>
        <TouchableOpacity
          style={styles.stepperButton}
          onPress={() => setCardsPerSession((n) => Math.min(MAX_CARDS, n + 1))}
        >
          <Text style={styles.stepperButtonText}>＋</Text>
        </TouchableOpacity>
      </View>

      {Platform.OS !== 'web' ? (
        <>
          <Text style={styles.sectionTitle}>リマインダー通知</Text>
          <View style={styles.categoryRow}>
            <Text style={styles.categoryLabel}>毎日通知する</Text>
            <Switch value={reminderEnabled} onValueChange={handleToggleReminder} />
          </View>

          {reminderEnabled ? (
            <View style={styles.timeRow}>
              <View style={styles.timeStepper}>
                <TouchableOpacity
                  style={styles.stepperButton}
                  onPress={() => setReminderHour((h) => (h + 23) % 24)}
                >
                  <Text style={styles.stepperButtonText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.timeValue}>{pad2(reminderHour)}</Text>
                <TouchableOpacity
                  style={styles.stepperButton}
                  onPress={() => setReminderHour((h) => (h + 1) % 24)}
                >
                  <Text style={styles.stepperButtonText}>＋</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.timeColon}>:</Text>
              <View style={styles.timeStepper}>
                <TouchableOpacity
                  style={styles.stepperButton}
                  onPress={() =>
                    setReminderMinute((m) => (m - MINUTE_STEP + 60) % 60)
                  }
                >
                  <Text style={styles.stepperButtonText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.timeValue}>{pad2(reminderMinute)}</Text>
                <TouchableOpacity
                  style={styles.stepperButton}
                  onPress={() => setReminderMinute((m) => (m + MINUTE_STEP) % 60)}
                >
                  <Text style={styles.stepperButtonText}>＋</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}
        </>
      ) : null}

      <Text style={styles.sectionTitle}>対象カテゴリ</Text>
      {categories.map((category) => (
        <View key={category} style={styles.categoryRow}>
          <Text style={styles.categoryLabel}>{category}</Text>
          <Switch
            value={enabledCategories.includes(category)}
            onValueChange={() => toggleCategory(category)}
          />
        </View>
      ))}

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>保存する</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F5F7FF',
    marginTop: 20,
    marginBottom: 12,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperButtonText: {
    fontSize: 22,
    color: '#2E5CE6',
    fontWeight: '700',
  },
  stepperValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F5F7FF',
    minWidth: 32,
    textAlign: 'center',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 12,
    marginBottom: 8,
  },
  timeStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timeValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F5F7FF',
    minWidth: 36,
    textAlign: 'center',
  },
  timeColon: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F5F7FF',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
  },
  categoryLabel: {
    fontSize: 15,
    color: '#3A4256',
  },
  saveButton: {
    backgroundColor: '#2E5CE6',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
