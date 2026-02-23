import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation } from '@apollo/client/react';
import { MY_ACCOUNTS, CREATE_ACCOUNT } from '../graphql/operations';
import { useAuth } from '../context/AuthContext';
import { Account } from '../types';
import { colors, spacing, radius, typography, cardShadow } from '../theme';
import { formatAmount } from '../utils/formatCurrency';
import { toast } from '../utils/toast';
import { ErrorState, EmptyState } from '../components';
import type { AccountsScreenProps } from '../types/navigation';

export default function AccountsScreen({ navigation }: AccountsScreenProps) {
  const { user, logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const { data, loading, error, refetch } = useQuery<{ myAccounts: Account[] }>(MY_ACCOUNTS, {
    fetchPolicy: 'network-only',
  });
  const [createAccount, { loading: creating }] = useMutation(CREATE_ACCOUNT, {
    onCompleted: () => refetch(),
    onError: (e) => toast.error('Error', e.message),
  });

  const accounts: Account[] = data?.myAccounts ?? [];
  const MAX_ACCOUNTS = 3;
  const atAccountLimit = accounts.length >= MAX_ACCOUNTS;

  const handleCreateAccount = () => {
    if (atAccountLimit) {
      Alert.alert(
        'Límite alcanzado',
        'Has alcanzado el límite de 3 cuentas. Para crear más, comunícate con nuestras oficinas.',
      );
      return;
    }
    Alert.alert(
      'Crear cuenta',
      'Se creará una nueva cuenta de ahorros. ¿Deseas continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Crear', onPress: () => createAccount() },
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.wrapper} edges={['bottom']}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Cargando cuentas...</Text>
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
        <View style={styles.userBar}>
          <View>
            <Text style={styles.userLabel}>Conectado como</Text>
            <Text style={styles.userEmail} numberOfLines={1}>
              @{user?.username}
            </Text>
          </View>
          <TouchableOpacity onPress={() => logout()} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Text style={styles.logout}>Salir</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={[styles.addButton, (creating || atAccountLimit) && styles.addButtonDisabled]}
          onPress={handleCreateAccount}
          disabled={creating}
          activeOpacity={0.85}
        >
          <Text style={styles.addButtonText}>
            {creating ? 'Creando cuenta...' : atAccountLimit ? 'Límite de cuentas alcanzado' : '+ Nueva cuenta'}
          </Text>
        </TouchableOpacity>
        <FlatList
          data={accounts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={accounts.length === 0 ? styles.emptyList : styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('AccountDetail', { accountId: item.id })}
              activeOpacity={0.8}
            >
              <View style={styles.cardStripe} />
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Cuenta</Text>
                <Text style={styles.accountNumber}>{item.accountNumber}</Text>
                <Text style={styles.balanceLabel}>Saldo disponible</Text>
                <Text style={styles.balance}>{formatAmount(item.balance)}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <EmptyState
              title="Sin cuentas"
              subtitle="Toca «Nueva cuenta» para crear tu primera cuenta."
              icon="wallet-outline"
            />
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: spacing.lg },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xxl },
  loadingText: { marginTop: spacing.md, ...typography.bodySmall, color: colors.textSecondary },
  userBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingVertical: spacing.sm,
  },
  userLabel: { ...typography.caption, color: colors.textMuted },
  userEmail: { ...typography.bodySmall, color: colors.textSecondary, maxWidth: 200 },
  logout: { ...typography.label, color: colors.accent },
  addButton: {
    backgroundColor: colors.orange,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.xl,
    ...cardShadow,
  },
  addButtonDisabled: { opacity: 0.7 },
  addButtonText: { ...typography.button, color: colors.textOnPrimary, textAlign: 'center' },
  list: { paddingBottom: spacing.section },
  emptyList: { flexGrow: 1, paddingBottom: spacing.section },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...cardShadow,
  },
  cardStripe: { width: 4, backgroundColor: colors.accent, alignSelf: 'stretch' },
  cardContent: { flex: 1, padding: spacing.lg },
  cardLabel: { ...typography.caption, color: colors.textMuted, marginBottom: 2 },
  accountNumber: { ...typography.h3, color: colors.text, marginBottom: spacing.sm },
  balanceLabel: { ...typography.caption, color: colors.textSecondary },
  balance: { ...typography.amountSmall, color: colors.text },
  chevron: { fontSize: 24, color: colors.textMuted, paddingRight: spacing.lg },
});
