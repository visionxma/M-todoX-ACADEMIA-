// Tela de Cadastro — Método X
import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/colors';
import { Typography, Spacing, Radius } from '../../constants/theme';
import { registerUser } from '../../services/authService';
import { Button, Badge } from '../../components/common';

const PLANS = [
    { id: 'basic', name: 'Basic', price: 'R$49/mês', description: 'Até 20 alunos', color: Colors.textSecondary },
    { id: 'pro', name: 'Pro', price: 'R$79/mês', description: 'Alunos ilimitados', color: Colors.primary },
    { id: 'elite', name: 'Elite', price: 'R$129/mês', description: 'Marca própria + extras', color: '#FFB800' },
];

export default function RegisterScreen({ navigation }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [selectedPlan, setSelectedPlan] = useState('pro');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [focusedField, setFocusedField] = useState(null);

    const handleRegister = async () => {
        if (!name.trim() || !email.trim() || !password || !confirmPassword) {
            Alert.alert('Atenção', 'Preencha todos os campos.');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Atenção', 'As senhas não coincidem.');
            return;
        }
        if (password.length < 6) {
            Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres.');
            return;
        }

        setLoading(true);
        try {
            const result = await registerUser({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password,
                role: 'personal',
            });

            if (!result.success) {
                Alert.alert('Erro ao criar conta', result.error || 'Tente novamente.');
            } else {
                Alert.alert(
                    '🎉 Conta criada!',
                    `Bem-vindo ao Método X, ${name.split(' ')[0]}! Sua plataforma está pronta.`,
                );
            }
        } catch (error) {
            Alert.alert('Erro', 'Não foi possível criar a conta. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    const renderInput = (label, value, onChange, props = {}) => (
        <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>{label}</Text>
            <View style={[
                styles.inputWrapper,
                focusedField === label && styles.inputFocused,
            ]}>
                {props.icon && (
                    <Ionicons
                        name={props.icon}
                        size={18}
                        color={focusedField === label ? Colors.primary : Colors.textMuted}
                        style={styles.inputIcon}
                    />
                )}
                <TextInput
                    style={[styles.input, props.secure && { flex: 1 }]}
                    placeholder={props.placeholder || ''}
                    placeholderTextColor={Colors.textMuted}
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry={props.secure && !showPassword}
                    keyboardType={props.keyboardType || 'default'}
                    autoCapitalize={props.autoCapitalize || 'sentences'}
                    autoCorrect={false}
                    onFocus={() => setFocusedField(label)}
                    onBlur={() => setFocusedField(null)}
                />
                {props.secure && (
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                        <Ionicons
                            name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                            size={18}
                            color={Colors.textMuted}
                        />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
            <LinearGradient colors={['#0A0A0A', '#0F1A0F', '#0A0A0A']} style={StyleSheet.absoluteFillObject} />

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Header */}
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={22} color={Colors.textSecondary} />
                    </TouchableOpacity>

                    <View style={styles.header}>
                        <LinearGradient colors={Colors.gradientPrimary} style={styles.logoIcon}>
                            <Text style={styles.logoX}>X</Text>
                        </LinearGradient>
                        <Text style={styles.title}>Criar conta grátis</Text>
                        <Text style={styles.subtitle}>Comece a escalar sua consultoria hoje</Text>
                    </View>

                    {/* Formulário */}
                    <View style={styles.form}>
                        {renderInput('Nome completo', name, setName, {
                            icon: 'person-outline',
                            placeholder: 'Seu nome',
                        })}
                        {renderInput('E-mail', email, setEmail, {
                            icon: 'mail-outline',
                            placeholder: 'seu@email.com',
                            keyboardType: 'email-address',
                            autoCapitalize: 'none',
                        })}
                        {renderInput('Senha', password, setPassword, {
                            icon: 'lock-closed-outline',
                            placeholder: '••••••••',
                            secure: true,
                        })}
                        {renderInput('Confirmar senha', confirmPassword, setConfirmPassword, {
                            icon: 'checkmark-circle-outline',
                            placeholder: '••••••••',
                            secure: true,
                        })}
                    </View>

                    {/* Seleção de Plano */}
                    <View style={styles.planSection}>
                        <Text style={styles.planTitle}>Escolha seu plano</Text>
                        <Text style={styles.planSubtitle}>Primeiro mês grátis em todos os planos</Text>
                        {PLANS.map((plan) => (
                            <TouchableOpacity
                                key={plan.id}
                                onPress={() => setSelectedPlan(plan.id)}
                                activeOpacity={0.85}
                                style={[
                                    styles.planCard,
                                    selectedPlan === plan.id && styles.planCardSelected,
                                    selectedPlan === plan.id && { borderColor: plan.color },
                                ]}
                            >
                                <View style={styles.planCardLeft}>
                                    <View style={[styles.planRadio, selectedPlan === plan.id && { borderColor: plan.color }]}>
                                        {selectedPlan === plan.id && (
                                            <View style={[styles.planRadioInner, { backgroundColor: plan.color }]} />
                                        )}
                                    </View>
                                    <View>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                            <Text style={[styles.planName, { color: selectedPlan === plan.id ? plan.color : Colors.textPrimary }]}>
                                                {plan.name}
                                            </Text>
                                            {plan.id === 'pro' && <Badge label="Popular" color={Colors.primary} />}
                                        </View>
                                        <Text style={styles.planDescription}>{plan.description}</Text>
                                    </View>
                                </View>
                                <Text style={[styles.planPrice, { color: plan.color }]}>{plan.price}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Botão Criar Conta */}
                    <Button
                        title="Criar minha conta"
                        onPress={handleRegister}
                        loading={loading}
                        style={styles.createButton}
                    />

                    <Text style={styles.terms}>
                        Ao criar conta, você concorda com os{' '}
                        <Text style={{ color: Colors.primary }}>Termos de Uso</Text> e{' '}
                        <Text style={{ color: Colors.primary }}>Política de Privacidade</Text>
                    </Text>

                    <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.loginLink}>
                        <Text style={styles.loginText}>
                            Já tem conta? <Text style={{ color: Colors.primary, fontWeight: Typography.semibold }}>Entrar</Text>
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing['2xl'],
        paddingTop: Spacing['2xl'],
        paddingBottom: Spacing['3xl'],
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: Radius.lg,
        backgroundColor: Colors.backgroundCard,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
        marginBottom: Spacing.xl,
    },
    header: { alignItems: 'center', marginBottom: Spacing['2xl'] },
    logoIcon: {
        width: 60,
        height: 60,
        borderRadius: Radius.xl,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
        elevation: 10,
    },
    logoX: { fontSize: 30, fontWeight: Typography.black, color: Colors.textInverse },
    title: {
        fontSize: Typography['2xl'],
        fontWeight: Typography.bold,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    subtitle: { fontSize: Typography.sm, color: Colors.textSecondary },

    form: {
        backgroundColor: Colors.backgroundCard,
        borderRadius: Radius['2xl'],
        padding: Spacing.xl,
        borderWidth: 1,
        borderColor: Colors.border,
        marginBottom: Spacing.xl,
    },
    fieldGroup: { marginBottom: Spacing.md },
    fieldLabel: {
        fontSize: Typography.sm,
        fontWeight: Typography.semibold,
        color: Colors.textSecondary,
        marginBottom: Spacing.xs,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.backgroundElevated,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.md,
        height: 50,
    },
    inputFocused: { borderColor: Colors.primary },
    inputIcon: { marginRight: Spacing.sm },
    input: { flex: 1, color: Colors.textPrimary, fontSize: Typography.base },
    eyeButton: { padding: Spacing.xs },

    // Planos
    planSection: { marginBottom: Spacing.xl },
    planTitle: {
        fontSize: Typography.lg,
        fontWeight: Typography.bold,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    planSubtitle: {
        fontSize: Typography.sm,
        color: Colors.textSecondary,
        marginBottom: Spacing.md,
    },
    planCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.backgroundCard,
        borderRadius: Radius.lg,
        padding: Spacing.base,
        borderWidth: 1,
        borderColor: Colors.border,
        marginBottom: Spacing.sm,
    },
    planCardSelected: {
        backgroundColor: Colors.backgroundElevated,
    },
    planCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    planRadio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: Colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    planRadioInner: { width: 10, height: 10, borderRadius: 5 },
    planName: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.textPrimary },
    planDescription: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 2 },
    planPrice: { fontSize: Typography.base, fontWeight: Typography.bold },

    createButton: { marginBottom: Spacing.md },
    terms: { fontSize: Typography.xs, color: Colors.textMuted, textAlign: 'center', marginBottom: Spacing.md, lineHeight: 18 },
    loginLink: { alignItems: 'center' },
    loginText: { fontSize: Typography.sm, color: Colors.textSecondary },
});
