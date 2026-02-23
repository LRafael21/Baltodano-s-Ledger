import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ApolloProvider } from '@apollo/client/react';
import { View, Text, ActivityIndicator, StyleSheet, StatusBar, Platform } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { apolloClient } from './src/api/apollo';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { typography } from './src/theme';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import PaymentsScreen from './src/screens/PaymentsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import AccountDetailScreen from './src/screens/AccountDetailScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';
import CreditDebitScreen from './src/screens/CreditDebitScreen';
import TransferScreen from './src/screens/TransferScreen';
import { ToastRoot } from './src/components';
import type {
  AuthStackParamList,
  MainStackParamList,
  MainTabParamList,
} from './src/types/navigation';

const AuthStackNav = createNativeStackNavigator<AuthStackParamList>();
const MainStackNav = createNativeStackNavigator<MainStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const tabBarHeight = 56 + insets.bottom;
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            height: tabBarHeight,
            paddingTop: 8,
            paddingBottom: insets.bottom,
          },
        ],
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: [typography.caption, { fontSize: 11 }],
        tabBarItemStyle: { paddingVertical: 6 },
        tabBarShowLabel: true,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Inicio',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Payments"
        component={PaymentsScreen}
        options={{
          tabBarLabel: 'Actividad',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? 'receipt' : 'receipt-outline'} size={size ?? 24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Perfil',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={size ?? 24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

function AuthStack() {
  const { colors } = useTheme();
  return (
    <AuthStackNav.Navigator
      screenOptions={{
        animation: 'none',
        freezeOnBlur: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { ...typography.h2, color: colors.text },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
        headerBackTitle: 'Atrás',
      }}
    >
      <AuthStackNav.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <AuthStackNav.Screen name="Register" component={RegisterScreen} options={{ title: 'Crear cuenta' }} />
    </AuthStackNav.Navigator>
  );
}

function MainStack() {
  const { colors } = useTheme();
  return (
    <MainStackNav.Navigator
      screenOptions={{
        animation: 'none',
        freezeOnBlur: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { ...typography.h2, color: colors.text },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
        headerBackTitle: 'Atrás',
      }}
    >
      <MainStackNav.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <MainStackNav.Screen name="AccountDetail" component={AccountDetailScreen} options={{ title: 'Cuenta' }} />
      <MainStackNav.Screen name="Transactions" component={TransactionsScreen} options={{ title: 'Movimientos' }} />
      <MainStackNav.Screen name="CreditDebit" component={CreditDebitScreen} options={{ title: 'Nuevo movimiento' }} />
      <MainStackNav.Screen name="Transfer" component={TransferScreen} options={{ title: 'Transferir' }} />
    </MainStackNav.Navigator>
  );
}

function RootNavigator() {
  const { token, loading } = useAuth();
  const { colors } = useTheme();
  if (loading) {
    return (
      <View style={[styles.splash, { backgroundColor: colors.primary }]}>
        <View style={[styles.logoBadge, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <Text style={[styles.logoText, { color: colors.textOnPrimary }]}>Q</Text>
        </View>
        <Text style={[styles.brandName, { color: colors.textOnPrimary }]}>Baltodano's Ledger</Text>
        <ActivityIndicator size="large" color={colors.textOnPrimary} style={{ marginTop: 24 }} />
      </View>
    );
  }
  return token ? <MainStack /> : <AuthStack />;
}

function AppContent() {
  const { colors, isDark } = useTheme();
  const bgStyle = React.useMemo(() => ({ flex: 1, backgroundColor: colors.background }), [colors.background]);
  const navTheme = React.useMemo(
    () => ({
      ...DefaultTheme,
      dark: isDark,
      colors: {
        ...DefaultTheme.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.background,
        text: colors.text,
        border: colors.border,
        notification: colors.danger,
      },
    }),
    [colors, isDark]
  );
  return (
    <View style={bgStyle}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      <NavigationContainer theme={navTheme}>
        <RootNavigator />
      </NavigationContainer>
      <ToastRoot />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ApolloProvider client={apolloClient}>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </ApolloProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: { fontSize: 32, fontWeight: '700' },
  brandName: { marginTop: 16, fontSize: 20, fontWeight: '600', letterSpacing: 0.5 },
  tabBar: {
    borderTopWidth: 1,
  },
});
