// Navegador Raiz — Método X
// Roteamento baseado em roles: admin | personal | aluno
import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import Colors from '../constants/colors';

// Navigators por role
import { PersonalNavigator } from './PersonalNavigator';
import { AlunoNavigator } from './AlunoNavigator';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

const Stack = createStackNavigator();

// ────────────────────────────────────────────────
// Stack de Autenticação
// ────────────────────────────────────────────────
function AuthStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen
                name="ForgotPassword"
                component={require('../screens/auth/ForgotPasswordScreen').default}
            />
        </Stack.Navigator>
    );
}

// ────────────────────────────────────────────────
// Admin (placeholder inicial)
// ────────────────────────────────────────────────
function AdminStack() {
    const { logoutUser } = useAuth();
    return (
        <View style={{ flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator color={Colors.primary} />
        </View>
    );
}

// ────────────────────────────────────────────────
// Roteador Principal
// ────────────────────────────────────────────────
export default function RootNavigator() {
    const { user, userData, loading } = useAuth();

    // Tela de splash / loading
    if (loading) {
        return (
            <View style={{ flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator color={Colors.primary} size="large" />
            </View>
        );
    }

    // Não autenticado → Auth Stack
    if (!user) return <AuthStack />;

    // Roteamento por role
    switch (userData?.role) {
        case 'admin':
            return <AdminStack />;
        case 'personal':
            return <PersonalNavigator />;
        case 'aluno':
            return <AlunoNavigator />;
        default:
            // Role ainda sendo carregado ou desconhecido — Auth
            return <AuthStack />;
    }
}
