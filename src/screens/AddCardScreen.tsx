import React, { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { addUserCard, getAllCategories } from '../storage/cardStore';
import { deleteInboxMemo } from '../storage/inboxStore';
import { showAlert } from '../lib/alert';

type Props = NativeStackScreenProps<RootStackParamList, 'AddCard'>;

export function AddCardScreen({ navigation, route }: Props) {
  const prefill = route.params?.prefill;
  const sourceInboxId = route.params?.sourceInboxId;
  const [categories, setCategories] = useState<string[]>([]);
  const [category, setCategory] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [title, setTitle] = useState(prefill?.title ?? '');
  const [body, setBody] = useState(prefill?.body ?? '');
  const [memo, setMemo] = useState('');

  useFocusEffect(
    useCallback(() => {
      getAllCategories().then((cats) => {
        setCategories(cats);
        setCategory((prev) => prev || cats[0] || '');
      });
    }, [])
  );

  const handleSave = async () => {
    const finalCategory = newCategory.trim() || category.trim();
    if (!finalCategory || !title.trim() || !body.trim()) {
      showAlert('入力が足りません', 'カテゴリ・タイトル・解説は必須です。');
      return;
    }
    await addUserCard({
      category: finalCategory,
      title: title.trim(),
      body: body.trim(),
      memo: memo.trim() || undefined,
    });
    if (sourceInboxId) {
      await deleteInboxMemo(sourceInboxId);
    }
    showAlert('カードを追加しました', '', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.label}>カテゴリ</Text>
        <View style={styles.chipRow}>
          {categories.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.chip, category === c && styles.chipActive]}
              onPress={() => {
                setCategory(c);
                setNewCategory('');
              }}
            >
              <Text style={[styles.chipText, category === c && styles.chipTextActive]}>
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          style={styles.input}
          placeholder="新しいカテゴリ名（任意）"
          value={newCategory}
          onChangeText={setNewCategory}
        />

        <Text style={styles.label}>タイトル</Text>
        <TextInput
          style={styles.input}
          placeholder="例: PREP法"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>解説</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="カードの裏面に表示される説明文"
          value={body}
          onChangeText={setBody}
          multiline
        />

        <Text style={styles.label}>一言メモ（任意）</Text>
        <TextInput
          style={styles.input}
          placeholder="自分用の補足"
          value={memo}
          onChangeText={setMemo}
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>追加する</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F5F7FF',
    marginTop: 16,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E5EE',
  },
  chipActive: {
    backgroundColor: '#2E5CE6',
    borderColor: '#2E5CE6',
  },
  chipText: {
    fontSize: 13,
    color: '#3A4256',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E1E5EE',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1A2233',
    marginTop: 8,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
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
