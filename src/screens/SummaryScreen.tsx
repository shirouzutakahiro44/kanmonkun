import React, { useCallback, useState } from 'react';
import { FlatList, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { getPinnedMemos } from '../storage/memoStore';
import { showAlert } from '../lib/alert';
import { PinnedMemo } from '../types/memo';

type Props = NativeStackScreenProps<RootStackParamList, 'Summary'>;

const TARGET_APP_URL = 'line://';

export function SummaryScreen({ navigation }: Props) {
  const [memos, setMemos] = useState<PinnedMemo[]>([]);

  useFocusEffect(
    useCallback(() => {
      getPinnedMemos().then(setMemos);
    }, [])
  );

  const handleProceed = async () => {
    try {
      const canOpen = await Linking.canOpenURL(TARGET_APP_URL);
      if (canOpen) {
        await Linking.openURL(TARGET_APP_URL);
      } else {
        showAlert('アプリが見つかりません', 'LINEがインストールされていない可能性があります。');
      }
    } catch {
      showAlert('アプリを開けませんでした', '');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>今、常に意識しておきたいこと</Text>
      {memos.length === 0 ? (
        <Text style={styles.emptyText}>
          まだ確認事項メモがありません。{'\n'}ホーム画面の「確認事項メモ」から追加できます。
        </Text>
      ) : (
        <FlatList
          data={memos}
          keyExtractor={(item) => item.id}
          style={styles.list}
          renderItem={({ item }) => (
            <View style={styles.memoRow}>
              <Text style={styles.memoBullet}>・</Text>
              <Text style={styles.memoText}>{item.text}</Text>
            </View>
          )}
        />
      )}
      <TouchableOpacity style={styles.button} onPress={handleProceed}>
        <Text style={styles.buttonText}>アプリへ進む</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => navigation.popToTop()}
      >
        <Text style={styles.secondaryButtonText}>ホームに戻る</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    padding: 24,
    paddingTop: 32,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F5F7FF',
    marginBottom: 16,
  },
  emptyText: {
    color: '#AEB7E0',
    fontSize: 14,
    lineHeight: 22,
    flex: 1,
  },
  list: {
    flex: 1,
  },
  memoRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  memoBullet: {
    color: '#2E5CE6',
    fontSize: 15,
    marginRight: 6,
  },
  memoText: {
    flex: 1,
    fontSize: 15,
    color: '#3A4256',
    lineHeight: 21,
  },
  button: {
    backgroundColor: '#2E5CE6',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  secondaryButtonText: {
    color: '#AEB7E0',
    fontSize: 14,
  },
});
