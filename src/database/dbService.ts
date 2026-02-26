import * as SQLite from 'expo-sqlite';

// Inicializa a conexão com o banco de forma síncrona/assíncrona dependendo da versão do expo-sqlite
// Nas versões mais recentes (14+), openDatabaseSync é o padrão
let db: SQLite.SQLiteDatabase;

export const initDatabase = async () => {
    try {
        db = await SQLite.openDatabaseAsync('studytrack.db');

        // Cria a tabela de sessões se não existir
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
    } catch (error) {
        console.error('Erro ao inicializar banco de dados:', error);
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
