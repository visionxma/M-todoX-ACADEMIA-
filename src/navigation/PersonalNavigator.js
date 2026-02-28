// Navegação do Personal Trainer — Tab + Stack
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../constants/colors';
import { Typography, Spacing, Radius } from '../constants/theme';

// Screens
import DashboardScreen from '../screens/personal/DashboardScreen';
import StudentsScreen from '../screens/personal/StudentsScreen';
import CreateWorkoutScreen from '../screens/personal/CreateWorkoutScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// ────────────────────────────────────────────────
// Tab Bar customizada
// ────────────────────────────────────────────────
function CustomTabBar({ state, descriptors, navigation }) {
    const tabs = [
        { name: 'Dashboard', icon: 'home', activeIcon: 'home', label: 'Início' },
        { name: 'Students', icon: 'people-outline', activeIcon: 'people', label: 'Alunos' },
        { name: 'Workouts', icon: 'barbell-outline', activeIcon: 'barbell', label: 'Treinos' },
        { name: 'Reports', icon: 'bar-chart-outline', activeIcon: 'bar-chart', label: 'Relatórios' },
        { name: 'Profile', icon: 'person-outline', activeIcon: 'person', label: 'Perfil' },
    ];

    return (
        <View style={tabStyles.container}>
            <LinearGradient
                colors={['#0D0D0D', '#0A0A0A']}
                style={tabStyles.gradient}
            >
                <View style={tabStyles.tabRow}>
                    {state.routes.map((route, index) => {
                        const tab = tabs.find(t => t.name === route.name) || tabs[0];
                        const isFocused = state.index === index;

                        return (
                            <TouchableOpacity
                                key={route.key}
                                onPress={() => navigation.navigate(route.name)}
                                activeOpacity={0.75}
                                style={tabStyles.tab}
                            >
                                {isFocused && (
                                    <LinearGradient
                                        colors={[Colors.primaryMuted, 'transparent']}
                                        style={tabStyles.activeBackground}
                                    />
                                )}
                                <Ionicons
                                    name={isFocused ? tab.activeIcon : tab.icon}
                                    size={22}
                                    color={isFocused ? Colors.primary : Colors.textMuted}
                                />
                                <Text style={[tabStyles.label, isFocused && tabStyles.labelActive]}>
                                    {tab.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </LinearGradient>
        </View>
    );
}

// ────────────────────────────────────────────────
// Placeholder para screens ainda não criadas
// ────────────────────────────────────────────────
const PlaceholderScreen = ({ route }) => (
    <View style={{ flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: Colors.textMuted, fontSize: 40, marginBottom: 12 }}>🚧</Text>
        <Text style={{ color: Colors.textPrimary, fontSize: 18, fontWeight: '700' }}>{route.name}</Text>
        <Text style={{ color: Colors.textMuted, fontSize: 14, marginTop: 6 }}>Em desenvolvimento</Text>
    </View>
);

// ────────────────────────────────────────────────
// Stack do Personal (wraps das tabs com stacks de detalhe)
// ────────────────────────────────────────────────
function PersonalTabs() {
    return (
        <Tab.Navigator
            tabBar={props => <CustomTabBar {...props} />}
            screenOptions={{ headerShown: false }}
        >
            <Tab.Screen name="Dashboard" component={DashboardScreen} />
            <Tab.Screen name="Students" component={StudentsScreen} />
            <Tab.Screen name="Workouts" component={PlaceholderScreen} />
            <Tab.Screen name="Reports" component={PlaceholderScreen} />
            <Tab.Screen name="Profile" component={PlaceholderScreen} />
        </Tab.Navigator>
    );
}

export function PersonalNavigator() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="PersonalTabs" component={PersonalTabs} />
            <Stack.Screen name="AddAluno" component={PlaceholderScreen} />
            <Stack.Screen name="AlunoDetail" component={PlaceholderScreen} />
            <Stack.Screen name="CreateWorkout" component={CreateWorkoutScreen} />
            <Stack.Screen name="Notifications" component={PlaceholderScreen} />
        </Stack.Navigator>
    );
}

const tabStyles = StyleSheet.create({
    container: {
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    gradient: {
        paddingBottom: 20, // Espaço para home indicator do iPhone
    },
    tabRow: {
        flexDirection: 'row',
        paddingTop: Spacing.sm,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.sm,
        position: 'relative',
    },
    activeBackground: {
        position: 'absolute',
        top: 0,
        left: '15%',
        right: '15%',
        bottom: 0,
        borderRadius: Radius.lg,
    },
    label: {
        fontSize: 10,
        color: Colors.textMuted,
        marginTop: 3,
        fontWeight: Typography.medium,
    },
    labelActive: {
        color: Colors.primary,
        fontWeight: Typography.bold,
    },
});
