import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Platform,
  Modal,
  Pressable,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@apollo/client/react';
import { ACCOUNT, BALANCE_SUMMARY, MY_ACCOUNTS } from '../graphql/operations';
import { useTheme } from '../context/ThemeContext';
import { spacing, radius, typography, ColorPalette } from '../theme';
import type { Account, BalanceSummary } from '../types';
import { formatAmountParts, formatAmountWithSign } from '../utils/formatCurrency';
import { ErrorState } from '../components';
import type { AccountDetailScreenProps } from '../types/navigation';

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: colors.background },
    container: { flex: 1 },
    content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.section * 2 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xxl },
    loadingText: { marginTop: spacing.md, ...typography.bodySmall, color: colors.textSecondary },
    errorText: { ...typography.h3, color: colors.danger, textAlign: 'center' },
    errorSub: {
      ...typography.bodySmall,
      color: colors.textSecondary,
      marginTop: spacing.sm,
      marginBottom: spacing.lg,
      textAlign: 'center',
    },
    retryButton: {
      marginTop: spacing.xl,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xxl,
      backgroundColor: colors.primary,
      borderRadius: radius.md,
    },
    retryText: { ...typography.button, color: colors.textOnPrimary },
    balanceSection: {
      paddingVertical: spacing.xxl,
      marginBottom: spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative' as const,
    },
    balanceHeaderBtns: {
      position: 'absolute' as const,
      top: spacing.md,
      right: 0,
      flexDirection: 'row',
      alignItems: 'center',
      zIndex: 1,
    },
    balanceLabel: {
      ...typography.caption,
      color: colors.textMuted,
      textTransform: 'uppercase' as const,
      letterSpacing: 2,
      marginBottom: spacing.sm,
    },
    balanceAmountWrap: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center' },
    balanceAmount: {
      fontSize: 48,
      fontWeight: '800' as const,
      letterSpacing: -2,
      ...(Platform.OS === 'ios' && { fontVariant: ['tabular-nums' as const] }),
      textShadowColor: colors.primary + '40',
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: 20,
    },
    balanceCents: { fontSize: 24, fontWeight: '600' as const, marginLeft: 2, opacity: 0.9 },
    balanceMeta: { ...typography.bodySmall, marginTop: spacing.sm },
    summaryRow: { flexDirection: 'row', marginBottom: spacing.xl },
    summaryCard: {
      flex: 1,
      backgroundColor: colors.surfaceElevated,
      borderRadius: 16,
      padding: spacing.lg,
      marginRight: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderLeftWidth: 4,
      ...(Platform.OS === 'ios'
        ? { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 12 }
        : { elevation: 3 }),
    },
    summaryCardCredits: { borderLeftColor: colors.success },
    summaryCardDebits: { borderLeftColor: colors.danger, marginRight: 0 },
    summaryLabel: { ...typography.caption, color: colors.textMuted, marginBottom: 4 },
    summaryCredits: { ...typography.amount, fontSize: 20, color: colors.success },
    summaryDebits: { ...typography.amount, fontSize: 20, color: colors.danger },
    sectionTitle: { ...typography.h2, color: colors.text, marginBottom: spacing.md },
    sheetBackdrop: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    sheetContent: {
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.md,
      ...(Platform.OS === 'ios'
        ? { shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.15, shadowRadius: 12 }
        : { elevation: 8 }),
    },
    sheetHandle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      alignSelf: 'center',
      marginBottom: spacing.lg,
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.xl,
    },
    sheetIconWrap: {
      width: 48,
      height: 48,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.md,
    },
    sheetTitle: { ...typography.h2, flex: 1 },
    sheetBody: {
      marginBottom: spacing.xl,
    },
    sheetCloseBtn: {
      paddingVertical: spacing.lg,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sheetCloseText: { ...typography.button, color: colors.textOnPrimary },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    infoLabel: { ...typography.bodySmall },
    infoValue: { ...typography.body, fontWeight: '600' as const },
    statusBadge: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: 8,
    },
    statusText: { ...typography.label, fontSize: 13 },
    actionCard: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: 16,
      padding: spacing.lg,
      marginBottom: spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden' as const,
      ...(Platform.OS === 'ios'
        ? { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 12 }
        : { elevation: 3 }),
    },
    actionCardInner: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
      paddingLeft: spacing.lg,
    },
    actionIconWrap: {
      width: 44,
      height: 44,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.lg,
    },
    actionContent: { flex: 1 },
    actionLabel: { ...typography.h3, marginBottom: 2 },
    actionSub: { ...typography.caption, color: colors.textMuted },
    actionArrow: { opacity: 0.7 },
  });
}

