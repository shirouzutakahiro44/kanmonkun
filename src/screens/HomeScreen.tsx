import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.logo}>かんもんくん</Text>
        <Text style={styles.tagline}>
          他のアプリを開く前に、{'\n'}知識を体に染み込ませる
        </Text>
      </View>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => navigation.navigate('Review')}
      >
        <Text style={styles.primaryButtonText}>今日のカードを見る</Text>
      </TouchableOpacity>

      <View style={styles.linkRow}>
        <TouchableOpacity onPress={() => navigation.navigate('Inbox')}>
          <Text style={styles.link}>メモ帳</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
          <Text style={styles.link}>設定</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('AddCard')}>
          <Text style={styles.link}>カードを追加</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('ManageMemos')}>
          <Text style={styles.link}>確認事項メモ</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    padding: 24,
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logo: {
    fontSize: 32,
    fontWeight: '800',
    color: '#F5F7FF',
    marginBottom: 12,
  },
  tagline: {
    fontSize: 15,
    color: '#AEB7E0',
    textAlign: 'center',
    lineHeight: 22,
  },
  primaryButton: {
    backgroundColor: '#2E5CE6',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  linkRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 24,
    rowGap: 14,
    marginTop: 32,
  },
  link: {
    color: '#7C93FF',
    fontSize: 14,
    fontWeight: '600',
  },
});
