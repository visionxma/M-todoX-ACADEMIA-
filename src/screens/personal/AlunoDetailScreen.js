// Perfil do Aluno — Método X
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import Colors from '../../constants/colors';
import { Typography, Spacing, Radius } from '../../constants/theme';
import { Button, Card, SectionHeader, MetricCard, Badge } from '../../components/common';

export default function AlunoDetailScreen({ route, navigation }) {
    const { alunoId } = route.params;
    const [aluno, setAluno] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAluno();
    }, [alunoId]);

    const fetchAluno = async () => {
        try {
            const docRef = doc(db, 'users', alunoId);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                setAluno({ id: docSnap.id, ...docSnap.data() });
            }
        } catch (err) {
            console.log('Erro ao buscar aluno:', err);
        } finally {
            setLoading(false);
        }
    };

    const toggleStatus = async () => {
        const newStatus = aluno.status === 'active' ? 'inactive' : 'active';
        try {
            await updateDoc(doc(db, 'users', alunoId), { status: newStatus });
            setAluno({ ...aluno, status: newStatus });
        } catch (err) {
            Alert.alert('Erro', 'Não foi possível atualizar o status.');
        }
    };

    if (loading) return null; // Placeholder ou ActivityIndicator

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Perfil do Aluno</Text>
                <TouchableOpacity onPress={toggleStatus}>
                    <Ionicons
                        name={aluno?.status === 'active' ? 'eye-off-outline' : 'eye-outline'}
                        size={22}
                        color={Colors.textSecondary}
                    />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

                {/* Info Card */}
                <Card style={styles.profileCard}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{aluno?.name?.charAt(0)?.toUpperCase() || '?'}</Text>
                    </View>
                    <Text style={styles.name}>{aluno?.name}</Text>
                    <Text style={styles.email}>{aluno?.email}</Text>
                    <Badge
                        label={aluno?.status === 'active' ? 'Ativo' : 'Inativo'}
                        color={aluno?.status === 'active' ? Colors.primary : Colors.error}
                        style={{ marginTop: Spacing.sm }}
                    />

                    <View style={styles.actionsRow}>
                        {/* O personal pode ver histórico de treinos ou enviar nova mensagem (placeholders) */}
                        <Button
                            title="Mandar Mensagem"
                            variant="outline"
                            size="sm"
                            icon={<Ionicons name="chatbubble-outline" size={16} color={Colors.primary} />}
                            style={{ flex: 1, marginRight: Spacing.sm }}
                        />
                    </View>
                </Card>

                {/* Métricas */}
                <SectionHeader title="Métricas Corporais" style={{ marginTop: Spacing.xl }} />
                <View style={styles.metricsGrid}>
                    <MetricCard
                        label="Peso Atual"
                        value={aluno?.weight || '—'}
                        unit="kg"
                        icon="⚖️"
                        style={{ marginRight: Spacing.sm }}
                    />
                    <MetricCard
                        label="Frequência"
                        value={aluno?.frequency || '0'}
                        unit="treinos"
                        icon="🔥"
                    />
                </View>

                {/* Treino Atual */}
                <SectionHeader title="Treino Atual" style={{ marginTop: Spacing.xl }} />
                {aluno?.currentWorkout ? (
                    <Card style={styles.workoutCard}>
                        <View style={styles.workoutIcon}>
                            <Ionicons name="barbell-outline" size={24} color={Colors.info} />
                        </View>
                        <View style={{ flex: 1, marginLeft: Spacing.md }}>
                            <Text style={styles.workoutName}>{aluno.currentWorkout}</Text>
                            <Text style={styles.workoutMeta}>Última atualização: {new Date().toLocaleDateString()}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
                    </Card>
                ) : (
                    <View style={styles.noWorkout}>
                        <Text style={styles.noWorkoutText}>Aluno sem treino ativo</Text>
                        <Button
                            title="+ Atribuir Treino"
                            size="sm"
                            onPress={() => Alert.alert('Em breve', 'Fluxo para vincular um treino salvo ao aluno.')}
                            style={{ marginTop: Spacing.md }}
                        />
                    </View>
                )}

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing['2xl'],
        paddingTop: 55,
        paddingBottom: Spacing.base,
    },
    backBtn: {
        width: 38,
        height: 38,
        borderRadius: Radius.lg,
        backgroundColor: Colors.backgroundCard,
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: { fontSize: Typography.lg, fontWeight: Typography.bold, color: Colors.textPrimary },

    content: { padding: Spacing['2xl'], paddingBottom: Spacing['4xl'] },

    profileCard: {
        alignItems: 'center',
        paddingVertical: Spacing['2xl'],
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primaryMuted,
        borderWidth: 2,
        borderColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    avatarText: { fontSize: Typography['3xl'], fontWeight: Typography.black, color: Colors.primary },
    name: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary },
    email: { fontSize: Typography.sm, color: Colors.textSecondary, marginTop: 4 },

    actionsRow: { flexDirection: 'row', width: '100%', marginTop: Spacing.xl },

    metricsGrid: { flexDirection: 'row' },

    workoutCard: { flexDirection: 'row', alignItems: 'center' },
    workoutIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.info + '20',
        alignItems: 'center',
        justifyContent: 'center',
    },
    workoutName: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.textPrimary },
    workoutMeta: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 4 },

    noWorkout: {
        alignItems: 'center',
        padding: Spacing.xl,
        backgroundColor: Colors.backgroundElevated,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        borderStyle: 'dashed',
    },
    noWorkoutText: { fontSize: Typography.sm, color: Colors.textSecondary },
});
