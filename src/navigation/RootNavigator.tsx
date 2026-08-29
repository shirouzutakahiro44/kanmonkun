import React from 'react';
import { DarkTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { ReviewScreen } from '../screens/ReviewScreen';
import { SummaryScreen } from '../screens/SummaryScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { AddCardScreen } from '../screens/AddCardScreen';
import { ManageMemosScreen } from '../screens/ManageMemosScreen';
import { InboxScreen } from '../screens/InboxScreen';
import { navigationRef } from './navigationRef';

export type RootStackParamList = {
  Home: undefined;
  Review: undefined;
  Summary: undefined;
  Settings: undefined;
  AddCard:
    | { prefill?: { title: string; body: string }; sourceInboxId?: string }
    | undefined;
  ManageMemos: undefined;
  Inbox: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const SPACE_HEADER = '#0A0D22';

const spaceTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#7C93FF',
    background: 'transparent',
    card: SPACE_HEADER,
    text: '#F5F7FF',
    border: 'transparent',
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer ref={navigationRef} theme={spaceTheme}>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: SPACE_HEADER },
          headerTintColor: '#F5F7FF',
          headerTitleStyle: { color: '#F5F7FF', fontWeight: '700' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: 'transparent' },
        }}
      >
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
        <Stack.Screen
          name="Inbox"
          component={InboxScreen}
          options={{ title: 'メモ帳' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
