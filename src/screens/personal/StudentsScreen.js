// Tela de Gestão de Alunos — Método X
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    StatusBar,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import Colors from '../../constants/colors';
import { Typography, Spacing, Radius } from '../../constants/theme';
import { Card, Badge, EmptyState, Button } from '../../components/common';

export default function StudentsScreen({ navigation }) {
    const { user } = useAuth();
    const [alunos, setAlunos] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all'); // 'all' | 'active' | 'inactive'
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user?.uid) return;

        const q = query(
            collection(db, 'users'),
            where('personalId', '==', user.uid),
            where('role', '==', 'aluno'),
            orderBy('name', 'asc'),
        );

        const unsub = onSnapshot(q, (snap) => {
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setAlunos(data);
            setLoading(false);
        }, (err) => {
            console.log('[Students] Erro:', err);
            setLoading(false);
        });

        return unsub;
    }, [user?.uid]);

    // Aplica filtros de busca e status
    useEffect(() => {
        let result = alunos;
        if (search.trim()) {
            result = result.filter(a =>
                a.name?.toLowerCase().includes(search.toLowerCase()) ||
                a.email?.toLowerCase().includes(search.toLowerCase()),
            );
        }
        if (filter !== 'all') {
            result = result.filter(a => a.status === filter);
        }
        setFiltered(result);
    }, [alunos, search, filter]);

    const getLastActive = (aluno) => {
        if (!aluno.lastActivity) return 'Sem registro';
        const diff = Math.floor((Date.now() - aluno.lastActivity?.toMillis?.()) / (1000 * 60 * 60 * 24));
        if (diff === 0) return 'Hoje';
        if (diff === 1) return 'Ontem';
        return `Há ${diff} dias`;
    };

    const renderAluno = ({ item }) => (
        <Card
            style={styles.alunoCard}
            onPress={() => navigation.navigate('AlunoDetail', { alunoId: item.id })}
        >
            <View style={styles.alunoRow}>
                {/* Avatar */}
                <View style={[styles.avatar, { backgroundColor: item.status === 'active' ? Colors.primaryMuted : Colors.backgroundElevated }]}>
                    <Text style={[styles.avatarText, { color: item.status === 'active' ? Colors.primary : Colors.textMuted }]}>
                        {item.name?.charAt(0)?.toUpperCase() || '?'}
                    </Text>
                </View>

                {/* Info */}
                <View style={styles.alunoInfo}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text style={styles.alunoName} numberOfLines={1}>{item.name}</Text>
                        {item.status !== 'active' && (
                            <Badge label="Inativo" color={Colors.error} />
                        )}
                    </View>
                    <Text style={styles.alunoEmail} numberOfLines={1}>{item.email}</Text>
                    <View style={styles.alunoMeta}>
                        <Ionicons name="time-outline" size={12} color={Colors.textMuted} />
                        <Text style={styles.alunoMetaText}>{getLastActive(item)}</Text>
                        {item.currentWorkout && (
                            <>
                                <View style={styles.metaDot} />
                                <Ionicons name="barbell-outline" size={12} color={Colors.textMuted} />
                                <Text style={styles.alunoMetaText}>{item.currentWorkout}</Text>
                            </>
                        )}
                    </View>
                </View>

                <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </View>
        </Card>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Meus Alunos</Text>
                <Button
                    title="+ Novo"
                    onPress={() => navigation.navigate('AddAluno')}
                    size="sm"
                    style={{ paddingHorizontal: Spacing.md }}
                />
            </View>

            {/* Busca */}
            <View style={styles.searchContainer}>
                <Ionicons name="search-outline" size={18} color={Colors.textMuted} style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Buscar aluno..."
                    placeholderTextColor={Colors.textMuted}
                    value={search}
                    onChangeText={setSearch}
                />
                {search.length > 0 && (
                    <TouchableOpacity onPress={() => setSearch('')}>
                        <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Filtros */}
            <View style={styles.filters}>
                {[
                    { key: 'all', label: `Todos (${alunos.length})` },
                    { key: 'active', label: `Ativos (${alunos.filter(a => a.status === 'active').length})` },
                    { key: 'inactive', label: `Inativos (${alunos.filter(a => a.status === 'inactive').length})` },
                ].map(f => (
                    <TouchableOpacity
                        key={f.key}
                        onPress={() => setFilter(f.key)}
                        style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
                    >
                        <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
                            {f.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Lista */}
            <FlatList
                data={filtered}
                renderItem={renderAluno}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <EmptyState
                        icon="👥"
                        title={search ? 'Nenhum resultado' : 'Nenhum aluno ainda'}
                        message={search
                            ? `Nenhum aluno encontrado para "${search}"`
                            : 'Adicione seu primeiro aluno e comece a escalar sua consultoria!'}
                        action={!search ? () => navigation.navigate('AddAluno') : undefined}
                        actionLabel="Adicionar primeiro aluno"
                    />
                }
            />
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
    headerTitle: {
        fontSize: Typography.lg,
        fontWeight: Typography.bold,
        color: Colors.textPrimary,
        flex: 1,
        textAlign: 'center',
    },

    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.backgroundCard,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        marginHorizontal: Spacing['2xl'],
        marginBottom: Spacing.md,
        paddingHorizontal: Spacing.md,
        height: 46,
    },
    searchIcon: { marginRight: Spacing.sm },
    searchInput: {
        flex: 1,
        color: Colors.textPrimary,
        fontSize: Typography.base,
    },

    filters: {
        flexDirection: 'row',
        paddingHorizontal: Spacing['2xl'],
        gap: Spacing.sm,
        marginBottom: Spacing.md,
    },
    filterChip: {
        paddingHorizontal: Spacing.md,
        paddingVertical: 7,
        borderRadius: Radius.full,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.backgroundCard,
    },
    filterChipActive: {
        backgroundColor: Colors.primaryMuted,
        borderColor: Colors.primaryBorder,
    },
    filterText: { fontSize: Typography.xs, color: Colors.textMuted, fontWeight: Typography.medium },
    filterTextActive: { color: Colors.primary, fontWeight: Typography.semibold },

    list: {
        paddingHorizontal: Spacing['2xl'],
        paddingBottom: Spacing['3xl'],
    },

    alunoCard: { marginBottom: Spacing.sm },
    alunoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: {
        width: 46,
        height: 46,
        borderRadius: 23,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    avatarText: { fontSize: Typography.md, fontWeight: Typography.bold },
    alunoInfo: { flex: 1 },
    alunoName: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.textPrimary },
    alunoEmail: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 2 },
    alunoMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
    alunoMetaText: { fontSize: Typography.xs, color: Colors.textMuted },
    metaDot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: Colors.textMuted,
    },
});
