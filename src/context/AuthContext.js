// Contexto de autenticação global do Método X
import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';
import { fetchUserData } from '../services/authService';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);         // Firebase Auth user
    const [userData, setUserData] = useState(null); // Firestore user data (role, plan, etc.)
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Listener do Firebase Auth — monitora estado de autenticação em tempo real
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser);
                // Busca dados extras (role, plan) do Firestore
                const result = await fetchUserData(firebaseUser.uid);
                if (result.success) {
                    setUserData(result.data);
                }
            } else {
                setUser(null);
                setUserData(null);
            }
            setLoading(false);
        });

        return unsubscribe; // Cleanup ao desmontar
    }, []);

    // Atualiza local após editar perfil
    const refreshUserData = async () => {
        if (user) {
            const result = await fetchUserData(user.uid);
            if (result.success) setUserData(result.data);
        }
    };

    const value = {
        user,
        userData,
        loading,
        refreshUserData,
        isAdmin: userData?.role === 'admin',
        isPersonal: userData?.role === 'personal',
        isAluno: userData?.role === 'aluno',
        plan: userData?.plan,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Hook para uso simplificado do contexto
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth deve ser usado dentro de AuthProvider');
    }
    return context;
};
