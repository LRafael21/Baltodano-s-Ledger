import React, { useState, useMemo } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation } from '@apollo/client/react';
import { REGISTER } from '../graphql/operations';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { User } from '../types';
import type { RegisterScreenProps } from '../types/navigation';
import { spacing, typography, ColorPalette } from '../theme';
import { toast } from '../utils/toast';
import { validateUsername, validateEmail, validateName, validatePassword } from '../utils/validation';

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: colors.background },
    keyboard: { flex: 1 },
    scroll: { flexGrow: 1, padding: spacing.xxl, paddingBottom: 48 },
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
    btn: { backgroundColor: colors.primary, padding: spacing.lg, borderRadius: 12, marginTop: spacing.sm },
    btnText: { ...typography.button, color: colors.textOnPrimary, textAlign: 'center' },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl },
    footerText: { ...typography.body, color: colors.textMuted },
    footerLink: { ...typography.body, color: colors.primary, fontWeight: '600' },
  });
}

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { login } = useAuth();
  const [doRegister, { loading }] = useMutation<
    { register: { user: User; accessToken: string } },
    { input: { username: string; email: string; name: string; password: string } }
  >(REGISTER, {
    onCompleted: (data) => {
      login(data.register.user, data.register.accessToken);
    },
    onError: (e) => {
      const msg = e.message || '';
      if (msg.includes('usuario') || msg.includes('correo') || msg.includes('registrado')) {
        toast.error('Usuario o correo en uso');
      } else {
        toast.error('Error', e.message || 'No se pudo crear la cuenta');
      }
    },
  });

  const handleRegister = () => {
    const u = validateUsername(username);
    if (!u.valid) {
      toast.error('Usuario inválido', u.message);
      return;
    }
    const e = validateEmail(email);
    if (!e.valid) {
      toast.error('Correo inválido', e.message);
      return;
    }
    const n = validateName(name);
    if (!n.valid) {
      toast.error('Nombre inválido', n.message);
      return;
    }
    const p = validatePassword(password);
    if (!p.valid) {
      toast.error('Contraseña inválida', p.message);
      return;
    }
    doRegister({
      variables: {
        input: { username: username.trim(), email: email.trim().toLowerCase(), name: name.trim(), password },
      },
    });
  };

  return (
    <SafeAreaView style={styles.wrapper} edges={['bottom']}>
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
              onChangeText={(t) => setUsername(t.replace(/[^a-zA-Z0-9_]/g, ''))}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TextInput
              style={styles.input}
              placeholder="Nombre completo"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={styles.input}
              placeholder="Correo electrónico"
              placeholderTextColor={colors.textMuted}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoCorrect={false}
            />
            <TextInput
              style={styles.input}
              placeholder="Contraseña (mín. 8, mayúscula, minúscula y número)"
              placeholderTextColor={colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            {loading ? (
              <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
            ) : (
              <TouchableOpacity style={styles.btn} onPress={handleRegister} activeOpacity={0.85}>
                <Text style={styles.btnText}>Crear cuenta</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity onPress={() => navigation.replace('Login')} style={styles.footer}>
            <Text style={styles.footerText}>Ya tengo cuenta. </Text>
            <Text style={styles.footerLink}>Iniciar sesión</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
