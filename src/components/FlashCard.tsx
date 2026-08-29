import React, { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../types/card';

type Props = {
  card: Card;
};

export function FlashCard({ card }: Props) {
  const [flipped, setFlipped] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  const toggleFlip = () => {
    Animated.spring(anim, {
      toValue: flipped ? 0 : 1,
      useNativeDriver: true,
      friction: 8,
      tension: 10,
    }).start();
    setFlipped((prev) => !prev);
  };

  const frontRotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });
  const backRotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  return (
    <Pressable onPress={toggleFlip} style={styles.container}>
      <Animated.View
        style={[
          styles.face,
          styles.front,
          { transform: [{ rotateY: frontRotate }] },
        ]}
      >
        <Text style={styles.category}>{card.category}</Text>
        <Text style={styles.title}>{card.title}</Text>
        <Text style={styles.hint}>タップして確認</Text>
      </Animated.View>
      <Animated.View
        style={[
          styles.face,
          styles.back,
          { transform: [{ rotateY: backRotate }] },
        ]}
      >
        <Text style={styles.backTitle}>{card.title}</Text>
        <Text style={styles.body}>{card.body}</Text>
        {card.memo ? (
          <View style={styles.memoBox}>
            <Text style={styles.memoLabel}>メモ</Text>
            <Text style={styles.memoText}>{card.memo}</Text>
          </View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 320,
  },
  face: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 20,
    padding: 24,
    backfaceVisibility: 'hidden',
    justifyContent: 'center',
  },
  front: {
    backgroundColor: '#2E5CE6',
    alignItems: 'center',
  },
  back: {
    backgroundColor: '#F4F6FB',
    borderWidth: 1,
    borderColor: '#E1E5EE',
  },
  category: {
    color: '#C8D4FF',
    fontSize: 14,
    marginBottom: 12,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
  },
  hint: {
    color: '#C8D4FF',
    fontSize: 12,
    marginTop: 20,
  },
  backTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A2233',
    marginBottom: 12,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: '#3A4256',
  },
  memoBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FFF6DB',
  },
  memoLabel: {
    fontSize: 11,
    color: '#9A7B00',
    fontWeight: '700',
    marginBottom: 4,
  },
  memoText: {
    fontSize: 14,
    color: '#5C4A00',
  },
});
