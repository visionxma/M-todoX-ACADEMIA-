// Detalhes e Execução do Treino — Método X (Aluno)
import React, { useState } from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../context/AuthContext';
import Colors from '../../constants/colors';
import { Typography, Spacing, Radius } from '../../constants/theme';
import { Button, Card, Divider } from '../../components/common';

export default function WorkoutDetailScreen({ route, navigation }) {
    const { workout } = route.params || {};
    const [completedExercises, setCompletedExercises] = useState([]);
    const [isPlaying, setIsPlaying] = useState(false);

    // Fallback se não receber treino na navegação (para dev)
    const [data, setData] = useState(workout || {
        name: 'Treino A - Superiores',
        division: 'A',
        days: ['Segunda', 'Quarta'],
        observations: 'Treino focado em força. Respeite os intervalos rigorosamente.',
        exercises: [
            { id: '1', name: 'Supino Reto com Barra', sets: '4', reps: '10', rest: '90', weight: '60' },
            { id: '2', name: 'Desenvolvimento Militar', sets: '3', reps: '12', rest: '60', weight: '20' },
            { id: '3', name: 'Tríceps na Polia', sets: '4', reps: '15', rest: '45', weight: '15' },
        ],
    });

    const toggleExercise = (id) => {
        setCompletedExercises((prev) =>
            prev.includes(id) ? prev.filter((exId) => exId !== id) : [...prev, id]
        );
    };

    const handleFinishWorkout = () => {
        if (completedExercises.length < data.exercises.length) {
            Alert.alert(
                'Treino incompleto',
                'Você não finalizou todos os exercícios. Deseja encerrar mesmo assim?',
                [
                    { text: 'Cancelar', style: 'cancel' },
                    { text: 'Sim, Encerrar', onPress: () => finalize() }
                ]
            );
        } else {
            finalize();
        }
    };

    const finalize = () => {
        Alert.alert('Parabéns! 🎉', 'Treino finalizado com sucesso. Bom descanso!', [
            { text: 'Voltar ao Início', onPress: () => navigation.goBack() }
        ]);
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

                {/* Header Hero */}
                <LinearGradient
                    colors={isPlaying ? [Colors.primaryMuted, Colors.background] : [Colors.backgroundCard, Colors.background]}
                    style={styles.hero}
                >
                    <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={20} color={isPlaying ? Colors.primary : Colors.textSecondary} />
                    </TouchableOpacity>
                    <Text style={styles.title}>{data.name}</Text>
                    <Text style={styles.subtitle}>
                        {data.exercises.length} exercícios · {data.division ? `Divisão ${data.division}` : 'Treino Único'}
                    </Text>

                    {data.observations && (
                        <View style={styles.observationsBox}>
                            <Ionicons name="information-circle" size={16} color={Colors.primary} />
                            <Text style={styles.observationsText}>{data.observations}</Text>
                        </View>
                    )}

                    {!isPlaying && (
                        <Button
                            title="Iniciar Treino 💪"
                            onPress={() => setIsPlaying(true)}
                            style={{ marginTop: Spacing.xl }}
                        />
                    )}
                </LinearGradient>

                {/* Lista de Exercícios */}
                <View style={styles.listContainer}>
                    {data.exercises.map((ex, i) => {
                        const isDone = completedExercises.includes(ex.id);
                        return (
                            <TouchableOpacity
                                key={ex.id}
                                activeOpacity={0.8}
                                onPress={() => isPlaying && toggleExercise(ex.id)}
                                disabled={!isPlaying}
                            >
                                <Card style={[styles.exerciseCard, isDone && styles.exerciseCardDone]}>
                                    {/* Numero e Nome */}
                                    <View style={styles.exHeader}>
                                        <View style={[styles.exNum, isDone && { backgroundColor: Colors.primary }]}>
                                            {isDone ? (
                                                <Ionicons name="checkmark" size={16} color={Colors.textInverse} />
                                            ) : (
                                                <Text style={styles.exNumText}>{i + 1}</Text>
                                            )}
                                        </View>
                                        <Text style={[styles.exName, isDone && { textDecorationLine: 'line-through', color: Colors.textMuted }]}>
                                            {ex.name}
                                        </Text>
                                    </View>

                                    <Divider style={{ marginVertical: Spacing.md, backgroundColor: isDone ? Colors.border + '50' : Colors.border }} />

                                    {/* Informações: Séries, Reps, etc */}
                                    <View style={styles.exDetails}>
                                        <View style={styles.exInfoBox}>
                                            <Text style={styles.exInfoLabel}>SÉRIES</Text>
                                            <Text style={[styles.exInfoValue, isDone && { color: Colors.textMuted }]}>{ex.sets}</Text>
                                        </View>
                                        <View style={styles.exInfoBox}>
                                            <Text style={styles.exInfoLabel}>REPS</Text>
                                            <Text style={[styles.exInfoValue, isDone && { color: Colors.textMuted }]}>{ex.reps}</Text>
                                        </View>
                                        <View style={styles.exInfoBox}>
                                            <Text style={styles.exInfoLabel}>CARGA</Text>
                                            <Text style={[styles.exInfoValue, isDone && { color: Colors.textMuted }]}>
                                                {ex.weight ? `${ex.weight}kg` : '-'}
                                            </Text>
                                        </View>
                                        <View style={styles.exInfoBox}>
                                            <Text style={styles.exInfoLabel}>DESCANSO</Text>
                                            <Text style={[styles.exInfoValue, isDone && { color: Colors.textMuted }]}>
                                                {ex.rest ? `${ex.rest}s` : '-'}
                                            </Text>
                                        </View>
                                    </View>
                                </Card>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {isPlaying && (
                    <Button
                        title="Finalizar Treino"
                        onPress={handleFinishWorkout}
                        style={{ marginHorizontal: Spacing['2xl'], marginVertical: Spacing['2xl'] }}
                    />
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: Radius.lg,
        backgroundColor: Colors.backgroundCard,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
        marginBottom: Spacing.xl,
        marginTop: 40,
    },
    hero: {
        paddingHorizontal: Spacing['2xl'],
        paddingBottom: Spacing.xl,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    title: { fontSize: Typography['3xl'], fontWeight: Typography.black, color: Colors.textPrimary },
    subtitle: { fontSize: Typography.sm, color: Colors.textSecondary, marginTop: 4, letterSpacing: 0.5 },

    observationsBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primaryMuted,
        padding: Spacing.md,
        borderRadius: Radius.md,
        marginTop: Spacing.lg,
        borderLeftWidth: 3,
        borderLeftColor: Colors.primary,
    },
    observationsText: { color: Colors.textPrimary, fontSize: Typography.sm, marginLeft: Spacing.sm, flex: 1, lineHeight: 20 },

    listContainer: { padding: Spacing['2xl'], paddingBottom: Spacing.md },

    exerciseCard: { marginBottom: Spacing.md },
    exerciseCardDone: { borderColor: Colors.primaryDark, backgroundColor: Colors.backgroundElevated },

    exHeader: { flexDirection: 'row', gap: Spacing.md, alignItems: 'center' },
    exNum: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: Colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },
    exNumText: { color: Colors.primary, fontWeight: Typography.bold, fontSize: Typography.xs },
    exName: { flex: 1, fontSize: Typography.lg, fontWeight: Typography.semibold, color: Colors.textPrimary },

    exDetails: { flexDirection: 'row', justifyContent: 'space-between' },
    exInfoBox: { alignItems: 'center', flex: 1 },
    exInfoLabel: { fontSize: 10, color: Colors.textMuted, fontWeight: Typography.bold, letterSpacing: 1 },
    exInfoValue: { fontSize: Typography.base, color: Colors.textPrimary, fontWeight: Typography.black, marginTop: 4 },
});
