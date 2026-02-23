import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { spacing, typography, ColorPalette } from '../theme';

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: colors.background },
    header: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
    title: { ...typography.h1, color: colors.text },
    card: {
      marginHorizontal: spacing.lg,
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: spacing.xxl,
      alignItems: 'center',
      marginBottom: spacing.xl,
    },
    avatar: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    avatarText: { fontSize: 28, fontWeight: '700' as const, color: colors.textOnPrimary },
    name: { ...typography.h2, color: colors.text },
    email: { ...typography.bodySmall, color: colors.textMuted, marginTop: spacing.xs },
    menu: { marginHorizontal: spacing.lg },
    menuItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.surface,
      padding: spacing.lg,
      borderRadius: 12,
      marginBottom: spacing.sm,
    },
    menuLabel: { ...typography.body, color: colors.text },
    menuArrow: { fontSize: 20, color: colors.textMuted },
    menuLabelDanger: { ...typography.body, color: colors.danger },
    footer: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: spacing.xxl },
    footerText: { ...typography.caption, color: colors.textMuted },
    footerSub: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  });
}

export default function ProfileScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const handleLogout = () => {
    Alert.alert('Cerrar sesión', '¿Seguro que quieres salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={styles.wrapper} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Perfil</Text>
      </View>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(user?.name?.[0] || user?.email?.[0] || '?').toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.name || 'Usuario'}</Text>
        <Text style={styles.email}>@{user?.username}</Text>
      </View>
      <View style={styles.menu}>
        <TouchableOpacity style={styles.menuItem} onPress={toggleTheme} activeOpacity={0.7}>
          <Text style={styles.menuLabel}>Modo oscuro</Text>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primary + '80' }}
            thumbColor={isDark ? colors.primary : colors.textMuted}
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={handleLogout} activeOpacity={0.7}>
          <Text style={styles.menuLabelDanger}>Cerrar sesión</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.footer}>
        <Text style={styles.footerText}>Baltodano's Ledger v1.0</Text>
        <Text style={styles.footerSub}>Banca digital</Text>
      </View>
    </SafeAreaView>
  );
}
