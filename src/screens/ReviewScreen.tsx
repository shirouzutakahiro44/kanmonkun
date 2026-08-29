import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { useSpiralReview } from '../hooks/useSpiralReview';
import { FlashCard } from '../components/FlashCard';
import { ProgressDots } from '../components/ProgressDots';

type Props = NativeStackScreenProps<RootStackParamList, 'Review'>;

export function ReviewScreen({ navigation }: Props) {
  const { todaysCards, loading, markReviewed } = useSpiralReview();
  const [index, setIndex] = useState(0);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2E5CE6" />
      </View>
    );
  }

  if (todaysCards.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>
          表示できるカードがありません。{'\n'}設定でカテゴリを見直すか、カードを追加してください。
        </Text>
      </View>
    );
  }

  const currentCard = todaysCards[index];
  const isLast = index === todaysCards.length - 1;

  const handleUnderstood = async () => {
    await markReviewed(currentCard.id);
    if (isLast) {
      navigation.replace('Summary');
    } else {
      setIndex((prev) => prev + 1);
    }
  };

  return (
    <View style={styles.container}>
      <ProgressDots total={todaysCards.length} current={index} />
      <View style={styles.cardWrap}>
        <FlashCard key={currentCard.id} card={currentCard} />
      </View>
      <TouchableOpacity style={styles.button} onPress={handleUnderstood}>
        <Text style={styles.buttonText}>理解した</Text>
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    padding: 24,
  },
  emptyText: {
    textAlign: 'center',
    color: '#AEB7E0',
    fontSize: 15,
    lineHeight: 22,
  },
  cardWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  button: {
    backgroundColor: '#2E5CE6',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
