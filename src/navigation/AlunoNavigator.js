// Navegação do Aluno — Método X
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../constants/colors';
import { Typography, Spacing, Radius } from '../constants/theme';

// Screens
import AlunoHomeScreen from '../screens/aluno/HomeScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function PlaceholderScreen({ route }) {
    return (
        <View style={{ flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: Colors.textMuted, fontSize: 40, marginBottom: 12 }}>🚧</Text>
            <Text style={{ color: Colors.textPrimary, fontSize: 18, fontWeight: '700' }}>{route.name}</Text>
            <Text style={{ color: Colors.textMuted, fontSize: 14, marginTop: 6 }}>Em desenvolvimento</Text>
        </View>
    );
}

function AlunoTabBar({ state, navigation }) {
    const tabs = [
        { name: 'Home', icon: 'home-outline', active: 'home', label: 'Início' },
        { name: 'WorkoutDetail', icon: 'barbell-outline', active: 'barbell', label: 'Treino' },
        { name: 'Progress', icon: 'trending-up-outline', active: 'trending-up', label: 'Progresso' },
        { name: 'AlunoProfile', icon: 'person-outline', active: 'person', label: 'Perfil' },
    ];

    return (
        <View style={{ borderTopWidth: 1, borderTopColor: Colors.border }}>
            <LinearGradient colors={['#0D0D0D', '#0A0A0A']} style={{ paddingBottom: 20 }}>
                <View style={{ flexDirection: 'row', paddingTop: Spacing.sm }}>
                    {state.routes.map((route, i) => {
                        const tab = tabs.find(t => t.name === route.name) || tabs[0];
                        const active = state.index === i;
                        return (
                            <TouchableOpacity
                                key={route.key}
                                onPress={() => navigation.navigate(route.name)}
                                style={styles.tab}
                                activeOpacity={0.75}
                            >
                                <Ionicons
                                    name={active ? tab.active : tab.icon}
                                    size={22}
                                    color={active ? Colors.primary : Colors.textMuted}
                                />
                                <Text style={[styles.label, active && styles.labelActive]}>{tab.label}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </LinearGradient>
        </View>
    );
}

function AlunoTabs() {
    return (
        <Tab.Navigator
            tabBar={props => <AlunoTabBar {...props} />}
            screenOptions={{ headerShown: false }}
        >
            <Tab.Screen name="Home" component={AlunoHomeScreen} />
            <Tab.Screen name="WorkoutDetail" component={PlaceholderScreen} />
            <Tab.Screen name="Progress" component={PlaceholderScreen} />
            <Tab.Screen name="AlunoProfile" component={PlaceholderScreen} />
        </Tab.Navigator>
    );
}

export function AlunoNavigator() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="AlunoTabs" component={AlunoTabs} />
            <Stack.Screen name="WeeklyFeedback" component={PlaceholderScreen} />
        </Stack.Navigator>
    );
}

const styles = StyleSheet.create({
    tab: { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm },
    label: { fontSize: 10, color: Colors.textMuted, marginTop: 3, fontWeight: Typography.medium },
    labelActive: { color: Colors.primary, fontWeight: Typography.bold },
});
