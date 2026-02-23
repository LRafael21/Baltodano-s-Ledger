import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Platform,
  Animated,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation } from '@apollo/client/react';
import { MY_ACCOUNTS, CREATE_ACCOUNT } from '../graphql/operations';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Account } from '../types';
import type { HomeScreenProps } from '../types/navigation';
import { spacing, radius, typography, ColorPalette } from '../theme';
import { formatAmountParts } from '../utils/formatCurrency';
import { toast } from '../utils/toast';
import { AccountCard, EmptyState, ErrorState } from '../components';

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const expandAnim = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const fabVisible = useRef(new Animated.Value(1)).current;
  const { data, loading, error, refetch } = useQuery<{ myAccounts: Account[] }>(MY_ACCOUNTS, {
    fetchPolicy: 'network-only',
  });
  const [createAccount, { loading: creating }] = useMutation(CREATE_ACCOUNT, {
    onCompleted: () => refetch(),
    onError: (e) => toast.error('Error', e.message),
  });

  const accounts: Account[] = data?.myAccounts ?? [];
  const totalBalance = accounts.reduce((sum, a) => sum + parseFloat(a.balance || '0'), 0);
  const balanceParts = formatAmountParts(totalBalance);

  const styles = useMemo(() => createStyles(colors), [colors]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 19) return 'Buenas tardes';
    return 'Buenas noches';
  };

  const toggleFab = () => setFabOpen((o) => !o);

  useEffect(() => {
    Animated.spring(expandAnim, {
      toValue: fabOpen ? 1 : 0,
      useNativeDriver: true,
      tension: 80,
      friction: 10,
    }).start();
  }, [fabOpen, expandAnim]);

  const MAX_ACCOUNTS = 3;
  const LIMIT_MESSAGE = 'Has alcanzado el límite de 3 cuentas. Para crear más, comunícate con nuestras oficinas.';

  const handleCreateAccount = () => {
    if (accounts.length >= MAX_ACCOUNTS) {
      Alert.alert('Límite alcanzado', LIMIT_MESSAGE);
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

  const handleFabAction = (fn: () => void) => {
    setFabOpen(false);
    setTimeout(fn, 100);
  };

  const handleScroll = (e: { nativeEvent: { contentOffset: { y: number } } }) => {
    const y = e.nativeEvent.contentOffset.y;
    const diff = y - lastScrollY.current;
    lastScrollY.current = y;
    if (Math.abs(diff) < 8) return;
    const shouldHide = diff > 0 && y > 80;
    if (shouldHide && fabOpen) setFabOpen(false);
    Animated.spring(fabVisible, {
      toValue: shouldHide ? 0 : 1,
      useNativeDriver: true,
      tension: 100,
      friction: 12,
    }).start();
  };

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.wrapper} edges={['top']}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Cargando...</Text>
        </View>
      </SafeAreaView>
    );
  }
  if (error) {
    return (
      <SafeAreaView style={styles.wrapper} edges={['top']}>
        <ErrorState message={error.message} onRetry={() => refetch()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.wrapper} edges={['top']}>
      <Animated.ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        bounces={true}
        overScrollMode="always"
        decelerationRate="normal"
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>{user?.name || user?.username || 'Usuario'}</Text>
          </View>
        </View>

        <View style={styles.balanceSection}>
          <TouchableOpacity
            onPress={() => setHideBalance((v) => !v)}
            hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
            style={styles.visibilityBtn}
          >
            <Ionicons name={hideBalance ? 'eye-off-outline' : 'eye-outline'} size={24} color={colors.textMuted} />
          </TouchableOpacity>
          <Text style={styles.balanceLabel}>Balance total</Text>
          <View style={styles.balanceAmountWrap}>
            <Text style={[styles.balanceAmount, { color: colors.text }]}>
              {hideBalance ? 'RD$ ••••••' : balanceParts.main}
            </Text>
            {!hideBalance && (
              <Text style={[styles.balanceCents, { color: colors.textSecondary }]}>{balanceParts.cents}</Text>
            )}
          </View>
          <Text style={[styles.balanceMeta, { color: colors.textMuted }]}>
            {accounts.length} {accounts.length === 1 ? 'cuenta' : 'cuentas'}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mis cuentas</Text>
          {accounts.length === 0 ? (
            <View style={styles.emptyCard}>
              <EmptyState
                title="Sin cuentas"
                subtitle="Crea tu primera cuenta para empezar"
                icon="wallet-outline"
                actionLabel={creating ? 'Creando...' : '+ Crear cuenta'}
                onAction={handleCreateAccount}
                actionDisabled={creating}
              />
            </View>
          ) : (
            accounts.map((acc) => (
              <AccountCard
                key={acc.id}
                account={acc}
                hideBalance={hideBalance}
                onPress={() => navigation.navigate('AccountDetail', { accountId: acc.id })}
              />
            ))
          )}
        </View>
      </Animated.ScrollView>


      {fabOpen && <Pressable style={styles.fabOverlay} onPress={() => setFabOpen(false)} />}


      <Animated.View
        style={[
          styles.fabContainer,
          {
            opacity: fabVisible,
            transform: [
              {
                translateY: fabVisible.interpolate({
                  inputRange: [0, 1],
                  outputRange: [100, 0],
                }),
              },
            ],
          },
        ]}
        pointerEvents="box-none"
      >
        <Animated.View
          style={[
            styles.fabMenu,
            {
              opacity: expandAnim,
              transform: [
                {
                  translateY: expandAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [16, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.fabAction}
            onPress={() =>
              handleFabAction(() => accounts.length > 0 && navigation.navigate('CreditDebit', { type: 'debit' }))
            }
            disabled={accounts.length === 0}
            activeOpacity={0.8}
          >
            <View style={[styles.fabActionIcon, { backgroundColor: colors.danger + '25' }]}>
              <Ionicons name="remove" size={24} color={colors.danger} />
            </View>
            <Text style={[styles.fabActionLabel, { color: colors.text, fontWeight: '600' }]}>Egresar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.fabAction, styles.fabActionCenter]}
            onPress={() =>
              handleFabAction(() => accounts.length > 0 && navigation.navigate('CreditDebit', { type: 'credit' }))
            }
            disabled={accounts.length === 0}
            activeOpacity={0.8}
          >
            <View style={[styles.fabActionIcon, { backgroundColor: colors.success + '25' }]}>
              <Ionicons name="add" size={24} color={colors.success} />
            </View>
            <Text style={[styles.fabActionLabel, { color: colors.text, fontWeight: '600' }]}>Ingresar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.fabAction, accounts.length < 2 && { opacity: 0.5 }]}
            onPress={() =>
              handleFabAction(() => {
                if (accounts.length >= 2) navigation.navigate('Transfer', {});
                else toast.error('Transferir', 'Necesitas al menos 2 cuentas para hacer transferencias');
              })
            }
            activeOpacity={0.8}
          >
            <View style={[styles.fabActionIcon, { backgroundColor: colors.blue + '25' }]}>
              <Ionicons name="swap-horizontal" size={24} color={colors.blue} />
            </View>
            <Text style={[styles.fabActionLabel, { color: colors.text, fontWeight: '600' }]}>Transferir</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.fabAction}
            onPress={() => handleFabAction(handleCreateAccount)}
            disabled={creating}
            activeOpacity={0.8}
          >
            <View style={[styles.fabActionIcon, { backgroundColor: colors.primary + '25' }]}>
              <Ionicons name="wallet-outline" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.fabActionLabel, { color: colors.text, fontWeight: '600' }]}>Nueva cuenta</Text>
          </TouchableOpacity>
        </Animated.View>

        <TouchableOpacity
          style={[styles.fabMain, { backgroundColor: colors.primary }]}
          onPress={toggleFab}
          activeOpacity={0.9}
        >
          <Animated.View
            style={{
              transform: [
                {
                  rotate: expandAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '45deg'],
                  }),
                },
              ],
            }}
          >
            <Ionicons name="add" size={28} color={colors.textOnPrimary} />
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: colors.background },
    scroll: { flex: 1 },
    content: { paddingBottom: 160, flexGrow: 1 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xxl },
    loadingText: { marginTop: spacing.md, ...typography.body, color: colors.textMuted },
    errorText: { ...typography.h3, color: colors.danger },
    retryBtn: {
      marginTop: spacing.xl,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xxl,
      backgroundColor: colors.primary,
      borderRadius: radius.lg,
    },
    retryText: { ...typography.button, color: colors.textOnPrimary },
    header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.md },
    greeting: { ...typography.caption, color: colors.textMuted },
    userName: { ...typography.h1, color: colors.text, marginTop: 2 },
    balanceSection: {
      paddingVertical: spacing.xxl,
      paddingHorizontal: spacing.lg,
      marginBottom: spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative' as const,
    },
    visibilityBtn: {
      position: 'absolute' as const,
      top: spacing.md,
      right: spacing.lg,
      zIndex: 1,
    },
    balanceLabel: {
      ...typography.caption,
      color: colors.textMuted,
      textTransform: 'uppercase' as const,
      letterSpacing: 2,
      marginBottom: spacing.sm,
    },
    balanceAmountWrap: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'center',
    },
    balanceAmount: {
      fontSize: 56,
      fontWeight: '800' as const,
      letterSpacing: -2,
      ...(Platform.OS === 'ios' && {
        fontVariant: ['tabular-nums' as const],
      }),
      textShadowColor: colors.primary + '40',
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: 24,
    },
    balanceCents: {
      fontSize: 28,
      fontWeight: '600' as const,
      marginLeft: 2,
      opacity: 0.9,
    },
    balanceMeta: {
      ...typography.bodySmall,
      marginTop: spacing.sm,
    },
    fabOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'transparent',
    },
    fabContainer: {
      position: 'absolute' as const,
      bottom: 12,
      left: spacing.lg,
      right: spacing.lg,
      alignItems: 'center',
      justifyContent: 'flex-end',
    },
    fabMenu: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'center',
      marginBottom: spacing.sm,
      gap: spacing.sm,
      paddingHorizontal: spacing.sm,
    },
    fabAction: {
      flexDirection: 'column',
      alignItems: 'center',
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.sm,
      minWidth: 0,
      flex: 1,
      maxWidth: 100,
    },
    fabActionIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 6,
    },
    fabActionLabel: { ...typography.caption, fontSize: 12, textAlign: 'center' as const },
    fabActionCenter: { marginBottom: 32 },
    fabMain: {
      width: 60,
      height: 60,
      borderRadius: 30,
      justifyContent: 'center',
      alignItems: 'center',
      ...(Platform.OS === 'ios'
        ? { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 12 }
        : { elevation: 8 }),
    },
    section: { paddingHorizontal: spacing.lg },
    sectionTitle: { ...typography.h2, color: colors.text, marginBottom: spacing.sm },
    emptyCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: spacing.xxl,
      alignItems: 'center',
      borderWidth: 2,
      borderColor: colors.border,
      borderStyle: 'dashed',
    },
  });
}
