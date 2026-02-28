// App.js — Método X
// Plataforma SaaS para Personal Trainers
import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';

// Tema de navegação — totalmente escuro
const navigationTheme = {
  dark: true,
  colors: {
    primary: '#00FF88',
    background: '#0A0A0A',
    card: '#111111',
    text: '#FFFFFF',
    border: '#222222',
    notification: '#00FF88',
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer theme={navigationTheme}>
          <StatusBar style="light" backgroundColor="#0A0A0A" />
          <RootNavigator />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
