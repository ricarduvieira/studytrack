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

export const getTopVisitedSites = async (limit = 5) => {
    if (!db) return [];

    try {
        const allRows = await db.getAllAsync('SELECT url, title, durationSeconds as duration FROM sessions');

        const domainMap: Record<string, { url: string, title: string, duration: number, count: number }> = {};

        allRows.forEach((row: any) => {
            try {
                let domain = row.url;
                if (domain.indexOf("://") > -1) {
                    domain = domain.split('/')[2];
                } else {
                    domain = domain.split('/')[0];
                }
                domain = domain.split(':')[0];
                domain = domain.split('?')[0];
                if (domain.startsWith("www.")) {
                    domain = domain.substring(4);
                }

                if (!domainMap[domain]) {
                    domainMap[domain] = { url: row.url, title: row.title, duration: 0, count: 0 };
                }
                domainMap[domain].duration += row.duration;
                domainMap[domain].count += 1;

                // Keep the shortest url for the base domain
                if (row.url.length < domainMap[domain].url.length) {
                    domainMap[domain].url = row.url;
                    domainMap[domain].title = row.title;
                }
            } catch (e) {
                // fall back gracefully
            }
        });

        const sorted = Object.keys(domainMap).map(domain => ({
            domain,
            url: domainMap[domain].url,
            title: domainMap[domain].title,
            duration: domainMap[domain].duration,
            count: domainMap[domain].count
        })).sort((a, b) => b.count - a.count); // sort by frequency

        return sorted.slice(0, limit);

    } catch (error) {
        console.error('Erro ao buscar top sites:', error);
        return [];
    }
};

