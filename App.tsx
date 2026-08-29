import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SpaceBackground } from './src/components/SpaceBackground';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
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
