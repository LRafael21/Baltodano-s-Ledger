import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  InteractionManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation } from '@apollo/client/react';
import type { DocumentNode } from 'graphql';
import {
  TRANSFER,
  MY_ACCOUNTS,
  ACCOUNT,
  BALANCE_SUMMARY,
  TRANSACTIONS,
} from '../graphql/operations';
import { useTheme } from '../context/ThemeContext';
import { Account } from '../types';
import type { TransferScreenProps } from '../types/navigation';
import { spacing, typography, ColorPalette } from '../theme';
import { formatAmount } from '../utils/formatCurrency';
import { TRANSACTION_LIMITS, LIMITS_MESSAGE } from '../constants/transactionLimits';
import { toast } from '../utils/toast';

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: colors.background },
    keyboard: { flex: 1 },
    scroll: { flexGrow: 1, padding: spacing.lg, paddingBottom: 48 },
    header: {
      alignItems: 'center',
      paddingVertical: spacing.xxl,
      marginBottom: spacing.md,
    },
    headerIcon: {
      width: 64,
      height: 64,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    headerTitle: { ...typography.h1, marginBottom: 4 },
    headerSub: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
    card: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: 16,
      padding: spacing.xxl,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: spacing.xl,
      ...(Platform.OS === 'ios'
        ? { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 12 }
        : { elevation: 3 }),
    },
    accountSection: { marginBottom: spacing.lg },
    sectionLabel: {
      ...typography.label,
      color: colors.textMuted,
      marginBottom: spacing.sm,
      textTransform: 'uppercase' as const,
      letterSpacing: 1,
    },
    accountOption: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: spacing.lg,
      borderRadius: 12,
      borderWidth: 2,
      marginBottom: spacing.sm,
    },
    accountOptionSelected: { borderColor: colors.primary },
    accountOptionUnselected: { borderColor: colors.border },
    accountOptionIcon: {
      width: 44,
      height: 44,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.lg,
    },
    accountOptionContent: { flex: 1 },
    accountOptionLabel: { ...typography.caption, color: colors.textMuted, marginBottom: 2 },
    accountOptionNumber: { ...typography.body, fontWeight: '600' as const },
    accountOptionBalance: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
    inputGroup: { marginBottom: spacing.xl },
    inputHint: { ...typography.caption, color: colors.textMuted, marginTop: spacing.xs },
    label: {
      ...typography.label,
      color: colors.textMuted,
      marginBottom: spacing.sm,
      textTransform: 'uppercase' as const,
      letterSpacing: 1,
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      padding: spacing.lg,
      borderRadius: 12,
      fontSize: 18,
      color: colors.text,
    },
    amountInput: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.5 },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.lg,
      borderRadius: 12,
      marginTop: spacing.lg,
      backgroundColor: colors.primary,
    },
    buttonText: { ...typography.button, color: colors.textOnPrimary },
  });
}

function AccountRow({
  acc,
  selected,
  onPress,
  colors,
  styles,
}: {
  acc: Account;
  selected: boolean;
  onPress: () => void;
  colors: ColorPalette;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.accountOption,
        selected ? styles.accountOptionSelected : styles.accountOptionUnselected,
        selected && { borderColor: colors.primary },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.accountOptionIcon, { backgroundColor: colors.primary + '20' }]}>
        <Ionicons name="wallet-outline" size={24} color={colors.primary} />
      </View>
      <View style={styles.accountOptionContent}>
        <Text style={[styles.accountOptionLabel, { color: colors.textMuted }]}>Cuenta de ahorros</Text>
        <Text style={[styles.accountOptionNumber, { color: colors.text }]}>
          {acc.accountNumber.length > 4 ? `•••• ${acc.accountNumber.slice(-4)}` : acc.accountNumber}
        </Text>
        <Text style={[styles.accountOptionBalance, { color: colors.textMuted }]}>
          Saldo: {formatAmount(acc.balance)}
        </Text>
      </View>
      {selected && <Ionicons name="checkmark-circle" size={24} color={colors.primary} />}
    </TouchableOpacity>
  );
}

