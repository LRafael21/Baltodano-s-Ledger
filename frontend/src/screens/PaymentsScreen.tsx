import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useApolloClient } from '@apollo/client/react';
import { MY_ACCOUNTS, TRANSACTIONS } from '../graphql/operations';
import { useTheme } from '../context/ThemeContext';
import { Account, Transaction } from '../types';
import { spacing, typography, ColorPalette } from '../theme';
import { formatAmountWithSign } from '../utils/formatCurrency';
import { EmptyState, ErrorState } from '../components';
import type { PaymentsScreenProps } from '../types/navigation';
import { formatTransactionDate, formatSectionDate } from '../utils/dateFormatters';
import { useTransactionFilters } from '../hooks/useTransactionFilters';
import { TransactionFilters } from '../components';

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
    },
    title: { ...typography.h1, color: colors.text },
    centered: { flex: 1, justifyContent: 'center' },
    empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xxl },
    emptyEmoji: { fontSize: 48, marginBottom: spacing.md },
    emptyTitle: { ...typography.h3, color: colors.textSecondary, marginBottom: spacing.xs },
    emptySub: { ...typography.bodySmall, color: colors.textMuted, marginBottom: spacing.xl, textAlign: 'center' },
    cta: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      backgroundColor: colors.primary,
      borderRadius: 12,
    },
    ctaText: { ...typography.button, color: colors.textOnPrimary },
    list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.section * 2 },
    sectionHeader: {
      ...typography.caption,
      color: colors.textMuted,
      marginTop: spacing.xl,
      marginBottom: spacing.sm,
      textTransform: 'capitalize' as const,
    },
    sectionHeaderFirst: { marginTop: spacing.md },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceElevated,
      padding: spacing.lg,
      borderRadius: 12,
      marginBottom: spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
      ...(Platform.OS === 'ios'
        ? { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 }
        : { elevation: 2 }),
    },
    iconWrap: {
      width: 44,
      height: 44,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.lg,
    },
    iconCredit: { backgroundColor: colors.success + '25' },
    iconDebit: { backgroundColor: colors.danger + '25' },
    rowContent: { flex: 1 },
    rowDesc: { ...typography.body, marginBottom: 2 },
    rowMeta: { ...typography.caption, color: colors.textMuted },
    rowAmount: { ...typography.h3 },
    amountCredit: { color: colors.success },
    amountDebit: { color: colors.danger },
  });
}

type TransactionWithSection = Transaction & { sectionDate: string };

type FlatListEntry = { type: 'header'; sectionDate?: string } | { type: 'item'; item: Transaction };

const EMPTY_ACCOUNTS: Account[] = [];

