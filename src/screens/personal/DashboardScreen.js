// Dashboard do Personal Trainer — Método X
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '../../services/firebase';
import Colors from '../../constants/colors';
import { Typography, Spacing, Radius } from '../../constants/theme';
import { Card, MetricCard, SectionHeader, Badge, EmptyState } from '../../components/common';

export default function PersonalDashboard({ navigation }) {
    const { user, userData } = useAuth();
    const [metrics, setMetrics] = useState({
        totalAlunos: 0,
        alunosAtivos: 0,
        treinos: 0,
        retencao: 0,
    });
    const [alertas, setAlertas] = useState([]);
    const [recentAlunos, setRecentAlunos] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    const firstName = userData?.name?.split(' ')[0] || 'Personal';
    const planColors = { basic: Colors.textSecondary, pro: Colors.primary, elite: '#FFB800' };
    const planColor = planColors[userData?.plan] || Colors.textSecondary;

    useEffect(() => {
        if (!user?.uid) return;

        // Listener em tempo real para alunos
        const alunosQuery = query(
            collection(db, 'users'),
            where('personalId', '==', user.uid),
            where('role', '==', 'aluno'),
            orderBy('createdAt', 'desc'),
        );

        const unsubscribe = onSnapshot(alunosQuery, (snap) => {
            const alunos = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            const ativos = alunos.filter(a => a.status === 'active');

            setMetrics(prev => ({
                ...prev,
                totalAlunos: alunos.length,
                alunosAtivos: ativos.length,
                retencao: alunos.length > 0 ? Math.round((ativos.length / alunos.length) * 100) : 0,
            }));

            // Alunos sem treinar há mais de 7 dias (simulado)
            const semTreinar = ativos.filter(a => {
                if (!a.lastActivity) return true;
                const diff = (Date.now() - a.lastActivity?.toMillis?.()) / (1000 * 60 * 60 * 24);
                return diff > 7;
            });
            setAlertas(semTreinar.slice(0, 3));
            setRecentAlunos(alunos.slice(0, 5));
        }, (error) => {
            console.log('[Dashboard] Erro ao buscar alunos:', error);
        });

        return unsubscribe;
    }, [user?.uid]);

    const onRefresh = async () => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    };

    const getHourGreeting = () => {
        const h = new Date().getHours();
        if (h < 12) return 'Bom dia';
        if (h < 18) return 'Boa tarde';
        return 'Boa noite';
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
            >
                {/* Header */}
                <LinearGradient colors={['#111111', Colors.background]} style={styles.header}>
                    <View style={styles.headerTop}>
                        <View>
                            <Text style={styles.greeting}>{getHourGreeting()}, 👋</Text>
                            <Text style={styles.userName}>{firstName}</Text>
                        </View>
                        <View style={styles.headerActions}>
                            <TouchableOpacity
                                style={styles.headerBtn}
                                onPress={() => navigation.navigate('Notifications')}
                            >
                                <Ionicons name="notifications-outline" size={22} color={Colors.textSecondary} />
                                {alertas.length > 0 && <View style={styles.notificationDot} />}
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.headerBtn, styles.avatarBtn]}
                                onPress={() => navigation.navigate('Profile')}
                            >
                                <Text style={styles.avatarText}>{firstName.charAt(0).toUpperCase()}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Plan Badge */}
                    <View style={styles.planBadgeRow}>
                        <LinearGradient
                            colors={[planColor + '20', planColor + '10']}
                            style={styles.planBadge}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <Ionicons name="diamond-outline" size={14} color={planColor} />
                            <Text style={[styles.planBadgeText, { color: planColor }]}>
                                Plano {userData?.plan?.toUpperCase() || 'BASIC'}
                            </Text>
                        </LinearGradient>
                    </View>
                </LinearGradient>

                <View style={styles.content}>
                    {/* Métricas rápidas */}
                    <SectionHeader title="Visão Geral" />
                    <View style={styles.metricsGrid}>
                        <MetricCard
                            label="Total Alunos"
                            value={metrics.totalAlunos}
                            icon="👥"
                            style={{ marginRight: Spacing.sm }}
                        />
                        <MetricCard
                            label="Ativos"
                            value={metrics.alunosAtivos}
                            icon="✅"
                            color={Colors.primary}
                        />
                    </View>
                    <View style={[styles.metricsGrid, { marginTop: Spacing.sm }]}>
                        <MetricCard
                            label="Retenção"
                            value={metrics.retencao}
                            unit="%"
                            icon="📈"
                            color={Colors.info}
                            style={{ marginRight: Spacing.sm }}
                        />
                        <MetricCard
                            label="Treinos"
                            value={metrics.treinos}
                            icon="🏋️"
                            color={Colors.warning}
                        />
                    </View>

                    {/* Ações rápidas */}
                    <SectionHeader title="Ações Rápidas" style={{ marginTop: Spacing.xl }} />
                    <View style={styles.quickActions}>
                        {[
                            { icon: '➕', label: 'Novo Aluno', screen: 'AddAluno', color: Colors.primary },
                            { icon: '📋', label: 'Criar Treino', screen: 'CreateWorkout', color: Colors.info },
                            { icon: '👥', label: 'Meus Alunos', screen: 'Students', color: Colors.warning },
                            { icon: '📊', label: 'Relatórios', screen: 'Reports', color: '#FF6B6B' },
                        ].map((action) => (
                            <TouchableOpacity
                                key={action.screen}
                                style={styles.quickActionCard}
                                onPress={() => navigation.navigate(action.screen)}
                                activeOpacity={0.85}
                            >
                                <View style={[styles.quickActionIcon, { backgroundColor: action.color + '15' }]}>
                                    <Text style={{ fontSize: 22 }}>{action.icon}</Text>
                                </View>
                                <Text style={styles.quickActionLabel}>{action.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Alertas */}
                    {alertas.length > 0 && (
                        <View style={{ marginTop: Spacing.xl }}>
                            <SectionHeader title="⚠️ Alertas" />
                            {alertas.map((aluno) => (
                                <Card
                                    key={aluno.id}
                                    style={styles.alertCard}
                                    onPress={() => navigation.navigate('AlunoDetail', { alunoId: aluno.id })}
                                >
                                    <View style={styles.alertContent}>
                                        <View style={styles.alertAvatar}>
                                            <Text style={styles.alertAvatarText}>
                                                {aluno.name?.charAt(0)?.toUpperCase() || '?'}
                                            </Text>
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.alertName}>{aluno.name}</Text>
                                            <Text style={styles.alertMessage}>⚠️ Sem treinar há mais de 7 dias</Text>
                                        </View>
                                        <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                                    </View>
                                </Card>
                            ))}
                        </View>
                    )}

                    {/* Alunos Recentes */}
                    <View style={{ marginTop: Spacing.xl }}>
                        <SectionHeader
                            title="Alunos Recentes"
                            action={() => navigation.navigate('Students')}
                            actionLabel="Ver todos"
                        />
                        {recentAlunos.length === 0 ? (
                            <EmptyState
                                icon="👥"
                                title="Nenhum aluno ainda"
                                message="Adicione seu primeiro aluno e comece a escalar sua consultoria!"
                                action={() => navigation.navigate('AddAluno')}
                                actionLabel="Adicionar aluno"
                            />
                        ) : (
                            recentAlunos.map((aluno) => (
                                <Card
                                    key={aluno.id}
                                    style={styles.alunoCard}
                                    onPress={() => navigation.navigate('AlunoDetail', { alunoId: aluno.id })}
                                >
                                    <View style={styles.alunoCardContent}>
                                        <View style={styles.alunoAvatar}>
                                            <Text style={styles.alunoAvatarText}>
                                                {aluno.name?.charAt(0)?.toUpperCase() || '?'}
                                            </Text>
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.alunoName}>{aluno.name || 'Sem nome'}</Text>
                                            <Text style={styles.alunoEmail}>{aluno.email}</Text>
                                        </View>
                                        <Badge
                                            label={aluno.status === 'active' ? 'Ativo' : 'Inativo'}
                                            color={aluno.status === 'active' ? Colors.primary : Colors.error}
                                        />
                                    </View>
                                </Card>
                            ))
                        )}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: {
        paddingTop: 55,
        paddingHorizontal: Spacing['2xl'],
        paddingBottom: Spacing.xl,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: Spacing.md,
    },
    greeting: { fontSize: Typography.sm, color: Colors.textSecondary },
    userName: {
        fontSize: Typography['2xl'],
        fontWeight: Typography.black,
        color: Colors.textPrimary,
        letterSpacing: -0.5,
    },
    headerActions: { flexDirection: 'row', gap: 10 },
    headerBtn: {
        width: 42,
        height: 42,
        borderRadius: Radius.lg,
        backgroundColor: Colors.backgroundCard,
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    notificationDot: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.error,
    },
    avatarBtn: {
        backgroundColor: Colors.primaryMuted,
        borderColor: Colors.primaryBorder,
    },
    avatarText: { fontSize: Typography.md, fontWeight: Typography.bold, color: Colors.primary },
    planBadgeRow: { flexDirection: 'row' },
    planBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: Spacing.md,
        paddingVertical: 6,
        borderRadius: Radius.full,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    planBadgeText: { fontSize: Typography.xs, fontWeight: Typography.bold, letterSpacing: 1 },

    content: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['3xl'] },

    metricsGrid: { flexDirection: 'row' },

    // Quick Actions
    quickActions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    quickActionCard: {
        width: '47.5%',
        backgroundColor: Colors.backgroundCard,
        borderRadius: Radius.xl,
        padding: Spacing.base,
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: 'center',
    },
    quickActionIcon: {
        width: 52,
        height: 52,
        borderRadius: Radius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.sm,
    },
    quickActionLabel: {
        fontSize: Typography.sm,
        fontWeight: Typography.semibold,
        color: Colors.textPrimary,
        textAlign: 'center',
    },

    // Alertas
    alertCard: { marginBottom: Spacing.sm, borderColor: Colors.warning + '40' },
    alertContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    alertAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.warning + '20',
        alignItems: 'center',
        justifyContent: 'center',
    },
    alertAvatarText: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.warning },
    alertName: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.textPrimary },
    alertMessage: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 2 },

    // Alunos
    alunoCard: { marginBottom: Spacing.sm },
    alunoCardContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    alunoAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Colors.primaryBorder,
    },
    alunoAvatarText: { fontSize: Typography.md, fontWeight: Typography.bold, color: Colors.primary },
    alunoName: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.textPrimary },
    alunoEmail: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 2 },
});
