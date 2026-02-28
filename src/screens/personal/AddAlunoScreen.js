// Tela de Adicionar Aluno — Método X
import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import Colors from '../../constants/colors';
import { Typography, Spacing, Radius } from '../../constants/theme';
import { Button, Card } from '../../components/common';

export default function AddAlunoScreen({ navigation }) {
    const { user, userData } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);

    // NOTA: Em um app real de produção, criar a conta via Firebase Auth para outra pessoa logada
    // exige um backend (Cloud Functions) ou um fluxo de convite.
    // Aqui, vamos simular criando o registro do aluno diretamente no Firestore para o Personal.
    // Quando o aluno for se cadastrar, ele deve usar este e-mail para conectar-se ao Personal.
    const handleAddAluno = async () => {
        if (!name.trim() || !email.trim()) {
            Alert.alert('Atenção', 'Nome e e-mail são obrigatórios.');
            return;
        }

        setLoading(true);
        try {
            await addDoc(collection(db, 'users'), {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                phone: phone.trim(),
                role: 'aluno',
                personalId: user.uid,
                personalName: userData?.name || 'Seu Personal',
                status: 'active',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                isInvite: true, // Indica que a conta oficial do Auth ainda não foi criada
            });

            Alert.alert(
                'Aluno Adicionado! 🎉',
                `O perfil de ${name} foi criado.\nPeça para ele baixar o app e se cadastrar com o e-mail: ${email}.`,
                [{ text: 'OK', onPress: () => navigation.goBack() }]
            );
        } catch (error) {
            console.log('[AddAluno] Erro:', error);
            Alert.alert('Erro', 'Não foi possível adicionar o aluno.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Novo Aluno</Text>
                <View style={{ width: 38 }} />
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

                    <View style={styles.iconWrapper}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="person-add" size={32} color={Colors.primary} />
                        </View>
                        <Text style={styles.title}>Convite de Aluno</Text>
                        <Text style={styles.subtitle}>
                            Adicione os dados do aluno. Ele receberá acesso assim que se cadastrar com o mesmo e-mail.
                        </Text>
                    </View>

                    <Card style={styles.formCard}>
                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Nome Completo *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Ex: João da Silva"
                                placeholderTextColor={Colors.textMuted}
                                value={name}
                                onChangeText={setName}
                                autoCapitalize="words"
                            />
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>E-mail *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="joao@email.com"
                                placeholderTextColor={Colors.textMuted}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>WhatsApp / Celular (Opcional)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="(00) 00000-0000"
                                placeholderTextColor={Colors.textMuted}
                                value={phone}
                                onChangeText={setPhone}
                                keyboardType="phone-pad"
                            />
                        </View>
                    </Card>

                    <Button
                        title="Adicionar Aluno"
                        onPress={handleAddAluno}
                        loading={loading}
                        style={{ marginTop: Spacing.xl }}
                    />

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

    content: { padding: Spacing['2xl'], paddingBottom: Spacing['4xl'] },

    iconWrapper: { alignItems: 'center', marginBottom: Spacing['2xl'], marginTop: Spacing.md },
    iconCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: Colors.primaryMuted,
        borderWidth: 1,
        borderColor: Colors.primaryBorder,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.lg,
    },
    title: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: Spacing.xs },
    subtitle: { fontSize: Typography.sm, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },

    formCard: { padding: Spacing.xl },
    fieldGroup: { marginBottom: Spacing.lg },
    fieldLabel: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.textSecondary, marginBottom: Spacing.xs },
    input: {
        backgroundColor: Colors.backgroundElevated,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.md,
        height: 50,
        color: Colors.textPrimary,
        fontSize: Typography.base,
    },
});
