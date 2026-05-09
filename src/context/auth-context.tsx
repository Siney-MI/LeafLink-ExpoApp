import {
    onAuthStateChanged,
    signInAnonymously,
    signInWithEmailAndPassword,
    signOut,
} from 'firebase/auth';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../../firebaseConfig';

const AuthContext = createContext<any>(null); // erstellt einen speicherplatz für die login-daten auf den die ganze app zugreifen kann.

export const AuthProvider = ({ children }: any) => {
    const [user, setUser] = useState<any>(null); // useState speichert die daten temporär in komponente
    const [loading, setLoading] = useState(true); //

    const login = (email: any, pass: any) =>
        signInWithEmailAndPassword(auth, email, pass); // Login mit Username und Passwort
    const guest = () => signInAnonymously(auth); // login mit Gast-Account
    const logout = () => signOut(auth); // logout für alle accounts

    useEffect(() => {
        return onAuthStateChanged(auth, (u) => {
            // überwacht login und logout
            setUser(u);
            setLoading(false);
        });
    }, [auth]);

    return (
        <AuthContext.Provider value={{ user, loading, login, guest, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext); // useAuth um in jedem screen auf login status zugreifen
