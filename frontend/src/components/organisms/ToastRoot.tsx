import React from 'react';
import { Platform } from 'react-native';
import Toast, { BaseToast, ErrorToast } from 'react-native-toast-message';
import type { ToastConfigParams } from 'react-native-toast-message';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';

function ToastRoot() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const baseStyle = {
    backgroundColor: colors.surfaceElevated,
    borderLeftWidth: 5,
    borderRadius: 12,
    ...(Platform.OS === 'ios'
      ? { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12 }
      : { elevation: 6 }),
  };

  const toastConfig = {
    success: (props: ToastConfigParams<object>) => (
      <BaseToast
        {...props}
        style={{ ...baseStyle, borderLeftColor: colors.success }}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        text1Style={{
          fontSize: 16,
          fontWeight: '600',
          color: colors.text,
        }}
        text2Style={{
          fontSize: 14,
          color: colors.textSecondary,
        }}
      />
    ),
    error: (props: ToastConfigParams<object>) => (
      <ErrorToast
        {...props}
        style={{ ...baseStyle, borderLeftColor: colors.danger }}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        text1Style={{
          fontSize: 16,
          fontWeight: '600',
          color: colors.text,
        }}
        text2Style={{
          fontSize: 14,
          color: colors.textSecondary,
        }}
      />
    ),
    info: (props: ToastConfigParams<object>) => (
      <BaseToast
        {...props}
        style={{ ...baseStyle, borderLeftColor: colors.primary }}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        text1Style={{
          fontSize: 16,
          fontWeight: '600',
          color: colors.text,
        }}
        text2Style={{
          fontSize: 14,
          color: colors.textSecondary,
        }}
      />
    ),
  };

  return <Toast config={toastConfig} position="top" topOffset={insets.top + 8} visibilityTime={3500} />;
}

export default ToastRoot;
