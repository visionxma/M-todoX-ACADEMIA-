// Criador de Treinos — Método X
import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    Alert,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import Colors from '../../constants/colors';
import { Typography, Spacing, Radius } from '../../constants/theme';
import { Button, Card, Divider } from '../../components/common';

const MUSCLE_GROUPS = [
    { id: 'peito', label: 'Peito', icon: '💪' },
    { id: 'costas', label: 'Costas', icon: '🔙' },
    { id: 'ombros', label: 'Ombros', icon: '🦾' },
    { id: 'biceps', label: 'Bíceps', icon: '💪' },
    { id: 'triceps', label: 'Tríceps', icon: '💪' },
    { id: 'pernas', label: 'Pernas', icon: '🦵' },
    { id: 'gluteos', label: 'Glúteos', icon: '🍑' },
    { id: 'abdomen', label: 'Abdômen', icon: '🔲' },
    { id: 'cardio', label: 'Cardio', icon: '🏃' },
];

const WEEK_DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

const defaultExercise = () => ({
    id: Date.now().toString(),
    name: '',
    sets: '3',
    reps: '12',
    rest: '60',
    weight: '',
    notes: '',
    videoUrl: '',
});

export default function CreateWorkoutScreen({ navigation, route }) {
    const { user } = useAuth();
    const [step, setStep] = useState(1); // 1: Info, 2: Exercicios, 3: Revisão
    const [loading, setLoading] = useState(false);

    // Dados do treino
    const [workoutName, setWorkoutName] = useState('');
    const [division, setDivision] = useState('');
    const [days, setDays] = useState([]);
    const [muscleGroup, setMuscleGroup] = useState([]);
    const [observations, setObservations] = useState('');
    const [exercises, setExercises] = useState([defaultExercise()]);
    const [expandedExercise, setExpandedExercise] = useState(null);

    const toggleDay = (day) => {
        setDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
    };

    const toggleMuscle = (id) => {
        setMuscleGroup(prev => prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]);
    };

    const addExercise = () => {
        const newEx = defaultExercise();
        setExercises(prev => [...prev, newEx]);
        setExpandedExercise(newEx.id);
    };

    const removeExercise = (id) => {
        if (exercises.length === 1) {
            Alert.alert('Atenção', 'O treino precisa ter ao menos 1 exercício.');
            return;
        }
        setExercises(prev => prev.filter(e => e.id !== id));
    };

    const updateExercise = (id, field, value) => {
        setExercises(prev => prev.map(e => e.id === id ? { ...e, [field]: value } : e));
    };

    const handleSave = async () => {
        if (!workoutName.trim()) {
            Alert.alert('Atenção', 'Dê um nome ao treino.');
            return;
        }
        if (exercises.some(e => !e.name.trim())) {
            Alert.alert('Atenção', 'Preencha o nome de todos os exercícios.');
            return;
        }

        setLoading(true);
        try {
            await addDoc(collection(db, 'workouts'), {
                personalId: user.uid,
                name: workoutName.trim(),
                division: division.trim(),
                days,
                muscleGroup,
                observations: observations.trim(),
                exercises: exercises.map(({ id, ...rest }) => rest),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                status: 'active',
            });

            Alert.alert('✅ Treino criado!', `"${workoutName}" foi salvo com sucesso.`, [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (error) {
            Alert.alert('Erro', 'Não foi possível salvar o treino. Tente novamente.');
            console.log('[CreateWorkout] Erro:', error);
        } finally {
            setLoading(false);
        }
    };

    // ─── STEP 1: Informações básicas ───
    const renderStep1 = () => (
        <View>
            <Text style={styles.stepLabel}>ETAPA 1/3 — INFORMAÇÕES</Text>

            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Nome do treino *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ex: Superiores A — Peito e Tríceps"
                    placeholderTextColor={Colors.textMuted}
                    value={workoutName}
                    onChangeText={setWorkoutName}
                />
            </View>

            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Divisão (opcional)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ex: A, B, C ou Push, Pull, Legs"
                    placeholderTextColor={Colors.textMuted}
                    value={division}
                    onChangeText={setDivision}
                />
            </View>

            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Dias da semana</Text>
                <View style={styles.daysRow}>
                    {WEEK_DAYS.map(day => (
                        <TouchableOpacity
                            key={day}
                            onPress={() => toggleDay(day)}
                            style={[styles.dayChip, days.includes(day) && styles.dayChipActive]}
                        >
                            <Text style={[styles.dayText, days.includes(day) && styles.dayTextActive]}>
                                {day}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Grupos musculares</Text>
                <View style={styles.muscleGrid}>
                    {MUSCLE_GROUPS.map(m => (
                        <TouchableOpacity
                            key={m.id}
                            onPress={() => toggleMuscle(m.id)}
                            style={[styles.muscleChip, muscleGroup.includes(m.id) && styles.muscleChipActive]}
                        >
                            <Text style={{ fontSize: 14 }}>{m.icon}</Text>
                            <Text style={[styles.muscleText, muscleGroup.includes(m.id) && styles.muscleTextActive]}>
                                {m.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Observações para o aluno</Text>
                <TextInput
                    style={[styles.input, styles.textarea]}
                    placeholder="Ex: Treino de membros superiores. Não se esqueça de fazer no seu ritmo."
                    placeholderTextColor={Colors.textMuted}
                    value={observations}
                    onChangeText={setObservations}
                    multiline
                    numberOfLines={3}
                />
            </View>

            <Button title="Próximo: Exercícios →" onPress={() => setStep(2)} style={{ marginTop: Spacing.lg }} />
        </View>
    );

    // ─── STEP 2: Exercícios ───
    const renderStep2 = () => (
        <View>
            <Text style={styles.stepLabel}>ETAPA 2/3 — EXERCÍCIOS</Text>

            {exercises.map((ex, index) => (
                <Card key={ex.id} style={styles.exerciseCard}>
                    {/* Header do exercício */}
                    <TouchableOpacity
                        style={styles.exerciseHeader}
                        onPress={() => setExpandedExercise(expandedExercise === ex.id ? null : ex.id)}
                    >
                        <View style={styles.exerciseHeaderLeft}>
                            <View style={styles.exerciseNumber}>
                                <Text style={styles.exerciseNumberText}>{index + 1}</Text>
                            </View>
                            <Text style={styles.exerciseName} numberOfLines={1}>
                                {ex.name || 'Exercício sem nome'}
                            </Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <TouchableOpacity onPress={() => removeExercise(ex.id)}>
                                <Ionicons name="trash-outline" size={16} color={Colors.error} />
                            </TouchableOpacity>
                            <Ionicons
                                name={expandedExercise === ex.id ? 'chevron-up' : 'chevron-down'}
                                size={16}
                                color={Colors.textMuted}
                            />
                        </View>
                    </TouchableOpacity>

                    {/* Conteúdo expandido */}
                    {expandedExercise === ex.id && (
                        <View style={styles.exerciseBody}>
                            <Divider />
                            <TextInput
                                style={styles.exerciseInput}
                                placeholder="Nome do exercício *"
                                placeholderTextColor={Colors.textMuted}
                                value={ex.name}
                                onChangeText={v => updateExercise(ex.id, 'name', v)}
                            />

                            <View style={styles.exerciseRow}>
                                <View style={styles.exerciseField}>
                                    <Text style={styles.exerciseFieldLabel}>Séries</Text>
                                    <TextInput
                                        style={styles.exerciseInputSmall}
                                        value={ex.sets}
                                        onChangeText={v => updateExercise(ex.id, 'sets', v)}
                                        keyboardType="numeric"
                                        placeholder="3"
                                        placeholderTextColor={Colors.textMuted}
                                    />
                                </View>
                                <View style={styles.exerciseField}>
                                    <Text style={styles.exerciseFieldLabel}>Reps</Text>
                                    <TextInput
                                        style={styles.exerciseInputSmall}
                                        value={ex.reps}
                                        onChangeText={v => updateExercise(ex.id, 'reps', v)}
                                        keyboardType="numeric"
                                        placeholder="12"
                                        placeholderTextColor={Colors.textMuted}
                                    />
                                </View>
                                <View style={styles.exerciseField}>
                                    <Text style={styles.exerciseFieldLabel}>Descanso (s)</Text>
                                    <TextInput
                                        style={styles.exerciseInputSmall}
                                        value={ex.rest}
                                        onChangeText={v => updateExercise(ex.id, 'rest', v)}
                                        keyboardType="numeric"
                                        placeholder="60"
                                        placeholderTextColor={Colors.textMuted}
                                    />
                                </View>
                                <View style={styles.exerciseField}>
                                    <Text style={styles.exerciseFieldLabel}>Carga</Text>
                                    <TextInput
                                        style={styles.exerciseInputSmall}
                                        value={ex.weight}
                                        onChangeText={v => updateExercise(ex.id, 'weight', v)}
                                        placeholder="kg"
                                        placeholderTextColor={Colors.textMuted}
                                    />
                                </View>
                            </View>

                            <TextInput
                                style={[styles.exerciseInput, { marginTop: Spacing.sm }]}
                                placeholder="Observações do exercício (ex: Fazer lentamente)"
                                placeholderTextColor={Colors.textMuted}
                                value={ex.notes}
                                onChangeText={v => updateExercise(ex.id, 'notes', v)}
                            />
                            <TextInput
                                style={[styles.exerciseInput, { marginTop: Spacing.sm }]}
                                placeholder="URL do vídeo (YouTube, etc.)"
                                placeholderTextColor={Colors.textMuted}
                                value={ex.videoUrl}
                                onChangeText={v => updateExercise(ex.id, 'videoUrl', v)}
                                autoCapitalize="none"
                            />
                        </View>
                    )}
                </Card>
            ))}

            <Button
                title="+ Adicionar Exercício"
                onPress={addExercise}
                variant="outline"
                style={{ marginBottom: Spacing.md }}
            />

            <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                <Button
                    title="← Voltar"
                    onPress={() => setStep(1)}
                    variant="secondary"
                    style={{ flex: 1 }}
                />
                <Button
                    title="Revisar →"
                    onPress={() => setStep(3)}
                    style={{ flex: 2 }}
                />
            </View>
        </View>
    );

    // ─── STEP 3: Revisão ───
    const renderStep3 = () => (
        <View>
            <Text style={styles.stepLabel}>ETAPA 3/3 — REVISÃO</Text>

            <Card style={{ marginBottom: Spacing.md }}>
                <Text style={styles.reviewLabel}>Nome do Treino</Text>
                <Text style={styles.reviewValue}>{workoutName || '—'}</Text>

                {division ? (
                    <>
                        <Divider style={{ marginVertical: Spacing.sm }} />
                        <Text style={styles.reviewLabel}>Divisão</Text>
                        <Text style={styles.reviewValue}>{division}</Text>
                    </>
                ) : null}

                {days.length > 0 && (
                    <>
                        <Divider style={{ marginVertical: Spacing.sm }} />
                        <Text style={styles.reviewLabel}>Dias</Text>
                        <Text style={styles.reviewValue}>{days.join(', ')}</Text>
                    </>
                )}

                {observations ? (
                    <>
                        <Divider style={{ marginVertical: Spacing.sm }} />
                        <Text style={styles.reviewLabel}>Observações</Text>
                        <Text style={styles.reviewValue}>{observations}</Text>
                    </>
                ) : null}
            </Card>

            <Text style={[styles.reviewLabel, { marginBottom: Spacing.sm, marginLeft: 4 }]}>
                {exercises.length} exercício(s)
            </Text>
            {exercises.map((ex, i) => (
                <Card key={ex.id} style={styles.reviewExercise}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <LinearGradient colors={Colors.gradientPrimary} style={styles.reviewNum}>
                            <Text style={styles.reviewNumText}>{i + 1}</Text>
                        </LinearGradient>
                        <View>
                            <Text style={styles.reviewExName}>{ex.name || 'Sem nome'}</Text>
                            <Text style={styles.reviewExMeta}>
                                {ex.sets} séries × {ex.reps} reps · {ex.rest}s descanso
                                {ex.weight ? ` · ${ex.weight}` : ''}
                            </Text>
                        </View>
                    </View>
                </Card>
            ))}

            <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.xl }}>
                <Button title="← Editar" onPress={() => setStep(2)} variant="secondary" style={{ flex: 1 }} />
                <Button title="✅ Salvar Treino" onPress={handleSave} loading={loading} style={{ flex: 2 }} />
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Criar Treino</Text>
                {/* Indicador de steps */}
                <View style={styles.stepsIndicator}>
                    {[1, 2, 3].map(s => (
                        <View
                            key={s}
                            style={[styles.stepDot, step >= s && styles.stepDotActive]}
                        />
                    ))}
                </View>
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <ScrollView
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}
                </ScrollView>
            </KeyboardAvoidingView>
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
    stepsIndicator: { flexDirection: 'row', gap: 6 },
    stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.border },
    stepDotActive: { backgroundColor: Colors.primary, width: 24 },

    content: { padding: Spacing['2xl'], paddingBottom: Spacing['4xl'] },
    stepLabel: {
        fontSize: Typography.xs,
        fontWeight: Typography.bold,
        color: Colors.primary,
        letterSpacing: 1.5,
        marginBottom: Spacing.lg,
    },

    fieldGroup: { marginBottom: Spacing.base },
    fieldLabel: {
        fontSize: Typography.sm,
        fontWeight: Typography.semibold,
        color: Colors.textSecondary,
        marginBottom: Spacing.xs,
    },
    input: {
        backgroundColor: Colors.backgroundCard,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        color: Colors.textPrimary,
        fontSize: Typography.base,
    },
    textarea: { minHeight: 80, textAlignVertical: 'top' },

    daysRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
    dayChip: {
        paddingHorizontal: Spacing.md,
        paddingVertical: 8,
        borderRadius: Radius.full,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.backgroundCard,
        minWidth: 42,
        alignItems: 'center',
    },
    dayChipActive: { backgroundColor: Colors.primaryMuted, borderColor: Colors.primary },
    dayText: { fontSize: Typography.sm, color: Colors.textMuted, fontWeight: Typography.medium },
    dayTextActive: { color: Colors.primary, fontWeight: Typography.bold },

    muscleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
    muscleChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: Spacing.md,
        paddingVertical: 8,
        borderRadius: Radius.full,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.backgroundCard,
    },
    muscleChipActive: { backgroundColor: Colors.primaryMuted, borderColor: Colors.primary },
    muscleText: { fontSize: Typography.xs, color: Colors.textMuted, fontWeight: Typography.medium },
    muscleTextActive: { color: Colors.primary, fontWeight: Typography.semibold },

    // Exercise
    exerciseCard: { marginBottom: Spacing.sm, padding: 0, overflow: 'hidden' },
    exerciseHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: Spacing.base,
    },
    exerciseHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
    exerciseNumber: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: Colors.primaryMuted,
        alignItems: 'center',
        justifyContent: 'center',
    },
    exerciseNumberText: { fontSize: Typography.sm, fontWeight: Typography.bold, color: Colors.primary },
    exerciseName: { fontSize: Typography.base, color: Colors.textPrimary, fontWeight: Typography.medium, flex: 1 },
    exerciseBody: { padding: Spacing.base, paddingTop: 0 },
    exerciseInput: {
        backgroundColor: Colors.backgroundElevated,
        borderRadius: Radius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.md,
        paddingVertical: 10,
        color: Colors.textPrimary,
        fontSize: Typography.sm,
    },
    exerciseRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
    exerciseField: { flex: 1 },
    exerciseFieldLabel: { fontSize: Typography.xs, color: Colors.textMuted, marginBottom: 4 },
    exerciseInputSmall: {
        backgroundColor: Colors.backgroundElevated,
        borderRadius: Radius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 8,
        color: Colors.textPrimary,
        fontSize: Typography.sm,
        textAlign: 'center',
    },

    // Review
    reviewLabel: { fontSize: Typography.xs, color: Colors.textMuted, letterSpacing: 0.5, marginBottom: 4 },
    reviewValue: { fontSize: Typography.base, color: Colors.textPrimary, fontWeight: Typography.medium },
    reviewExercise: { marginBottom: Spacing.sm },
    reviewNum: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    reviewNumText: { fontSize: Typography.sm, fontWeight: Typography.bold, color: Colors.textInverse },
    reviewExName: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.textPrimary },
    reviewExMeta: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 2 },
});
