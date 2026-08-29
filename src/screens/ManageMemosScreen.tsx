import React, { useCallback, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { addPinnedMemo, deletePinnedMemo, getPinnedMemos } from '../storage/memoStore';
import { PinnedMemo } from '../types/memo';

export function ManageMemosScreen() {
  const [memos, setMemos] = useState<PinnedMemo[]>([]);
  const [text, setText] = useState('');

  const load = useCallback(() => {
    getPinnedMemos().then(setMemos);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleAdd = async () => {
    if (!text.trim()) return;
    await addPinnedMemo(text.trim());
    setText('');
    load();
  };

  const handleDelete = async (id: string) => {
    await deletePinnedMemo(id);
    load();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.description}>
        レビュー完了後の画面に表示される「常に確認しておきたいこと」の一覧です。
      </Text>
      <FlatList
        style={styles.list}
        data={memos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.memoRow}>
            <Text style={styles.memoText}>{item.text}</Text>
            <TouchableOpacity onPress={() => handleDelete(item.id)}>
              <Text style={styles.deleteText}>削除</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>まだメモがありません。</Text>
        }
      />
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="例: 相手のWhy Soを常に問う"
          value={text}
          onChangeText={setText}
          onSubmitEditing={handleAdd}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
          <Text style={styles.addButtonText}>追加</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    padding: 24,
  },
  description: {
    fontSize: 13,
    color: '#AEB7E0',
    marginBottom: 16,
    lineHeight: 19,
  },
  list: {
    flex: 1,
  },
  memoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  memoText: {
    flex: 1,
    fontSize: 15,
    color: '#3A4256',
    marginRight: 12,
  },
  deleteText: {
    color: '#D64545',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyText: {
    color: '#9AA3B8',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 24,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  input: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E1E5EE',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  addButton: {
    backgroundColor: '#2E5CE6',
    borderRadius: 12,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