export default function PaymentsScreen({ navigation }: PaymentsScreenProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [refreshing, setRefreshing] = useState(false);

  const filters = useTransactionFilters();
  const { filter } = filters;

  const client = useApolloClient();
  const {
    data: accountsData,
    error: errorAccounts,
    refetch: refetchAccounts,
    loading,
  } = useQuery<{ myAccounts: Account[] }>(MY_ACCOUNTS, { fetchPolicy: 'network-only' });
  const accounts = useMemo(() => accountsData?.myAccounts ?? EMPTY_ACCOUNTS, [accountsData?.myAccounts]);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingTx, setLoadingTx] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);
  const filterRef = useRef(filter);
  filterRef.current = filter;

  const fetchAllTransactions = useCallback(async () => {
    if (accounts.length === 0) {
      setTransactions([]);
      setTxError(null);
      return;
    }
    const currentFilter = filterRef.current;
    setLoadingTx(true);
    setTxError(null);
    try {
      const results = await Promise.all(
        accounts.map((acc) =>
          client.query<{ transactions: { items: Transaction[] } }>({
            query: TRANSACTIONS,
            variables: {
              accountId: acc.id,
              filter: currentFilter,
              pagination: { page: 1, limit: 30 },
            },
            fetchPolicy: 'network-only',
          }),
        ),
      );
      const all = results.flatMap((r) => r.data?.transactions?.items ?? []);
      all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setTransactions(all.slice(0, 50));
    } catch (e) {
      setTxError(e instanceof Error ? e.message : 'No se pudieron cargar los movimientos');
    } finally {
      setLoadingTx(false);
    }
  }, [accounts, client]);

  useEffect(() => {
    fetchAllTransactions();
  }, [fetchAllTransactions, filter]);

  const accountMap = useMemo(() => {
    const map: Record<string, Account> = {};
    accounts.forEach((a) => {
      map[a.id] = a;
    });
    return map;
  }, [accounts]);

  const getAccountLabel = (accountId: string) => {
    const acc = accountMap[accountId];
    if (!acc) return 'Cuenta';
    return acc.accountNumber.length > 4 ? `Cuenta •••• ${acc.accountNumber.slice(-4)}` : `Cuenta ${acc.accountNumber}`;
  };

  const sections = useMemo(() => {
    const byDate: Record<string, TransactionWithSection[]> = {};
    transactions.forEach((tx) => {
      const key = new Date(tx.createdAt).toDateString();
      if (!byDate[key]) byDate[key] = [];
      byDate[key].push({ ...tx, sectionDate: formatSectionDate(tx.createdAt) });
    });
    return Object.entries(byDate).sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime());
  }, [transactions]);

  const flatData = useMemo((): FlatListEntry[] => {
    const out: FlatListEntry[] = [];
    sections.forEach(([, items]) => {
      out.push({ type: 'header', sectionDate: items[0]?.sectionDate });
      items.forEach((item) => out.push({ type: 'item', item }));
    });
    return out;
  }, [sections]);

  const onRefresh = async () => {
    setRefreshing(true);
    setTxError(null);
    const result = await refetchAccounts();
    const freshAccounts: Account[] = result.data?.myAccounts ?? [];
    if (freshAccounts.length > 0) {
      setLoadingTx(true);
      try {
        const results = await Promise.all(
          freshAccounts.map((acc) =>
            client.query<{ transactions: { items: Transaction[] } }>({
              query: TRANSACTIONS,
              variables: {
                accountId: acc.id,
                filter,
                pagination: { page: 1, limit: 30 },
              },
              fetchPolicy: 'network-only',
            }),
          ),
        );
        const all = results.flatMap((r) => r.data?.transactions?.items ?? []);
        all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setTransactions(all.slice(0, 50));
      } catch (e) {
        setTxError(e instanceof Error ? e.message : 'No se pudieron cargar los movimientos');
      } finally {
        setLoadingTx(false);
      }
    } else {
      setTransactions([]);
    }
    setRefreshing(false);
  };

  const handleRetryTx = () => {
    setTxError(null);
    fetchAllTransactions();
  };

  const handleRetryAccounts = () => refetchAccounts();

  const listHeader = (
    <View style={{ paddingHorizontal: spacing.lg }}>
      <TransactionFilters
        typeFilter={filters.typeFilter}
        onTypeFilterChange={filters.setTypeFilter}
        dateFrom={filters.dateFrom}
        dateTo={filters.dateTo}
        onOpenDatePicker={filters.openDatePicker}
        datePickerMode={filters.datePickerMode}
        pickerDate={filters.pickerDate}
        onDateChange={filters.onDateChange}
        onCloseDatePicker={filters.closeDatePicker}
        onApplyPreset={filters.applyPreset}
        onClearDates={filters.clearDates}
      />
    </View>
  );

  if (errorAccounts) {
    return (
      <SafeAreaView style={styles.wrapper} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Actividad</Text>
        </View>
        <ErrorState
          title="No se pudieron cargar las cuentas"
          message={errorAccounts.message}
          onRetry={handleRetryAccounts}
        />
      </SafeAreaView>
    );
  }

  if (accounts.length === 0 && !loading) {
    return (
      <SafeAreaView style={styles.wrapper} edges={['top']}>
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Sin actividad</Text>
          <Text style={styles.emptySub}>Crea una cuenta para ver tus movimientos</Text>
          <TouchableOpacity style={styles.cta} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.ctaText}>Ir a Inicio</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (txError && !loadingTx && transactions.length === 0) {
    return (
      <SafeAreaView style={styles.wrapper} edges={['top']}>
        {listHeader}
        <View style={styles.centered}>
          <ErrorState title="No se pudieron cargar los movimientos" message={txError} onRetry={handleRetryTx} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.wrapper} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Actividad</Text>
      </View>
      {loadingTx && transactions.length === 0 ? (
        <>
          {listHeader}
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        </>
      ) : (
        <FlatList
          data={flatData}
          keyExtractor={(entry) => (entry.type === 'header' ? `header-${entry.sectionDate}` : `item-${entry.item.id}`)}
          contentContainerStyle={styles.list}
          ListHeaderComponent={listHeader}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <EmptyState
                title="Sin movimientos"
                subtitle="Los ingresos y egresos de todas tus cuentas aparecerán aquí"
                icon="receipt-outline"
              />
            </View>
          }
          renderItem={({ item: entry }) => {
            if (entry.type === 'header') {
              return (
                <Text
                  style={[
                    styles.sectionHeader,
                    flatData.indexOf(entry) === 0 && styles.sectionHeaderFirst,
                    { color: colors.textMuted },
                  ]}
                >
                  {entry.sectionDate}
                </Text>
              );
            }
            const tx = entry.item;
            return (
              <TouchableOpacity
                style={styles.row}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('AccountDetail', { accountId: tx.accountId })}
              >
                <View style={[styles.iconWrap, tx.type === 'credit' ? styles.iconCredit : styles.iconDebit]}>
                  <Ionicons
                    name={tx.type === 'credit' ? 'add' : 'remove'}
                    size={22}
                    color={tx.type === 'credit' ? colors.success : colors.danger}
                  />
                </View>
                <View style={styles.rowContent}>
                  <Text style={[styles.rowDesc, { color: colors.text }]}>
                    {tx.description || (tx.type === 'credit' ? 'Ingreso' : 'Egreso')}
                  </Text>
                  <Text style={[styles.rowMeta, { color: colors.textMuted }]}>
                    {getAccountLabel(tx.accountId)} · {formatTransactionDate(tx.createdAt)}
                  </Text>
                </View>
                <Text style={[styles.rowAmount, tx.type === 'credit' ? styles.amountCredit : styles.amountDebit]}>
                  {formatAmountWithSign(tx.amount, tx.type)}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
