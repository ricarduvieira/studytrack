import { useState, useRef, useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { saveSession } from '../database/dbService';

interface SessionData {
    url: string;
    title: string;
    category?: string;
}

export function useSessionTimer() {
    const [session, setSession] = useState<SessionData | null>(null);
    const [secondsElapsed, setSecondsElapsed] = useState(0);
    const [isActive, setIsActive] = useState(false);

    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const appState = useRef(AppState.currentState);

    // Inicia uma nova sessão
    const startSession = (data: SessionData) => {
        setSession(data);
        setSecondsElapsed(0);
        setIsActive(true);
    };

    // Finaliza a sessão atual salva o log no banco
    const endSession = (finalCategory?: string) => {
        if (session && secondsElapsed > 0) {
            const saveCategory = finalCategory || session.category || 'Geral';
            console.log('Sessão Finalizada! Salvando...', { ...session, secondsElapsed, category: saveCategory });
            saveSession(
                session.url,
                session.title,
                saveCategory,
                secondsElapsed
            );
        }

        setIsActive(false);
        setSession(null);
        setSecondsElapsed(0);
    };

    // Gerencia o tick do relógio
    useEffect(() => {
        if (isActive) {
            timerRef.current = setInterval(() => {
                setSecondsElapsed((prev) => prev + 1);
            }, 1000);
        } else if (!isActive && timerRef.current) {
            clearInterval(timerRef.current);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isActive]);

    // Pausa/Resume o timer se o usuário sair do aplicativo e voltar
    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
            if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
                // App voltou pro primeiro plano - Retoma o timer se tiver sessão
                if (session) setIsActive(true);
            } else if (nextAppState.match(/inactive|background/)) {
                // App foi pro background
                setIsActive(false);
            }
            appState.current = nextAppState;
        });

        return () => {
            subscription.remove();
        };
    }, [session]);

    return {
        session,
        secondsElapsed,
        isActive,
        startSession,
        endSession
    };
}
