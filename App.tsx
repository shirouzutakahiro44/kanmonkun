import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { SpaceBackground } from './src/components/SpaceBackground';
import { RootNavigator } from './src/navigation/RootNavigator';
import { navigationRef } from './src/navigation/navigationRef';
import { configureNotificationHandler } from './src/lib/notifications';

if (Platform.OS !== 'web') {
  configureNotificationHandler();
}

function navigateToReview(attemptsLeft = 10) {
  if (navigationRef.isReady()) {
    navigationRef.navigate('Review');
  } else if (attemptsLeft > 0) {
    setTimeout(() => navigateToReview(attemptsLeft - 1), 300);
  }
}

export default function App() {
  useEffect(() => {
    // expo-notificationsの通知タップ検知はWeb未対応のためネイティブのみで有効化
    if (Platform.OS === 'web') return;
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) navigateToReview();
    });
    const subscription = Notifications.addNotificationResponseReceivedListener(
      () => navigateToReview()
    );
    return () => subscription.remove();
  }, []);

  return (
    <View style={styles.root}>
      <SpaceBackground />
      <RootNavigator />
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
