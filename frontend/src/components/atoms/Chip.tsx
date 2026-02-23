import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { typography, spacing, radius } from '../../theme';
import { getCardShadow } from '../../theme';

export type ChipProps = {
  label: string;
  onPress: () => void;
  active?: boolean;
  variant?: 'default' | 'credit' | 'debit';
};

export function Chip({ label, onPress, active, variant = 'default' }: ChipProps) {
  const { colors } = useTheme();

  const getBgColor = () => {
    if (active) {
      if (variant === 'credit') return colors.success;
      if (variant === 'debit') return colors.danger;
      return colors.primary;
    }
    return colors.surface;
  };

  const textColor = active ? colors.textOnPrimary : colors.textSecondary;

  return (
    <TouchableOpacity
      style={[
        styles.chip,
        { backgroundColor: getBgColor() },
        !active && { ...(getCardShadow(colors.primary) ?? {}) },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
  },
  text: { ...typography.label },
});
