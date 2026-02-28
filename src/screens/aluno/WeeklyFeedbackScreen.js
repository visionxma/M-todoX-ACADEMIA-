// Feedback Semanal — Método X (Aluno)
import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    Alert,
    TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, updateDoc, arrayUnion, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import Colors from '../../constants/colors';
import { Typography, Spacing, Radius } from '../../constants/theme';
import { Button, Card, Divider } from '../../components/common';

const SCALE = [1, 2, 3, 4, 5];

export default function WeeklyFeedbackScreen({ navigation }) {
    const { user, userData } = useAuth();
    const [loading, setLoading] = useState(false);

    const [feedback, setFeedback] = useState({
        sleep: null,
        pain: null,
        energy: null,
        workoutRating: null,
        comments: '',
    });

    const updateField = (field, val) => setFeedback(prev => ({ ...prev, [field]: val }));

    const handleSubmit = async () => {
        // Validar se pelo menos os campos de 1 a 5 estão preenchidos
        if (!feedback.sleep || !feedback.pain || !feedback.energy || !feedback.workoutRating) {
            Alert.alert('Atenção', 'Por favor, avalie todas as escalas de 1 a 5.');
            return;
        }

        setLoading(true);
        try {
            if (user?.uid) {
                // Salva o feedback no array ou subcoleção (aqui simulamos apenas no array)
                // O ideal é ter uma subcoleção 'feedbacks' dentro de users
                await updateDoc(doc(db, 'users', user.uid), {
                    lastFeedbackDate: serverTimestamp(),
                    feedbacks: arrayUnion({
                        date: new Date().toISOString(),
                        ...feedback,
                    }),
                });
            }

            Alert.alert('Enviado! 🚀', 'Seu feedback foi para o seu personal.', [
                { text: 'Voltar', onPress: () => navigation.goBack() }
            ]);
        } catch (e) {
            Alert.alert('Erro', 'Não foi possível enviar o feedback. Tente novamente.');
            console.log(e);
        } finally {
            setLoading(false);
        }
    };

    const SelectionRow = ({ label, field, minLbl, maxLbl, icon }) => (
        <View style={styles.section}>
            <Text style={styles.label}>
                {icon} {label}
            </Text>
            <View style={styles.scaleRow}>
                <Text style={styles.scaleEnds}>{minLbl}</Text>
                <View style={styles.dotsContainer}>
                    {SCALE.map(n => {
                        const isSelected = feedback[field] === n;
                        return (
                            <TouchableOpacity
                                key={n}
                                onPress={() => updateField(field, n)}
                                style={[
                                    styles.scaleDot,
                                    isSelected && { backgroundColor: Colors.primary, borderColor: Colors.primary }
                                ]}
                            >
                                <Text style={[styles.dotText, isSelected && { color: Colors.textInverse }]}>{n}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
                <Text style={styles.scaleEnds}>{maxLbl}</Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="close" size={24} color={Colors.textSecondary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Relatório Semanal</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

                <Text style={styles.pageSubtitle}>
                    Ajude seu treinador a ajustar seus treinos reportando como você se sentiu nesta semana.
                </Text>

                <Card style={styles.formCard}>
                    <SelectionRow
                        icon="😴"
                        label="Como foi seu sono?"
                        field="sleep"
                        minLbl="Péssimo"
                        maxLbl="Excelente"
                    />
                    <Divider style={{ marginVertical: Spacing.xl }} />

                    <SelectionRow
                        icon="⚡"
                        label="Nível de energia nos treinos"
                        field="energy"
                        minLbl="Exausto"
                        maxLbl="Pique total"
                    />
                    <Divider style={{ marginVertical: Spacing.xl }} />

                    <SelectionRow
                        icon="🦴"
                        label="Dores ou desconfortos articulares?"
                        field="pain"
                        minLbl="Muita dor"
                        maxLbl="Nenhuma"
                    />
                    <Divider style={{ marginVertical: Spacing.xl }} />

                    <SelectionRow
                        icon="⭐"
                        label="Nota geral para a semana de treino"
                        field="workoutRating"
                        minLbl="1"
                        maxLbl="5"
                    />

                    <Divider style={{ marginVertical: Spacing.xl }} />

                    <Text style={styles.label}>💬 Comentários extras para o treinador (Opcional)</Text>
                    <TextInput
                        style={styles.textArea}
                        placeholder="Sentiu dor em algum exercício específico? Precisa de ajustes de carga?"
                        placeholderTextColor={Colors.textMuted}
                        value={feedback.comments}
                        onChangeText={v => updateField('comments', v)}
                        multiline
                        numberOfLines={4}
                    />

                </Card>

                <Button
                    title="Enviar Relatório"
                    onPress={handleSubmit}
                    loading={loading}
                    style={{ marginTop: Spacing.xl }}
                />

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
        paddingBottom: Spacing.md,
    },
    headerTitle: { fontSize: Typography.lg, fontWeight: Typography.bold, color: Colors.textPrimary },
    backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },

    content: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['4xl'] },
    pageSubtitle: { fontSize: Typography.sm, color: Colors.textSecondary, marginBottom: Spacing.xl, lineHeight: 22 },

    formCard: { padding: Spacing.xl },

    section: { alignItems: 'stretch' },
    label: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: Spacing.lg },

    scaleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    scaleEnds: { fontSize: Typography.xs, color: Colors.textMuted, width: 60, textAlign: 'center' },

    dotsContainer: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: Spacing.md },
    scaleDot: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 2,
        borderColor: Colors.border,
        backgroundColor: Colors.backgroundElevated,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dotText: { fontSize: Typography.sm, fontWeight: Typography.bold, color: Colors.textSecondary },

    textArea: {
        backgroundColor: Colors.backgroundElevated,
        borderRadius: Radius.lg,
        padding: Spacing.md,
        color: Colors.textPrimary,
        minHeight: 100,
        marginTop: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.border,
        textAlignVertical: 'top',
        fontSize: Typography.base,
    },
});
