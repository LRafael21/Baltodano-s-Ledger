import React, { useState, useMemo, useEffect } from 'react';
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
import { CREDIT, DEBIT, MY_ACCOUNTS, ACCOUNT, BALANCE_SUMMARY, TRANSACTIONS } from '../graphql/operations';
import { useTheme } from '../context/ThemeContext';
import { Account } from '../types';
import type { CreditDebitScreenProps } from '../types/navigation';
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
    headerSub: { ...typography.body, color: colors.textMuted },
    card: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: 16,
      padding: spacing.xxl,
      borderWidth: 1,
      borderColor: colors.border,
      ...(Platform.OS === 'ios'
        ? { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 12 }
        : { elevation: 3 }),
    },
    accountPicker: { marginBottom: spacing.xl },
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
    changeAccountBtn: {
      marginTop: spacing.sm,
      alignSelf: 'flex-start',
      paddingVertical: spacing.xs,
      paddingHorizontal: 0,
    },
    changeAccountText: { ...typography.caption, color: colors.primary },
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
    loader: { marginTop: spacing.xl, paddingVertical: spacing.lg },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.lg,
      borderRadius: 12,
      marginTop: spacing.lg,
    },
    buttonCredit: { backgroundColor: colors.success },
    buttonDebit: { backgroundColor: colors.danger },
    buttonText: { ...typography.button, color: colors.textOnPrimary },
  });
}

