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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation } from '@apollo/client/react';
import { LOGIN } from '../graphql/operations';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { User } from '../types';
import type { LoginScreenProps } from '../types/navigation';
import { spacing, typography, ColorPalette } from '../theme';
import { toast } from '../utils/toast';
import { validateUsername } from '../utils/validation';

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: colors.background },
    header: { paddingTop: 48, paddingHorizontal: spacing.lg, alignItems: 'center' },
    logoWrap: { marginBottom: spacing.md },
    logo: {
      width: 56,
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    logoText: { fontSize: 28, fontWeight: '700', color: colors.textOnPrimary },
    brand: { fontSize: 24, fontWeight: '700', color: colors.text },
    tagline: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
    keyboard: { flex: 1 },
    scroll: { flexGrow: 1, padding: spacing.xxl, paddingTop: 40 },
    form: { marginBottom: spacing.xl },
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      borderRadius: 12,
      fontSize: 16,
      color: colors.text,
      marginBottom: spacing.md,
    },
    loader: { marginTop: spacing.lg },
    btn: {
      backgroundColor: colors.primary,
      padding: spacing.lg,
      borderRadius: 12,
      marginTop: spacing.sm,
    },
    btnText: { ...typography.button, color: colors.textOnPrimary, textAlign: 'center' },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl },
    footerText: { ...typography.body, color: colors.textMuted },
    footerLink: { ...typography.body, color: colors.primary, fontWeight: '600' },
  });
}

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { login } = useAuth();
  const [doLogin, { loading }] = useMutation<
    { login: { user: User; accessToken: string } },
    { input: { username: string; password: string } }
  >(LOGIN, {
    onCompleted: (data) => {
      login(data.login.user, data.login.accessToken);
    },
    onError: (e) => toast.error('Error', e.message),
  });

  const handleLogin = () => {
    const u = validateUsername(username);
    if (!u.valid) {
      toast.error('Usuario inválido', u.message);
      return;
    }
    if (!password) {
      toast.error('Contraseña requerida');
      return;
    }
    if (password.length > 128) {
      toast.error('Contraseña inválida');
      return;
    }
    doLogin({ variables: { input: { username: username.trim(), password } } });
  };

  return (
    <View style={styles.wrapper}>
      <SafeAreaView style={styles.header} edges={['top']}>
        <View style={styles.logoWrap}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>Q</Text>
          </View>
        </View>
        <Text style={styles.brand}>Baltodano's Ledger</Text>
        <Text style={styles.tagline}>Banco digital</Text>
      </SafeAreaView>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.keyboard}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Usuario"
              placeholderTextColor={colors.textMuted}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TextInput
              style={styles.input}
              placeholder="Contraseña"
              placeholderTextColor={colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            {loading ? (
              <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
            ) : (
              <TouchableOpacity style={styles.btn} onPress={handleLogin} activeOpacity={0.85}>
                <Text style={styles.btnText}>Entrar</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity onPress={() => navigation.replace('Register')} style={styles.footer}>
            <Text style={styles.footerText}>¿Primera vez? </Text>
            <Text style={styles.footerLink}>Crear cuenta</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
