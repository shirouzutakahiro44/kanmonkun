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
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { addInboxMemo, deleteInboxMemo, getInboxMemos } from '../storage/inboxStore';
import { InboxMemo } from '../types/inboxMemo';

type Props = NativeStackScreenProps<RootStackParamList, 'Inbox'>;

function parseTags(raw: string): string[] {
  return raw
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

export function InboxScreen({ navigation }: Props) {
  const [memos, setMemos] = useState<InboxMemo[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsText, setTagsText] = useState('');

  const load = useCallback(() => {
    getInboxMemos().then(setMemos);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleAdd = async () => {
    if (!title.trim() || !content.trim()) return;
    await addInboxMemo({
      title: title.trim(),
      content: content.trim(),
      tags: parseTags(tagsText),
    });
    setTitle('');
    setContent('');
    setTagsText('');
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
        <TextInput
          style={styles.input}
          placeholder="タイトル"
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="内容"
          value={content}
          onChangeText={setContent}
          multiline
        />
        <TextInput
          style={styles.input}
          placeholder="タグ（カンマ区切り、任意）"
          value={tagsText}
          onChangeText={setTagsText}
        />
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
  addButton: {
    backgroundColor: '#2E5CE6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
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