export default function CreditDebitScreen({ route, navigation }: CreditDebitScreenProps) {
  const { accountId: accountIdFromParams, type = 'credit' } = route.params;
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(accountIdFromParams ?? null);
  const [amount, setAmount] = useState('');

  const sanitizeAmountInput = (text: string) => {
    const filtered = text.replace(/[^0-9.,]/g, '').replace(',', '.');
    const parts = filtered.split('.');
    if (parts.length > 2) return parts[0] + '.' + parts.slice(1).join('');
    if (parts[1]?.length > 2) return parts[0] + '.' + parts[1].slice(0, 2);
    return filtered;
  };
  const [description, setDescription] = useState('');
  const isCredit = type === 'credit';

  const { data: accountsData } = useQuery<{ myAccounts: Account[] }>(MY_ACCOUNTS, {
    skip: !!accountIdFromParams,
    fetchPolicy: 'network-only',
  });
  const accounts: Account[] = accountsData?.myAccounts ?? [];
  const accountId = accountIdFromParams ?? selectedAccountId;

  useEffect(() => {
    if (!accountIdFromParams && accounts.length === 1 && !selectedAccountId) {
      setSelectedAccountId(accounts[0].id);
    }
  }, [accountIdFromParams, accounts, selectedAccountId]);

  const refetchQueries = useMemo(() => {
    const base: { query: DocumentNode; variables?: Record<string, unknown> }[] = [{ query: MY_ACCOUNTS }];
    if (accountId) {
      base.push(
        { query: ACCOUNT, variables: { id: accountId } },
        { query: BALANCE_SUMMARY, variables: { accountId } },
        { query: TRANSACTIONS, variables: { accountId, pagination: { page: 1, limit: 30 } } },
      );
    }
    return base;
  }, [accountId]);

  const [doCredit, { loading: l1 }] = useMutation(CREDIT, {
    refetchQueries,
    awaitRefetchQueries: true,
    onCompleted: () => {
      toast.success('Listo', 'Ingreso registrado correctamente.');
      InteractionManager.runAfterInteractions(() => {
        setTimeout(() => navigation.goBack(), 400);
      });
    },
    onError: (e) => toast.error('Error', e.message),
  });

  const [doDebit, { loading: l2 }] = useMutation(DEBIT, {
    refetchQueries,
    awaitRefetchQueries: true,
    onCompleted: () => {
      toast.success('Listo', 'Egreso registrado correctamente.');
      InteractionManager.runAfterInteractions(() => {
        setTimeout(() => navigation.goBack(), 400);
      });
    },
    onError: (e) => toast.error('Error', e.message),
  });

  const loading = l1 || l2;

  const handleSubmit = () => {
    if (!accountId) {
      toast.error('Selecciona una cuenta', 'Elige la cuenta para este movimiento');
      return;
    }
    const cleanAmount = amount.trim().replace(',', '.');
    if (!cleanAmount) {
      toast.error('Monto requerido', 'Ingresa el monto de la transacción');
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
    const input = { amount: num, description: description.trim() || undefined };
    if (isCredit) doCredit({ variables: { accountId, input } });
    else doDebit({ variables: { accountId, input } });
  };

  return (
    <SafeAreaView style={styles.wrapper} edges={['bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.keyboard}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View
              style={[styles.headerIcon, { backgroundColor: isCredit ? colors.success + '20' : colors.danger + '20' }]}
            >
              <Ionicons
                name={isCredit ? 'add' : 'remove'}
                size={32}
                color={isCredit ? colors.success : colors.danger}
              />
            </View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>{isCredit ? 'Ingreso' : 'Egreso'}</Text>
            <Text style={styles.headerSub}>
              {isCredit ? 'Registra dinero que entra a tu cuenta' : 'Registra dinero que sale de tu cuenta'}
            </Text>
          </View>

          {!accountIdFromParams && accounts.length > 0 && (
            <View style={[styles.card, styles.accountPicker]}>
              <Text style={[styles.label, { color: colors.textMuted, marginBottom: spacing.md }]}>Cuenta</Text>
              {selectedAccountId ? (
                <>
                  {accounts
                    .filter((acc) => acc.id === selectedAccountId)
                    .map((acc) => (
                      <View
                        key={acc.id}
                        style={[styles.accountOption, styles.accountOptionSelected, { borderColor: colors.primary }]}
                      >
                        <View style={[styles.accountOptionIcon, { backgroundColor: colors.primary + '20' }]}>
                          <Ionicons name="wallet-outline" size={24} color={colors.primary} />
                        </View>
                        <View style={styles.accountOptionContent}>
                          <Text style={[styles.accountOptionLabel, { color: colors.textMuted }]}>
                            Cuenta de ahorros
                          </Text>
                          <Text style={[styles.accountOptionNumber, { color: colors.text }]}>
                            {acc.accountNumber.length > 4 ? `•••• ${acc.accountNumber.slice(-4)}` : acc.accountNumber}
                          </Text>
                          <Text style={[styles.accountOptionBalance, { color: colors.textMuted }]}>
                            Saldo: {formatAmount(acc.balance)}
                          </Text>
                        </View>
                        <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                      </View>
                    ))}
                  <TouchableOpacity
                    style={styles.changeAccountBtn}
                    onPress={() => setSelectedAccountId(null)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.changeAccountText}>Cambiar cuenta</Text>
                  </TouchableOpacity>
                </>
              ) : (
                accounts.map((acc) => (
                  <TouchableOpacity
                    key={acc.id}
                    style={[styles.accountOption, styles.accountOptionUnselected]}
                    onPress={() => setSelectedAccountId(acc.id)}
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
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}

          <View style={styles.card}>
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
              <Text style={styles.inputHint}>Mín. RD$ 1.00 · Máx. RD$ 999,999.99 · 2 decimales</Text>
            </View>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textMuted }]}>Descripción (opcional)</Text>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Ej. Pago recibido, Compra en tienda..."
                placeholderTextColor={colors.textMuted}
                value={description}
                onChangeText={setDescription}
              />
            </View>
            <TouchableOpacity
              style={[
                styles.button,
                isCredit ? styles.buttonCredit : styles.buttonDebit,
                !accountId && { opacity: 0.6 },
                loading && { opacity: 0.9 },
              ]}
              onPress={handleSubmit}
              disabled={!accountId || loading}
              activeOpacity={0.9}
            >
              {loading ? (
                <ActivityIndicator size="small" color={colors.textOnPrimary} style={{ marginRight: spacing.sm }} />
              ) : (
                <Ionicons
                  name="checkmark-circle"
                  size={22}
                  color={colors.textOnPrimary}
                  style={{ marginRight: spacing.sm }}
                />
              )}
              <Text style={styles.buttonText}>{loading ? 'Procesando...' : 'Confirmar'}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
