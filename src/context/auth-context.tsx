import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signInAnonymously,
    signInWithEmailAndPassword,
    signOut,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../../firebaseConfig';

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
            await setDoc(doc(db, 'users', user.uid), {
                id: user.uid,
                householdIDs: [],
                name: username,
                email: email,
            });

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
