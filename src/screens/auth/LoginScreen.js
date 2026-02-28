// Tela de Login — Método X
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
import { loginUser } from '../../services/authService';
import { Button } from '../../components/common';

export default function LoginScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [focusedField, setFocusedField] = useState(null);

    const handleLogin = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Atenção', 'Por favor, preencha todos os campos.');
            return;
        }

        setLoading(true);
        try {
            const result = await loginUser({ email: email.trim(), password });
            if (!result.success) {
                Alert.alert('Erro ao entrar', 'E-mail ou senha inválidos. Verifique e tente novamente.');
            }
            // Navegação é tratada pelo AuthContext automaticamente
        } catch (error) {
            Alert.alert('Erro', 'Não foi possível fazer login. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

            {/* Background com gradiente sutil */}
            <LinearGradient
                colors={['#0A0A0A', '#0F1A0F', '#0A0A0A']}
                style={StyleSheet.absoluteFillObject}
            />

            {/* Círculo decorativo verde neon no topo */}
            <View style={styles.glowCircle} />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Logo */}
                    <View style={styles.logoContainer}>
                        <LinearGradient
                            colors={Colors.gradientPrimary}
                            style={styles.logoIcon}
                        >
                            <Text style={styles.logoX}>X</Text>
                        </LinearGradient>
                        <Text style={styles.logoText}>MÉTODO X</Text>
                        <Text style={styles.logoTagline}>Plataforma para Personal Trainers</Text>
                    </View>

                    {/* Formulário */}
                    <View style={styles.form}>
                        <Text style={styles.formTitle}>Bem-vindo de volta</Text>
                        <Text style={styles.formSubtitle}>Entre na sua conta para continuar</Text>

                        {/* Campo Email */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>E-mail</Text>
                            <View style={[
                                styles.inputWrapper,
                                focusedField === 'email' && styles.inputFocused,
                            ]}>
                                <Ionicons
                                    name="mail-outline"
                                    size={18}
                                    color={focusedField === 'email' ? Colors.primary : Colors.textMuted}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    placeholder="seu@email.com"
                                    placeholderTextColor={Colors.textMuted}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    onFocus={() => setFocusedField('email')}
                                    onBlur={() => setFocusedField(null)}
                                />
                            </View>
                        </View>

                        {/* Campo Senha */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Senha</Text>
                            <View style={[
                                styles.inputWrapper,
                                focusedField === 'password' && styles.inputFocused,
                            ]}>
                                <Ionicons
                                    name="lock-closed-outline"
                                    size={18}
                                    color={focusedField === 'password' ? Colors.primary : Colors.textMuted}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={[styles.input, { flex: 1 }]}
                                    placeholder="••••••••"
                                    placeholderTextColor={Colors.textMuted}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    onFocus={() => setFocusedField('password')}
                                    onBlur={() => setFocusedField(null)}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowPassword(!showPassword)}
                                    style={styles.eyeButton}
                                >
                                    <Ionicons
                                        name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                                        size={18}
                                        color={Colors.textMuted}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Esqueci a senha */}
                        <TouchableOpacity
                            onPress={() => navigation.navigate('ForgotPassword')}
                            style={styles.forgotPassword}
                        >
                            <Text style={styles.forgotPasswordText}>Esqueceu a senha?</Text>
                        </TouchableOpacity>

                        {/* Botão Entrar */}
                        <Button
                            title="Entrar"
                            onPress={handleLogin}
                            loading={loading}
                            style={styles.loginButton}
                        />

                        {/* Divisor */}
                        <View style={styles.dividerRow}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>ou</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* Cadastro */}
                        <TouchableOpacity
                            onPress={() => navigation.navigate('Register')}
                            style={styles.registerLink}
                        >
                            <Text style={styles.registerText}>
                                Não tem conta?{' '}
                                <Text style={styles.registerTextBold}>Cadastre-se grátis</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Footer */}
                    <Text style={styles.footer}>
                        © 2025 Método X · Todos os direitos reservados
                    </Text>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    glowCircle: {
        position: 'absolute',
        top: -80,
        alignSelf: 'center',
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: Colors.primary,
        opacity: 0.05,
    },
    keyboardView: { flex: 1 },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing['2xl'],
        paddingTop: 80,
        paddingBottom: Spacing['2xl'],
    },

    // Logo
    logoContainer: { alignItems: 'center', marginBottom: Spacing['3xl'] },
    logoIcon: {
        width: 72,
        height: 72,
        borderRadius: Radius.xl,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 12,
    },
    logoX: {
        fontSize: 38,
        fontWeight: Typography.black,
        color: Colors.textInverse,
        letterSpacing: -1,
    },
    logoText: {
        fontSize: Typography.xl,
        fontWeight: Typography.black,
        color: Colors.textPrimary,
        letterSpacing: 4,
    },
    logoTagline: {
        fontSize: Typography.sm,
        color: Colors.textMuted,
        marginTop: 4,
        letterSpacing: 0.5,
    },

    // Formulário
    form: {
        backgroundColor: Colors.backgroundCard,
        borderRadius: Radius['2xl'],
        padding: Spacing['2xl'],
        borderWidth: 1,
        borderColor: Colors.border,
    },
    formTitle: {
        fontSize: Typography['2xl'],
        fontWeight: Typography.bold,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    formSubtitle: {
        fontSize: Typography.sm,
        color: Colors.textSecondary,
        marginBottom: Spacing.xl,
    },

    // Campos
    fieldGroup: { marginBottom: Spacing.base },
    fieldLabel: {
        fontSize: Typography.sm,
        fontWeight: Typography.semibold,
        color: Colors.textSecondary,
        marginBottom: Spacing.xs,
        letterSpacing: 0.3,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.backgroundElevated,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.md,
        height: 52,
    },
    inputFocused: {
        borderColor: Colors.primary,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    inputIcon: { marginRight: Spacing.sm },
    input: {
        flex: 1,
        color: Colors.textPrimary,
        fontSize: Typography.base,
        height: '100%',
    },
    eyeButton: { padding: Spacing.xs },

    // Forgot Password
    forgotPassword: { alignSelf: 'flex-end', marginBottom: Spacing.xl },
    forgotPasswordText: {
        fontSize: Typography.sm,
        color: Colors.primary,
        fontWeight: Typography.medium,
    },

    loginButton: { marginBottom: Spacing.lg },

    // Divisor
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.border,
    },
    dividerText: {
        marginHorizontal: Spacing.sm,
        color: Colors.textMuted,
        fontSize: Typography.sm,
    },

    // Cadastro
    registerLink: { alignItems: 'center' },
    registerText: {
        fontSize: Typography.sm,
        color: Colors.textSecondary,
    },
    registerTextBold: {
        color: Colors.primary,
        fontWeight: Typography.semibold,
    },

    // Footer
    footer: {
        textAlign: 'center',
        color: Colors.textMuted,
        fontSize: Typography.xs,
        marginTop: Spacing.xl,
    },
});
