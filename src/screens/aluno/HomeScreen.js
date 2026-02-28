// Dashboard do Aluno — Método X
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { doc, onSnapshot, collection, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import Colors from '../../constants/colors';
import { Typography, Spacing, Radius } from '../../constants/theme';
import { Card, SectionHeader, EmptyState, Badge } from '../../components/common';

export default function AlunoHomeScreen({ navigation }) {
    const { user, userData } = useAuth();
    const [workout, setWorkout] = useState(null);
    const [progress, setProgress] = useState({ weight: null, frequency: 0 });
    const [loadingWorkout, setLoadingWorkout] = useState(true);

    const firstName = userData?.name?.split(' ')[0] || 'Aluno';

    useEffect(() => {
        if (!user?.uid || !userData?.currentWorkoutId) {
            setLoadingWorkout(false);
            return;
        }

        // Listener em tempo real — treino atualiza automaticamente quando personal altera
        const unsubscribe = onSnapshot(
            doc(db, 'workouts', userData.currentWorkoutId),
            (snap) => {
                if (snap.exists()) {
                    setWorkout({ id: snap.id, ...snap.data() });
                } else {
                    setWorkout(null);
                }
                setLoadingWorkout(false);
            },
            (err) => {
                console.log('[AlunoHome] Erro ao carregar treino:', err);
                setLoadingWorkout(false);
            },
        );

        return unsubscribe;
    }, [user?.uid, userData?.currentWorkoutId]);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Header */}
                <LinearGradient colors={['#111111', Colors.background]} style={styles.header}>
                    <View style={styles.headerTop}>
                        <View>
                            <Text style={styles.greeting}>Pronto para treinar? 🏋️</Text>
                            <Text style={styles.userName}>{firstName}</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.profileBtn}
                            onPress={() => navigation.navigate('AlunoProfile')}
                        >
                            <Text style={styles.profileBtnText}>{firstName.charAt(0)}</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Personal do aluno */}
                    {userData?.personalName && (
                        <View style={styles.personalBadge}>
                            <Ionicons name="person-circle-outline" size={14} color={Colors.primary} />
                            <Text style={styles.personalBadgeText}>Treinador: {userData.personalName}</Text>
                        </View>
                    )}
                </LinearGradient>

                <View style={styles.content}>
                    {/* Treino atual */}
                    <SectionHeader title="Meu Treino" action={() => navigation.navigate('WorkoutDetail')} actionLabel="Ver completo" />

                    {loadingWorkout ? (
                        <Card style={{ padding: Spacing.xl, alignItems: 'center' }}>
                            <Text style={{ color: Colors.textMuted }}>Carregando treino...</Text>
                        </Card>
                    ) : workout ? (
                        <Card style={styles.workoutCard} onPress={() => navigation.navigate('WorkoutDetail', { workout })}>
                            <View style={styles.workoutCardHeader}>
                                <View>
                                    <Text style={styles.workoutName}>{workout.name}</Text>
                                    {workout.days?.length > 0 && (
                                        <Text style={styles.workoutDays}>📅 {workout.days.join(', ')}</Text>
                                    )}
                                </View>
                                <LinearGradient colors={Colors.gradientPrimary} style={styles.startBtn}>
                                    <Ionicons name="play" size={18} color={Colors.textInverse} />
                                </LinearGradient>
                            </View>

                            {workout.observations && (
                                <View style={styles.observationBox}>
                                    <Ionicons name="information-circle-outline" size={14} color={Colors.textMuted} />
                                    <Text style={styles.observationText}>{workout.observations}</Text>
                                </View>
                            )}

                            {/* Lista de exercícios (prévia) */}
                            <View style={{ marginTop: Spacing.base }}>
                                {(workout.exercises || []).slice(0, 4).map((ex, i) => (
                                    <View key={i} style={styles.exercisePreview}>
                                        <View style={styles.exercisePreviewNum}>
                                            <Text style={styles.exercisePreviewNumText}>{i + 1}</Text>
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.exercisePreviewName}>{ex.name}</Text>
                                            <Text style={styles.exercisePreviewMeta}>
                                                {ex.sets} séries × {ex.reps} reps · {ex.rest}s
                                                {ex.weight ? ` · ${ex.weight}` : ''}
                                            </Text>
                                        </View>
                                        <Ionicons name="checkmark-circle-outline" size={20} color={Colors.border} />
                                    </View>
                                ))}
                                {(workout.exercises || []).length > 4 && (
                                    <Text style={styles.moreExercises}>
                                        +{workout.exercises.length - 4} exercícios
                                    </Text>
                                )}
                            </View>
                        </Card>
                    ) : (
                        <EmptyState
                            icon="📋"
                            title="Nenhum treino atribuído"
                            message="Seu personal ainda não enviou um treino. Entre em contato!"
                        />
                    )}

                    {/* Progresso */}
                    <View style={{ marginTop: Spacing.xl }}>
                        <SectionHeader title="Meu Progresso" action={() => navigation.navigate('Progress')} />
                        <View style={styles.progressGrid}>
                            <Card style={[styles.progressCard, { marginRight: Spacing.sm }]}>
                                <Text style={styles.progressIcon}>⚖️</Text>
                                <Text style={styles.progressValue}>{userData?.weight || '—'}</Text>
                                <Text style={styles.progressLabel}>Peso Atual (kg)</Text>
                            </Card>
                            <Card style={styles.progressCard}>
                                <Text style={styles.progressIcon}>🔥</Text>
                                <Text style={styles.progressValue}>{progress.frequency}</Text>
                                <Text style={styles.progressLabel}>Treinos no Mês</Text>
                            </Card>
                        </View>
                    </View>

                    {/* Feedback semanal */}
                    <View style={{ marginTop: Spacing.xl }}>
                        <SectionHeader title="Feedback Semanal" />
                        <Card
                            style={styles.feedbackCard}
                            onPress={() => navigation.navigate('WeeklyFeedback')}
                        >
                            <LinearGradient
                                colors={[Colors.primaryMuted, Colors.background]}
                                style={styles.feedbackGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <View style={styles.feedbackContent}>
                                    <Text style={{ fontSize: 32 }}>📝</Text>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.feedbackTitle}>Como foi sua semana?</Text>
                                        <Text style={styles.feedbackSubtitle}>Envie seu relatório semanal ao seu personal</Text>
                                    </View>
                                    <Ionicons name="arrow-forward-circle" size={28} color={Colors.primary} />
                                </View>
                            </LinearGradient>
                        </Card>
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
    userName: { fontSize: Typography['2xl'], fontWeight: Typography.black, color: Colors.textPrimary },
    profileBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.primaryMuted,
        borderWidth: 1,
        borderColor: Colors.primaryBorder,
        alignItems: 'center',
        justifyContent: 'center',
    },
    profileBtnText: { fontSize: Typography.md, fontWeight: Typography.bold, color: Colors.primary },
    personalBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: Colors.backgroundCard,
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.md,
        paddingVertical: 6,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    personalBadgeText: { fontSize: Typography.xs, color: Colors.textSecondary },

    content: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['4xl'] },

    // Workout Card
    workoutCard: { padding: Spacing.lg },
    workoutCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    workoutName: { fontSize: Typography.lg, fontWeight: Typography.bold, color: Colors.textPrimary },
    workoutDays: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 2 },
    startBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 6,
    },
    observationBox: {
        flexDirection: 'row',
        gap: 6,
        backgroundColor: Colors.backgroundElevated,
        borderRadius: Radius.md,
        padding: Spacing.sm,
        marginBottom: Spacing.sm,
        borderLeftWidth: 3,
        borderLeftColor: Colors.primary,
    },
    observationText: { fontSize: Typography.xs, color: Colors.textSecondary, flex: 1, lineHeight: 18 },

    exercisePreview: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 8,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    exercisePreviewNum: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },
    exercisePreviewNumText: { fontSize: Typography.xs, fontWeight: Typography.bold, color: Colors.primary },
    exercisePreviewName: { fontSize: Typography.sm, fontWeight: Typography.medium, color: Colors.textPrimary },
    exercisePreviewMeta: { fontSize: Typography.xs, color: Colors.textMuted },
    moreExercises: { fontSize: Typography.xs, color: Colors.primary, textAlign: 'center', marginTop: Spacing.sm },

    // Progress
    progressGrid: { flexDirection: 'row' },
    progressCard: { flex: 1, alignItems: 'center', padding: Spacing.base },
    progressIcon: { fontSize: 28, marginBottom: Spacing.xs },
    progressValue: { fontSize: Typography['2xl'], fontWeight: Typography.black, color: Colors.textPrimary },
    progressLabel: { fontSize: Typography.xs, color: Colors.textMuted, textAlign: 'center', marginTop: 2 },

    // Feedback
    feedbackCard: { padding: 0, overflow: 'hidden' },
    feedbackGradient: { borderRadius: Radius.xl - 1 },
    feedbackContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        padding: Spacing.lg,
    },
    feedbackTitle: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.textPrimary },
    feedbackSubtitle: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 2 },
});