export default function TransferScreen({ route, navigation }: TransferScreenProps) {
  const { fromAccountId: initFrom, toAccountId: initTo } = route.params ?? {};
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [fromAccountId, setFromAccountId] = useState<string | null>(initFrom ?? null);
  const [toAccountId, setToAccountId] = useState<string | null>(initTo ?? null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const sanitizeAmountInput = (text: string) => {
    const filtered = text.replace(/[^0-9.,]/g, '').replace(',', '.');
    const parts = filtered.split('.');
    if (parts.length > 2) return parts[0] + '.' + parts.slice(1).join('');
    if (parts[1]?.length > 2) return parts[0] + '.' + parts[1].slice(0, 2);
    return filtered;
  };

  const { data: accountsData } = useQuery<{ myAccounts: Account[] }>(MY_ACCOUNTS, {
    fetchPolicy: 'network-only',
  });
  const accounts: Account[] = accountsData?.myAccounts ?? [];
  const toAccountOptions = accounts.filter((a) => a.id !== fromAccountId);
  const fromAccountOptions = accounts.filter((a) => a.id !== toAccountId);

  const refetchQueries = useMemo(() => {
    const base: { query: DocumentNode; variables?: Record<string, unknown> }[] = [{ query: MY_ACCOUNTS }];
    if (fromAccountId) {
      base.push(
        { query: ACCOUNT, variables: { id: fromAccountId } },
        { query: BALANCE_SUMMARY, variables: { accountId: fromAccountId } },
        { query: TRANSACTIONS, variables: { accountId: fromAccountId, pagination: { page: 1, limit: 30 } } },
      );
    }
    if (toAccountId && toAccountId !== fromAccountId) {
      base.push(
        { query: ACCOUNT, variables: { id: toAccountId } },
        { query: BALANCE_SUMMARY, variables: { accountId: toAccountId } },
        { query: TRANSACTIONS, variables: { accountId: toAccountId, pagination: { page: 1, limit: 30 } } },
      );
    }
    return base;
  }, [fromAccountId, toAccountId]);

  const [doTransfer, { loading }] = useMutation(TRANSFER, {
    refetchQueries,
    awaitRefetchQueries: true,
    onCompleted: () => {
      toast.success('Listo', 'Transferencia realizada correctamente.');
      InteractionManager.runAfterInteractions(() => {
        setTimeout(() => navigation.goBack(), 400);
      });
    },
    onError: (e) => toast.error('Error', e.message),
  });

  const handleSubmit = () => {
    if (!fromAccountId) {
      toast.error('Cuenta origen', 'Selecciona la cuenta de origen');
      return;
    }
    if (!toAccountId) {
      toast.error('Cuenta destino', 'Selecciona la cuenta de destino');
      return;
    }
    const cleanAmount = amount.trim().replace(',', '.');
    if (!cleanAmount) {
      toast.error('Monto requerido', 'Ingresa el monto a transferir');
      return;
    }
    const num = parseFloat(cleanAmount);
    if (isNaN(num)) {
      toast.error('Monto inválido', 'Ingresa un número válido');
      return;
    }
    if (num < TRANSACTION_LIMITS.MIN_AMOUNT) {
      toast.error('Monto mínimo', LIMITS_MESSAGE.MIN);
      return;
    }
    if (num > TRANSACTION_LIMITS.MAX_AMOUNT) {
      toast.error('Monto máximo', LIMITS_MESSAGE.MAX);
      return;
    }
    const decimalPart = cleanAmount.split('.')[1];
    if (decimalPart && decimalPart.length > 2) {
      toast.error('Decimales', LIMITS_MESSAGE.DECIMALS);
      return;
    }

    const fromAccount = accounts.find((a) => a.id === fromAccountId);
    const fromBalance = fromAccount ? parseFloat(fromAccount.balance) : 0;
    if (fromBalance < num) {
      toast.error('Saldo insuficiente', 'La cuenta origen no tiene suficiente saldo');
      return;
    }

    doTransfer({
      variables: {
        input: {
          fromAccountId,
          toAccountId,
          amount: num,
          description: description.trim() || undefined,
        },
      },
    });
  };

  const canSubmit = fromAccountId && toAccountId && amount.trim() && !loading;

  return (
    <SafeAreaView style={styles.wrapper} edges={['bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.keyboard}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={[styles.headerIcon, { backgroundColor: colors.blue + '25' }]}>
              <Ionicons name="swap-horizontal" size={32} color={colors.blue} />
            </View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Transferir</Text>
            <Text style={styles.headerSub}>
              Mueve dinero entre tus cuentas de forma segura
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.accountSection}>
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Desde (origen)</Text>
              {fromAccountId ? (
                <>
                  {accounts
                    .filter((a) => a.id === fromAccountId)
                    .map((acc) => (
                      <AccountRow
                        key={acc.id}
                        acc={acc}
                        selected
                        onPress={() => setFromAccountId(null)}
                        colors={colors}
                        styles={styles}
                      />
                    ))}
                  <TouchableOpacity
                    style={{ marginTop: spacing.sm, alignSelf: 'flex-start' }}
                    onPress={() => {
                      setFromAccountId(null);
                      if (toAccountId === fromAccountId) setToAccountId(null);
                    }}
                  >
                    <Text style={{ ...typography.caption, color: colors.primary }}>Cambiar cuenta</Text>
                  </TouchableOpacity>
                </>
              ) : (
                fromAccountOptions.map((acc) => (
                  <AccountRow
                    key={acc.id}
                    acc={acc}
                    selected={false}
                    onPress={() => {
                      setFromAccountId(acc.id);
                      if (acc.id === toAccountId) setToAccountId(null);
                    }}
                    colors={colors}
                    styles={styles}
                  />
                ))
              )}
            </View>

            <View style={styles.accountSection}>
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Hacia (destino)</Text>
              {toAccountId ? (
                <>
                  {accounts
                    .filter((a) => a.id === toAccountId)
                    .map((acc) => (
                      <AccountRow
                        key={acc.id}
                        acc={acc}
                        selected
                        onPress={() => setToAccountId(null)}
                        colors={colors}
                        styles={styles}
                      />
                    ))}
                  <TouchableOpacity
                    style={{ marginTop: spacing.sm, alignSelf: 'flex-start' }}
                    onPress={() => setToAccountId(null)}
                  >
                    <Text style={{ ...typography.caption, color: colors.primary }}>Cambiar cuenta</Text>
                  </TouchableOpacity>
                </>
              ) : (
                toAccountOptions.map((acc) => (
                  <AccountRow
                    key={acc.id}
                    acc={acc}
                    selected={false}
                    onPress={() => setToAccountId(acc.id)}
                    colors={colors}
                    styles={styles}
                  />
                ))
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textMuted }]}>Monto (RD$)</Text>
              <TextInput
                style={[styles.input, styles.amountInput, { color: colors.text }]}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                value={amount}
                onChangeText={(t) => setAmount(sanitizeAmountInput(t))}
                keyboardType="decimal-pad"
              />
              <Text style={styles.inputHint}>Mín. RD$ 1.00 · Máx. RD$ 999,999.99</Text>
            </View>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textMuted }]}>Descripción (opcional)</Text>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Ej. Ahorro mensual, Pago préstamo..."
                placeholderTextColor={colors.textMuted}
                value={description}
                onChangeText={setDescription}
              />
            </View>
            <TouchableOpacity
              style={[styles.button, !canSubmit && { opacity: 0.6 }, loading && { opacity: 0.9 }]}
              onPress={handleSubmit}
              disabled={!canSubmit}
              activeOpacity={0.9}
            >
              {loading ? (
                <ActivityIndicator size="small" color={colors.textOnPrimary} style={{ marginRight: spacing.sm }} />
              ) : (
                <Ionicons name="checkmark-circle" size={22} color={colors.textOnPrimary} style={{ marginRight: spacing.sm }} />
              )}
              <Text style={styles.buttonText}>{loading ? 'Procesando...' : 'Transferir'}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
