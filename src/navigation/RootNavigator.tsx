import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { ReviewScreen } from '../screens/ReviewScreen';
import { SummaryScreen } from '../screens/SummaryScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { AddCardScreen } from '../screens/AddCardScreen';
import { ManageMemosScreen } from '../screens/ManageMemosScreen';

export type RootStackParamList = {
  Home: undefined;
  Review: undefined;
  Summary: undefined;
  Settings: undefined;
  AddCard: undefined;
  ManageMemos: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'かんもんくん' }}
        />
        <Stack.Screen
          name="Review"
          component={ReviewScreen}
          options={{ title: '今日のカード' }}
        />
        <Stack.Screen
          name="Summary"
          component={SummaryScreen}
          options={{ title: '確認事項', headerBackVisible: false }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: '設定' }}
        />
        <Stack.Screen
          name="AddCard"
          component={AddCardScreen}
          options={{ title: 'カードを追加' }}
        />
        <Stack.Screen
          name="ManageMemos"
          component={ManageMemosScreen}
          options={{ title: '確認事項メモを管理' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