export default function AccountDetailScreen({ route, navigation }: AccountDetailScreenProps) {
  const { accountId } = route.params;
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [hideBalance, setHideBalance] = useState(false);
  const [infoSheetVisible, setInfoSheetVisible] = useState(false);
  const styles = useMemo(() => createStyles(colors), [colors]);

  const {
    data: accountData,
    loading: loadingAccount,
    error: errorAccount,
    refetch: refetchAccount,
  } = useQuery<{ account: Account }>(ACCOUNT, {
    variables: { id: accountId },
    fetchPolicy: 'network-only',
  });

  const {
    data: summaryData,
    loading: loadingSummary,
    error: errorSummary,
    refetch: refetchSummary,
  } = useQuery<{ balanceSummary: BalanceSummary }>(BALANCE_SUMMARY, {
    variables: { accountId },
    fetchPolicy: 'network-only',
    skip: !accountId,
  });

  const { data: accountsData } = useQuery<{ myAccounts: Account[] }>(MY_ACCOUNTS, {
    fetchPolicy: 'cache-first',
  });
  const accounts = accountsData?.myAccounts ?? [];
  const canTransfer = accounts.length >= 2;

  const account = accountData?.account;
  const summary = summaryData?.balanceSummary;
  const refetch = () => {
    refetchAccount();
    refetchSummary();
  };
  const refreshing = loadingAccount && loadingSummary;

  if (errorAccount) {
    return (
      <SafeAreaView style={styles.wrapper} edges={['bottom']}>
        <ErrorState
          title="No se pudo cargar la cuenta"
          message={errorAccount.message}
          onRetry={() => refetchAccount()}
        />
      </SafeAreaView>
    );
  }

  if (loadingAccount && !account) {
    return (
      <SafeAreaView style={styles.wrapper} edges={['bottom']}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Cargando cuenta...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!account) {
    return (
      <SafeAreaView style={styles.wrapper} edges={['bottom']}>
        <ErrorState title="Cuenta no encontrada" retryLabel="Volver" onRetry={() => navigation.goBack()} />
      </SafeAreaView>
    );
  }

  const balance = summary?.balance ?? account.balance;
  const balanceParts = formatAmountParts(balance || '0');
  const totalCredits = summary?.totalCredits ?? '0';
  const totalDebits = summary?.totalDebits ?? '0';
  const maskedAccount =
    account.accountNumber.length > 4 ? `•••• ${account.accountNumber.slice(-4)}` : account.accountNumber;

  return (
    <SafeAreaView style={styles.wrapper} edges={['bottom']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refetch}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.balanceSection}>
          <View style={styles.balanceHeaderBtns}>
            <TouchableOpacity
              onPress={() => setInfoSheetVisible(true)}
              hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
              style={{ padding: 4 }}
            >
              <Ionicons name="information-circle-outline" size={26} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setHideBalance((v) => !v)}
              hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
              style={{ padding: 4, marginLeft: spacing.xs }}
            >
              <Ionicons name={hideBalance ? 'eye-off-outline' : 'eye-outline'} size={24} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
          <Text style={[styles.balanceLabel, { color: colors.textMuted }]}>Saldo disponible</Text>
          {loadingSummary && !summary ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: spacing.lg }} />
          ) : (
            <View style={styles.balanceAmountWrap}>
              <Text style={[styles.balanceAmount, { color: colors.text }]}>
                {hideBalance ? 'RD$ ••••••' : balanceParts.main}
              </Text>
              {!hideBalance && (
                <Text style={[styles.balanceCents, { color: colors.textSecondary }]}>{balanceParts.cents}</Text>
              )}
            </View>
          )}
          <Text style={[styles.balanceMeta, { color: colors.textMuted }]}>Cuenta {maskedAccount}</Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, styles.summaryCardCredits]}>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Total ingresos</Text>
            <Text style={styles.summaryCredits}>{formatAmountWithSign(totalCredits, 'credit')}</Text>
          </View>
          <View style={[styles.summaryCard, styles.summaryCardDebits]}>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Total egresos</Text>
            <Text style={styles.summaryDebits}>{formatAmountWithSign(totalDebits, 'debit')}</Text>
          </View>
        </View>

        {errorSummary && <Text style={styles.errorSub}>Resumen: {errorSummary.message}</Text>}

        <Text style={styles.sectionTitle}>Acciones</Text>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Transactions', { accountId })}
          activeOpacity={0.94}
        >
          <View style={styles.actionCardInner}>
            <View style={[styles.actionIconWrap, { backgroundColor: colors.primary + '18' }]}>
              <Ionicons name="list-outline" size={22} color={colors.primary} />
            </View>
            <View style={styles.actionContent}>
              <Text style={[styles.actionLabel, { color: colors.text }]}>Ver movimientos</Text>
              <Text style={[styles.actionSub, { color: colors.textMuted }]}>Historial de transacciones</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={colors.primary} style={styles.actionArrow} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('CreditDebit', { accountId, type: 'credit' })}
          activeOpacity={0.94}
        >
          <View style={[styles.actionCardInner, { borderLeftColor: colors.success }]}>
            <View style={[styles.actionIconWrap, { backgroundColor: colors.success + '18' }]}>
              <Ionicons name="add" size={22} color={colors.success} />
            </View>
            <View style={styles.actionContent}>
              <Text style={[styles.actionLabel, { color: colors.text }]}>Ingresar dinero</Text>
              <Text style={[styles.actionSub, { color: colors.textMuted }]}>Registrar un ingreso</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={colors.success} style={styles.actionArrow} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('CreditDebit', { accountId, type: 'debit' })}
          activeOpacity={0.94}
        >
          <View style={[styles.actionCardInner, { borderLeftColor: colors.danger }]}>
            <View style={[styles.actionIconWrap, { backgroundColor: colors.danger + '18' }]}>
              <Ionicons name="remove" size={22} color={colors.danger} />
            </View>
            <View style={styles.actionContent}>
              <Text style={[styles.actionLabel, { color: colors.text }]}>Egresar dinero</Text>
              <Text style={[styles.actionSub, { color: colors.textMuted }]}>Registrar un egreso</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={colors.danger} style={styles.actionArrow} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionCard, !canTransfer && { opacity: 0.5 }]}
          onPress={() => canTransfer && navigation.navigate('Transfer', { fromAccountId: accountId })}
          activeOpacity={canTransfer ? 0.94 : 1}
          disabled={!canTransfer}
        >
          <View style={[styles.actionCardInner, { borderLeftColor: colors.blue }]}>
            <View style={[styles.actionIconWrap, { backgroundColor: colors.blue + '18' }]}>
              <Ionicons name="swap-horizontal" size={22} color={colors.blue} />
            </View>
            <View style={styles.actionContent}>
              <Text style={[styles.actionLabel, { color: colors.text }]}>Transferir a otra cuenta</Text>
              <Text style={[styles.actionSub, { color: colors.textMuted }]}>
                {canTransfer ? 'Mover dinero entre tus cuentas' : 'Necesitas al menos 2 cuentas para transferir'}
              </Text>
            </View>
            {canTransfer && <Ionicons name="arrow-forward" size={20} color={colors.blue} style={styles.actionArrow} />}
          </View>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={infoSheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setInfoSheetVisible(false)}
      >
        <Pressable
          style={[styles.sheetBackdrop, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
          onPress={() => setInfoSheetVisible(false)}
        >
          <Pressable
            style={[
              styles.sheetContent,
              {
                backgroundColor: colors.surfaceElevated,
                paddingBottom: insets.bottom + spacing.xl,
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
            <View style={styles.sheetHeader}>
              <View style={[styles.sheetIconWrap, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name="information-circle" size={28} color={colors.primary} />
              </View>
              <Text style={[styles.sheetTitle, { color: colors.text }]}>Información de la cuenta</Text>
            </View>
            <View style={styles.sheetBody}>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Número de cuenta</Text>
                <Text style={[styles.infoValue, { color: colors.text }]} selectable>
                  {account.accountNumber}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Estado</Text>
                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor:
                        account.status === 'active'
                          ? colors.success + '25'
                          : account.status === 'inactive'
                            ? colors.warning + '25'
                            : colors.danger + '25',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color:
                          account.status === 'active'
                            ? colors.success
                            : account.status === 'inactive'
                              ? colors.warning
                              : colors.danger,
                      },
                    ]}
                  >
                    {account.status === 'active' ? 'Activa' : account.status === 'inactive' ? 'Inactiva' : 'Bloqueada'}
                  </Text>
                </View>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Fecha de apertura</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {new Date(account.createdAt).toLocaleDateString('es', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
                </Text>
              </View>
              <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Tipo</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>Cuenta de ahorros</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.sheetCloseBtn, { backgroundColor: colors.primary }]}
              onPress={() => setInfoSheetVisible(false)}
              activeOpacity={0.9}
            >
              <Text style={styles.sheetCloseText}>Cerrar</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
