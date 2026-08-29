import React, { useCallback, useMemo, useState } from 'react';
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
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { addInboxMemo, deleteInboxMemo, getInboxMemos } from '../storage/inboxStore';
import { InboxMemo } from '../types/inboxMemo';

type Props = NativeStackScreenProps<RootStackParamList, 'Inbox'>;

const PLACEHOLDER_COLOR = '#9AA3B8';

export function InboxScreen({ navigation }: Props) {
  const [memos, setMemos] = useState<InboxMemo[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newTagText, setNewTagText] = useState('');

  const existingTags = useMemo(() => {
    const all = memos.flatMap((m) => m.tags);
    return Array.from(new Set(all));
  }, [memos]);

  const load = useCallback(() => {
    getInboxMemos().then(setMemos);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddNewTag = () => {
    const tag = newTagText.trim();
    if (!tag || selectedTags.includes(tag)) return;
    setSelectedTags((prev) => [...prev, tag]);
    setNewTagText('');
  };

  const handleAdd = async () => {
    if (!title.trim() || !content.trim()) return;
    await addInboxMemo({
      title: title.trim(),
      content: content.trim(),
      tags: selectedTags,
    });
    setTitle('');
    setContent('');
    setSelectedTags([]);
    setNewTagText('');
    load();
  };

  const handleDelete = async (id: string) => {
    await deleteInboxMemo(id);
    load();
  };

  const handlePromote = (memo: InboxMemo) => {
    navigation.navigate('AddCard', {
      prefill: { title: memo.title, body: memo.content },
      sourceInboxId: memo.id,
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.description}>
        気づいたことをサッと書き留めて、後でフラッシュカードに仕上げましょう。
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>タイトル</Text>
        <TextInput
          style={styles.input}
          placeholder="例: 顧客ヒアリングでの気づき"
          placeholderTextColor={PLACEHOLDER_COLOR}
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>内容</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="気づいたことを書き留める"
          placeholderTextColor={PLACEHOLDER_COLOR}
          value={content}
          onChangeText={setContent}
          multiline
        />

        <Text style={styles.label}>タグ（任意）</Text>
        {existingTags.length > 0 ? (
          <View style={styles.chipRow}>
            {existingTags.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={[styles.chip, selectedTags.includes(tag) && styles.chipActive]}
                onPress={() => toggleTag(tag)}
              >
                <Text
                  style={[styles.chipText, selectedTags.includes(tag) && styles.chipTextActive]}
                >
                  {tag}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
        <View style={styles.newTagRow}>
          <TextInput
            style={[styles.input, styles.newTagInput]}
            placeholder="新しいタグ名"
            placeholderTextColor={PLACEHOLDER_COLOR}
            value={newTagText}
            onChangeText={setNewTagText}
            onSubmitEditing={handleAddNewTag}
          />
          <TouchableOpacity style={styles.newTagButton} onPress={handleAddNewTag}>
            <Text style={styles.newTagButtonText}>追加</Text>
          </TouchableOpacity>
        </View>
        {selectedTags.filter((t) => !existingTags.includes(t)).length > 0 ? (
          <View style={styles.chipRow}>
            {selectedTags
              .filter((t) => !existingTags.includes(t))
              .map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[styles.chip, styles.chipActive]}
                  onPress={() => toggleTag(tag)}
                >
                  <Text style={styles.chipTextActive}>{tag} ×</Text>
                </TouchableOpacity>
              ))}
          </View>
        ) : null}

        <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
          <Text style={styles.addButtonText}>メモを追加</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        style={styles.list}
        data={memos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.memoCard}>
            <Text style={styles.memoTitle}>{item.title}</Text>
            <Text style={styles.memoContent}>{item.content}</Text>
            {item.tags.length > 0 ? (
              <View style={styles.tagRow}>
                {item.tags.map((tag) => (
                  <View key={tag} style={styles.tagChip}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            ) : null}
            <View style={styles.actionRow}>
              <TouchableOpacity onPress={() => handlePromote(item)}>
                <Text style={styles.promoteText}>カード化</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)}>
                <Text style={styles.deleteText}>削除</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>まだメモがありません。</Text>
        }
      />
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
  form: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F5F7FF',
    marginBottom: 8,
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
    marginBottom: 8,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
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
  newTagRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  newTagInput: {
    flex: 1,
    marginBottom: 0,
  },
  newTagButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E1E5EE',
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  newTagButtonText: {
    color: '#2E5CE6',
    fontWeight: '700',
    fontSize: 14,
  },
  addButton: {
    backgroundColor: '#2E5CE6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  list: {
    flex: 1,
  },
  memoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  memoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A2233',
    marginBottom: 6,
  },
  memoContent: {
    fontSize: 14,
    color: '#3A4256',
    lineHeight: 20,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  tagChip: {
    backgroundColor: '#EEF1FB',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 12,
    color: '#4A5578',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 12,
  },
  promoteText: {
    color: '#2E5CE6',
    fontSize: 13,
    fontWeight: '700',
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
});
