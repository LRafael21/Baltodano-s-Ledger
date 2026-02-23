import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AuthStackParamList, LegacyStackParamList } from '../types/navigation';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import AccountsScreen from '../screens/AccountsScreen';
import AccountDetailScreen from '../screens/AccountDetailScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import CreditDebitScreen from '../screens/CreditDebitScreen';

const AuthStackNav = createNativeStackNavigator<AuthStackParamList>();
const MainStackNav = createNativeStackNavigator<LegacyStackParamList>();

export function AuthStack() {
  return (
    <AuthStackNav.Navigator screenOptions={{ headerShown: true }}>
      <AuthStackNav.Screen name="Login" component={LoginScreen} options={{ title: 'Entrar' }} />
      <AuthStackNav.Screen name="Register" component={RegisterScreen} options={{ title: 'Registro' }} />
    </AuthStackNav.Navigator>
  );
}

export function MainStack() {
  return (
    <MainStackNav.Navigator screenOptions={{ headerShown: true }}>
      <MainStackNav.Screen name="Accounts" component={AccountsScreen} options={{ title: 'Cuentas' }} />
      <MainStackNav.Screen name="AccountDetail" component={AccountDetailScreen} options={{ title: 'Detalle' }} />
      <MainStackNav.Screen name="Transactions" component={TransactionsScreen} options={{ title: 'Movimientos' }} />
      <MainStackNav.Screen name="CreditDebit" component={CreditDebitScreen} options={{ title: 'Movimiento' }} />
    </MainStackNav.Navigator>
  );
}
