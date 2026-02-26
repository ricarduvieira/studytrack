import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

// Inicializa a conexão com o banco de forma síncrona/assíncrona dependendo da versão do expo-sqlite
let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async () => {
    try {
        if (Platform.OS === 'web') {
            console.log('Banco de dados SQLite não suportado na Web nativamente. Usando mock.');
            return null;
        }

        console.log('[DEBUG] Mobile: Tentando abrir o banco de dados studytrack.db ...');
        db = await SQLite.openDatabaseAsync('studytrack.db');

        // Cria a tabela de sessões se não existir
        console.log('[DEBUG] Mobile: Banco aberto. Tentando criar tabela sessions ...');
        await db.execAsync(`
      CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        url TEXT NOT NULL,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        durationSeconds INTEGER NOT NULL,
        date TEXT NOT NULL
      );
    `);

        console.log('Banco de dados inicializado com sucesso.');
        return db;
    } catch (error) {
        console.error('[CRITICAL] Erro ao inicializar banco de dados no Celular:', error);
        // Na falha (ex: versão do Expo incompatível), deixamos passar p/ não travar o app
        return null;
    }
};

export const saveSession = async (
    url: string,
    title: string,
    category: string,
    durationSeconds: number
) => {
    if (!db) return;

    try {
        const today = new Date().toISOString().split('T')[0]; // Formato YYYY-MM-DD

        await db.runAsync(
            `INSERT INTO sessions (url, title, category, durationSeconds, date) VALUES (?, ?, ?, ?, ?)`,
            [url, title, category, durationSeconds, today]
        );

        console.log(`Sessão salva: ${title} (${durationSeconds}s) - ${category}`);
    } catch (error) {
        console.error('Erro ao salvar sessão:', error);
    }
};

export const getHistory = async () => {
    if (!db) return [];

    try {
        const allRows = await db.getAllAsync('SELECT * FROM sessions ORDER BY id DESC');
        return allRows;
    } catch (error) {
        console.error('Erro ao buscar histórico:', error);
        return [];
    }
};

export const getWeeklySummary = async () => {
    if (!db) return [];

    try {
        const allRows = await db.getAllAsync('SELECT category, durationSeconds as duration FROM sessions');

        const summary: Record<string, number> = {};
        allRows.forEach((row: any) => {
            if (!summary[row.category]) summary[row.category] = 0;
            summary[row.category] += row.duration;
        });

        return Object.keys(summary).map(key => ({
            name: key,
            seconds: summary[key]
        }));

    } catch (error) {
        console.error('Erro ao buscar resumo:', error);
        return [];
    }
};
