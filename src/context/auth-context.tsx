import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signInAnonymously,
    signInWithEmailAndPassword,
    signOut,
} from '@react-native-firebase/auth';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../../firebaseConfig';
import { UserService } from '../services/users/userService';

const AuthContext = createContext<any>(null); // erstellt einen speicherplatz für die login-daten auf den die ganze app zugreifen kann.

export const AuthProvider = ({ children }: any) => {
    const [user, setUser] = useState<any>(null); // useState speichert die daten temporär in komponente
    const [loading, setLoading] = useState(true);

    const login = (email: any, pass: any) =>
        signInWithEmailAndPassword(auth, email, pass); // login mit passwort
    const signUp = async (email: any, pass: any, username: string = '') => {
        try {
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                email,
                pass,
            ); // neuen user mit email und passwort erstellen

            const user = userCredential.user;

            await UserService.createUserProfile(user.uid, email, username);

            return userCredential;
        } catch (error) {
            throw error;
        }
    };
    const guest = () => signInAnonymously(auth); // login mit gast-account
    const logout = () => signOut(auth); // logout für alle accounts

    useEffect(() => {
        return onAuthStateChanged(auth, (u) => {
            // überwacht login und logout
            setUser(u);
            setLoading(false);
        });
    }, []);

    return (
        <AuthContext.Provider
            value={{ user, loading, login, signUp, guest, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext); // useAuth um in jedem screen auf login status zugreifen
