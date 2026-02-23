import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@apollo/client/react';
import { TRANSACTIONS } from '../graphql/operations';
import type { Transaction, PaginatedResult } from '../types';
import { useTheme } from '../context/ThemeContext';
import { spacing, radius, typography, getCardShadow, ColorPalette } from '../theme';
import { formatAmountWithSign } from '../utils/formatCurrency';
import { useTransactionFilters } from '../hooks/useTransactionFilters';
import { TransactionFilters, ErrorState, EmptyState } from '../components';
import type { TransactionsScreenProps } from '../types/navigation';

export default function TransactionsScreen({ route }: TransactionsScreenProps) {
  const { accountId } = route.params;
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [page, setPage] = useState(1);
  const limit = 5;

  const filters = useTransactionFilters({
    onFilterChange: () => setPage(1),
  });

  const { data, loading, error, refetch } = useQuery<{
    transactions: PaginatedResult<Transaction>;
  }>(TRANSACTIONS, {
    variables: {
      accountId,
      filter: filters.filter,
      pagination: { page, limit },
    },
    fetchPolicy: 'network-only',
  });

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const result = data?.transactions;
  const items: Transaction[] = result?.items ?? [];
  const total = result?.total ?? 0;

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.wrapper} edges={['bottom']}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Cargando movimientos...</Text>
        </View>
      </SafeAreaView>
    );
  }
  if (error) {
    return (
      <SafeAreaView style={styles.wrapper} edges={['bottom']}>
        <ErrorState message={error.message} onRetry={() => refetch()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.wrapper} edges={['bottom']}>
      <View style={styles.container}>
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

        <Text style={styles.total}>
          {total} movimiento{total !== 1 ? 's' : ''}
        </Text>
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={items.length === 0 ? styles.emptyList : styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={[styles.cardStripe, item.type === 'credit' ? styles.stripeCredit : styles.stripeDebit]} />
              <View style={styles.cardBody}>
                <Text style={item.type === 'credit' ? styles.amountCredit : styles.amountDebit}>
                  {formatAmountWithSign(item.amount, item.type)}
                </Text>
                <Text style={styles.desc} numberOfLines={1}>
                  {item.description ?? '—'}
                </Text>
                <Text style={styles.date}>
                  {new Date(item.createdAt).toLocaleDateString('es', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </Text>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              title="No hay movimientos"
              subtitle="No hay transacciones con los filtros seleccionados."
              icon="receipt-outline"
            />
          }
        />
        <View style={styles.pagination}>
          <TouchableOpacity
            onPress={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            style={[styles.pageBtn, page <= 1 && styles.pageBtnDisabled]}
          >
            <Text style={[styles.pageText, page <= 1 && styles.pageTextDisabled]}>Anterior</Text>
          </TouchableOpacity>
          <Text style={styles.pageInfo}>Pág. {page}</Text>
          <TouchableOpacity
            onPress={() => setPage((p) => p + 1)}
            disabled={page * limit >= total}
            style={[styles.pageBtn, page * limit >= total && styles.pageBtnDisabled]}
          >
            <Text style={[styles.pageText, page * limit >= total && styles.pageTextDisabled]}>Siguiente</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: colors.background },
    container: { flex: 1, padding: spacing.lg },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xxl },
    loadingText: { marginTop: spacing.md, ...typography.bodySmall, color: colors.textSecondary },
    total: { ...typography.bodySmall, color: colors.textMuted, marginBottom: spacing.md },
    list: { paddingBottom: spacing.xl },
    emptyList: { flexGrow: 1, paddingBottom: spacing.xl },
    card: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      marginBottom: spacing.sm,
      overflow: 'hidden',
      ...getCardShadow(colors.primary),
    },
    cardStripe: { width: 4, alignSelf: 'stretch' },
    stripeCredit: { backgroundColor: colors.success },
    stripeDebit: { backgroundColor: colors.danger },
    cardBody: { flex: 1, padding: spacing.lg },
    amountCredit: { ...typography.amountSmall, color: colors.success },
    amountDebit: { ...typography.amountSmall, color: colors.danger },
    desc: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },
    date: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
    pagination: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: spacing.lg,
      gap: spacing.lg,
    },
    pageBtn: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg },
    pageBtnDisabled: { opacity: 0.5 },
    pageText: { ...typography.label, color: colors.primary },
    pageTextDisabled: { color: colors.textMuted },
    pageInfo: { ...typography.bodySmall, color: colors.textSecondary },
  });
}
