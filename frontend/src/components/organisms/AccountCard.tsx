import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { Account } from '../../types';
import { spacing, typography, ColorPalette } from '../../theme';
import { formatAmount } from '../../utils/formatCurrency';

export type AccountCardProps = {
  account: Account;
  hideBalance?: boolean;
  onPress?: () => void;
};

export function AccountCard({ account, hideBalance = false, onPress }: AccountCardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const displayNumber =
    account.accountNumber.length > 4 ? `•••• ${account.accountNumber.slice(-4)}` : account.accountNumber;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.94} disabled={!onPress}>
      <View style={styles.inner}>
        <View style={[styles.iconWrap, { backgroundColor: colors.primary + '15' }]}>
          <Ionicons name="wallet-outline" size={20} color={colors.primary} />
        </View>
        <View style={styles.content}>
          <Text style={[styles.label, { color: colors.textMuted }]}>Cuenta de ahorros</Text>
          <Text style={[styles.accountNumber, { color: colors.text }]}>{displayNumber}</Text>
          <Text style={[styles.balance, { color: colors.text }]}>
            {hideBalance ? 'RD$ ••••••' : formatAmount(account.balance)}
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>Saldo disponible</Text>
        </View>
        {onPress && <Ionicons name="arrow-forward" size={18} color={colors.primary} style={styles.arrow} />}
      </View>
    </TouchableOpacity>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: 16,
      marginBottom: spacing.md,
      overflow: 'hidden' as const,
      borderWidth: 1,
      borderColor: colors.border,
      ...(Platform.OS === 'ios'
        ? { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 12 }
        : { elevation: 3 }),
    },
    inner: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: spacing.lg,
      minHeight: 82,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    iconWrap: {
      width: 40,
      height: 40,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.md,
    },
    content: { flex: 1 },
    label: { ...typography.caption, marginBottom: 1, letterSpacing: 0.5, textTransform: 'uppercase' as const },
    accountNumber: { ...typography.body, fontWeight: '600' as const, marginBottom: 4, letterSpacing: 1 },
    balance: { ...typography.amountSmall, letterSpacing: -0.5 },
    meta: { ...typography.caption, marginTop: 1 },
    arrow: { opacity: 0.7 },
  });
}
