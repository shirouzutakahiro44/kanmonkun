import { Alert, Platform } from 'react-native';

type AlertButton = {
  text?: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
};

// react-native-webのAlert.alertはボタンのonPressコールバックを呼ばないため、
// Web環境ではwindow.alertに差し替えてコールバックを手動で発火させる。
export function showAlert(
  title: string,
  message?: string,
  buttons?: AlertButton[]
) {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
    const primaryButton = buttons?.find((b) => b.style !== 'cancel') ?? buttons?.[0];
    primaryButton?.onPress?.();
    return;
  }
  Alert.alert(title, message, buttons);
}
