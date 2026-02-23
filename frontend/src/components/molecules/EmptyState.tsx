import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { typography, spacing } from '../../theme';
import { Button } from '../atoms/Button';

export type EmptyStateProps = {
  title: string;
  subtitle?: string;
  icon?: 'folder-open-outline' | 'receipt-outline' | 'wallet-outline';
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
  style?: ViewStyle;
};

export function EmptyState({
  title,
  subtitle,
  icon = 'folder-open-outline',
  actionLabel,
  onAction,
  actionDisabled,
  style,
}: EmptyStateProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, style]}>
      <Ionicons name={icon} size={48} color={colors.textMuted} style={styles.icon} />
      <Text style={[styles.title, { color: colors.textSecondary }]}>{title}</Text>
      {subtitle && <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>}
      {actionLabel && onAction && (
        <Button label={actionLabel} onPress={onAction} disabled={actionDisabled} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
  },
  icon: { marginBottom: spacing.md },
  title: { ...typography.h3, marginBottom: spacing.xs, textAlign: 'center' },
  subtitle: { ...typography.bodySmall, marginBottom: spacing.xl, textAlign: 'center' },
});
