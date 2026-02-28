// Componentes comuns reutilizáveis do Método X
import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../../constants/colors';
import { Typography, Spacing, Radius } from '../../constants/theme';

// ============ BUTTON ============
export const Button = ({
    title,
    onPress,
    variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost'
    size = 'md',          // 'sm' | 'md' | 'lg'
    loading = false,
    disabled = false,
    style,
    textStyle,
    icon,
}) => {
    const isDisabled = disabled || loading;

    if (variant === 'primary') {
        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={isDisabled}
                activeOpacity={0.85}
                style={[styles.buttonBase, styles[`button_${size}`], style]}
            >
                <LinearGradient
                    colors={isDisabled ? ['#2A2A2A', '#2A2A2A'] : Colors.gradientPrimary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradientFill}
                >
                    {loading ? (
                        <ActivityIndicator color={Colors.textInverse} size="small" />
                    ) : (
                        <View style={styles.buttonContent}>
                            {icon && <View style={styles.buttonIcon}>{icon}</View>}
                            <Text style={[styles.buttonTextPrimary, styles[`buttonText_${size}`], textStyle]}>
                                {title}
                            </Text>
                        </View>
                    )}
                </LinearGradient>
            </TouchableOpacity>
        );
    }

    const variantStyles = {
        secondary: {
            bg: Colors.backgroundElevated,
            border: Colors.border,
            text: Colors.textPrimary,
        },
        outline: {
            bg: 'transparent',
            border: Colors.primary,
            text: Colors.primary,
        },
        ghost: {
            bg: 'transparent',
            border: 'transparent',
            text: Colors.textSecondary,
        },
    };

    const vs = variantStyles[variant] || variantStyles.secondary;

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={isDisabled}
            activeOpacity={0.75}
            style={[
                styles.buttonBase,
                styles[`button_${size}`],
                {
                    backgroundColor: isDisabled ? '#1A1A1A' : vs.bg,
                    borderWidth: vs.border !== 'transparent' ? 1 : 0,
                    borderColor: vs.border,
                    overflow: 'hidden',
                    borderRadius: Radius.lg,
                },
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator color={Colors.primary} size="small" />
            ) : (
                <View style={styles.buttonContent}>
                    {icon && <View style={styles.buttonIcon}>{icon}</View>}
                    <Text style={[{ color: isDisabled ? Colors.textMuted : vs.text }, styles[`buttonText_${size}`], textStyle]}>
                        {title}
                    </Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

// ============ CARD ============
export const Card = ({ children, style, onPress, elevated = false }) => {
    const Container = onPress ? TouchableOpacity : View;
    return (
        <Container
            onPress={onPress}
            activeOpacity={0.9}
            style={[
                styles.card,
                elevated && styles.cardElevated,
                style,
            ]}
        >
            {children}
        </Container>
    );
};

// ============ BADGE ============
export const Badge = ({ label, color = Colors.primary, textColor = Colors.textInverse, style }) => (
    <View style={[styles.badge, { backgroundColor: color + '20', borderColor: color + '50', borderWidth: 1 }, style]}>
        <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
);

// ============ METRIC CARD ============
export const MetricCard = ({ label, value, unit, icon, color = Colors.primary, style }) => (
    <Card style={[styles.metricCard, style]}>
        <View style={[styles.metricIcon, { backgroundColor: color + '15' }]}>
            <Text style={{ fontSize: 20 }}>{icon}</Text>
        </View>
        <Text style={styles.metricValue}>
            {value}
            {unit && <Text style={styles.metricUnit}> {unit}</Text>}
        </Text>
        <Text style={styles.metricLabel}>{label}</Text>
    </Card>
);

// ============ SECTION HEADER ============
export const SectionHeader = ({ title, action, actionLabel }) => (
    <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {action && (
            <TouchableOpacity onPress={action}>
                <Text style={styles.sectionAction}>{actionLabel || 'Ver todos'}</Text>
            </TouchableOpacity>
        )}
    </View>
);

// ============ EMPTY STATE ============
export const EmptyState = ({ icon, title, message, action, actionLabel }) => (
    <View style={styles.emptyState}>
        <Text style={styles.emptyIcon}>{icon || '📭'}</Text>
        <Text style={styles.emptyTitle}>{title}</Text>
        {message && <Text style={styles.emptyMessage}>{message}</Text>}
        {action && (
            <Button
                title={actionLabel || 'Começar'}
                onPress={action}
                style={{ marginTop: Spacing.lg }}
            />
        )}
    </View>
);

// ============ DIVIDER ============
export const Divider = ({ style }) => <View style={[styles.divider, style]} />;

const styles = StyleSheet.create({
    // Button base
    buttonBase: {
        borderRadius: Radius.lg,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
    },
    gradientFill: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.xl,
    },
    buttonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonIcon: { marginRight: Spacing.sm },
    buttonTextPrimary: {
        color: Colors.textInverse,
        fontWeight: Typography.bold,
        letterSpacing: 0.5,
    },
    // Sizes
    button_sm: { minHeight: 38 },
    button_md: { minHeight: 50 },
    button_lg: { minHeight: 58 },
    buttonText_sm: { fontSize: Typography.sm },
    buttonText_md: { fontSize: Typography.base, fontWeight: Typography.semibold },
    buttonText_lg: { fontSize: Typography.md, fontWeight: Typography.bold },

    // Card
    card: {
        backgroundColor: Colors.backgroundCard,
        borderRadius: Radius.xl,
        padding: Spacing.base,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    cardElevated: {
        backgroundColor: Colors.backgroundElevated,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 6,
    },

    // Badge
    badge: {
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 3,
        alignSelf: 'flex-start',
    },
    badgeText: {
        fontSize: Typography.xs,
        fontWeight: Typography.semibold,
        letterSpacing: 0.3,
    },

    // Metric Card
    metricCard: {
        alignItems: 'center',
        padding: Spacing.base,
        flex: 1,
    },
    metricIcon: {
        width: 44,
        height: 44,
        borderRadius: Radius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.sm,
    },
    metricValue: {
        fontSize: Typography['2xl'],
        fontWeight: Typography.black,
        color: Colors.textPrimary,
        lineHeight: 30,
    },
    metricUnit: {
        fontSize: Typography.sm,
        color: Colors.textSecondary,
        fontWeight: Typography.medium,
    },
    metricLabel: {
        fontSize: Typography.xs,
        color: Colors.textMuted,
        marginTop: 2,
        textAlign: 'center',
    },

    // Section Header
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.md,
    },
    sectionTitle: {
        fontSize: Typography.md,
        fontWeight: Typography.bold,
        color: Colors.textPrimary,
        letterSpacing: 0.3,
    },
    sectionAction: {
        fontSize: Typography.sm,
        color: Colors.primary,
        fontWeight: Typography.semibold,
    },

    // Empty State
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing['4xl'],
        paddingHorizontal: Spacing['2xl'],
    },
    emptyIcon: { fontSize: 48, marginBottom: Spacing.base },
    emptyTitle: {
        fontSize: Typography.lg,
        fontWeight: Typography.bold,
        color: Colors.textPrimary,
        textAlign: 'center',
        marginBottom: Spacing.sm,
    },
    emptyMessage: {
        fontSize: Typography.base,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },

    // Divider
    divider: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: Spacing.md,
    },
});
