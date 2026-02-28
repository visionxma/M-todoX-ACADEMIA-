// Tela de Recuperação de Senha — Método X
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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/colors';
import { Typography, Spacing, Radius } from '../../constants/theme';
import { resetPassword } from '../../services/authService';
import { Button } from '../../components/common';

export default function ForgotPasswordScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleReset = async () => {
        if (!email.trim()) {
            Alert.alert('Atenção', 'Digite o e-mail cadastrado.');
            return;
        }

        setLoading(true);
        try {
            const result = await resetPassword(email.trim().toLowerCase());
            if (result.success) {
                setSent(true);
            } else {
                Alert.alert('Erro', 'E-mail não encontrado. Verifique e tente novamente.');
            }
        } catch (e) {
            Alert.alert('Erro', 'Não foi possível enviar o e-mail. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
            <LinearGradient colors={['#0A0A0A', '#0F1A0F', '#0A0A0A']} style={StyleSheet.absoluteFillObject} />

            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.content}>
                {!sent ? (
                    <>
                        <View style={styles.iconContainer}>
                            <Text style={{ fontSize: 48 }}>🔑</Text>
                        </View>
                        <Text style={styles.title}>Recuperar senha</Text>
                        <Text style={styles.subtitle}>
                            Digite seu e-mail e enviaremos um link para redefinir sua senha.
                        </Text>

                        <Text style={styles.fieldLabel}>E-mail cadastrado</Text>
                        <View style={styles.inputWrapper}>
                            <Ionicons name="mail-outline" size={18} color={Colors.textMuted} style={{ marginRight: 8 }} />
                            <TextInput
                                style={styles.input}
                                placeholder="seu@email.com"
                                placeholderTextColor={Colors.textMuted}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                        </View>

                        <Button
                            title="Enviar link de recuperação"
                            onPress={handleReset}
                            loading={loading}
                            style={{ marginTop: Spacing.xl }}
                        />
                    </>
                ) : (
                    <View style={styles.successContainer}>
                        <Text style={{ fontSize: 64 }}>📧</Text>
                        <Text style={styles.successTitle}>E-mail enviado!</Text>
                        <Text style={styles.successMessage}>
                            Verifique sua caixa de entrada em{'\n'}
                            <Text style={{ color: Colors.primary, fontWeight: Typography.semibold }}>{email}</Text>
                            {'\n\n'}
                            Clique no link para redefinir sua senha.
                        </Text>
                        <Button
                            title="Voltar ao login"
                            onPress={() => navigation.navigate('Login')}
                            style={{ marginTop: Spacing.xl }}
                        />
                    </View>
                )}
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    backBtn: {
        position: 'absolute',
        top: 55,
        left: Spacing['2xl'],
        width: 40,
        height: 40,
        borderRadius: Radius.lg,
        backgroundColor: Colors.backgroundCard,
        borderWidth: 1,
        borderColor: Colors.border,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
    content: {
        flex: 1,
        paddingHorizontal: Spacing['2xl'],
        paddingTop: 120,
        paddingBottom: Spacing['2xl'],
    },
    iconContainer: { alignItems: 'center', marginBottom: Spacing.xl },
    title: {
        fontSize: Typography['2xl'],
        fontWeight: Typography.bold,
        color: Colors.textPrimary,
        marginBottom: Spacing.sm,
    },
    subtitle: {
        fontSize: Typography.base,
        color: Colors.textSecondary,
        lineHeight: 22,
        marginBottom: Spacing.xl,
    },
    fieldLabel: {
        fontSize: Typography.sm,
        fontWeight: Typography.semibold,
        color: Colors.textSecondary,
        marginBottom: Spacing.xs,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.backgroundCard,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.md,
        height: 52,
    },
    input: { flex: 1, color: Colors.textPrimary, fontSize: Typography.base },
    successContainer: { alignItems: 'center', paddingTop: 40 },
    successTitle: {
        fontSize: Typography['2xl'],
        fontWeight: Typography.bold,
        color: Colors.textPrimary,
        marginTop: Spacing.xl,
        marginBottom: Spacing.md,
    },
    successMessage: {
        fontSize: Typography.base,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 24,
    },
});
