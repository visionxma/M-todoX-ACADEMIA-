// Serviço de autenticação do Método X
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail,
    updateProfile,
} from 'firebase/auth';
import {
    doc,
    setDoc,
    getDoc,
    updateDoc,
    serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './firebase';

// ============ CADASTRO ============
export const registerUser = async ({ email, password, name, role = 'personal' }) => {
    try {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        const user = credential.user;

        // Atualiza nome de exibição
        await updateProfile(user, { displayName: name });

        // Cria documento do usuário no Firestore
        await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            name,
            email,
            role, // 'admin' | 'personal' | 'aluno'
            plan: role === 'personal' ? 'basic' : null,
            status: 'active',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });

        return { success: true, user };
    } catch (error) {
        return { success: false, error: error.message };
    }
};

// ============ LOGIN ============
export const loginUser = async ({ email, password }) => {
    try {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        const user = credential.user;

        // Busca dados adicionais do Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (!userDoc.exists()) {
            throw new Error('Usuário não encontrado na plataforma.');
        }

        return { success: true, user, userData: userDoc.data() };
    } catch (error) {
        return { success: false, error: error.message };
    }
};

// ============ LOGOUT ============
export const logoutUser = async () => {
    try {
        await signOut(auth);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
};

// ============ RECUPERAÇÃO DE SENHA ============
export const resetPassword = async (email) => {
    try {
        await sendPasswordResetEmail(auth, email);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
};

// ============ BUSCAR DADOS DO USUÁRIO ============
export const fetchUserData = async (uid) => {
    try {
        const userDoc = await getDoc(doc(db, 'users', uid));
        if (userDoc.exists()) {
            return { success: true, data: userDoc.data() };
        }
        return { success: false, error: 'Usuário não encontrado.' };
    } catch (error) {
        return { success: false, error: error.message };
    }
};

// ============ ATUALIZAR PERFIL ============
export const updateUserProfile = async (uid, updates) => {
    try {
        await updateDoc(doc(db, 'users', uid), {
            ...updates,
            updatedAt: serverTimestamp(),
        });
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
};
