import { GoogleGenerativeAI } from '@google/generative-ai';

// IMPORTANTE: Para MVP usaremos uma chave exposta aqui, 
// no mundo real seria no App.js ou enviada p/ um Backend Seguro.
// Substitua pela sua chave GEMINI real ao testar
const API_KEY = 'SUA_CHAVE_API_MOCKADA_DO_GEMINI_AQUI';

export async function categorizeStudySession(title: string, content: string): Promise<string> {
    if (!API_KEY || API_KEY.includes('SUA_CHAVE')) {
        // Fallback/Mock para ambiente de desenvolvimento se não houver chave real
        console.warn('API Key do Gemini não configurada. Usando mock local.');
        if (title.toLowerCase().includes('react') || title.toLowerCase().includes('python')) return 'Programação';
        if (title.toLowerCase().includes('english') || title.toLowerCase().includes('duolingo')) return 'Inglês';
        return 'Geral';
    }

    try {
        const genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `Você é um assistente de categorias de estudo.
Baseado no título e num breve resumo do texto de uma página web, 
escolha a melhor categoria DENTRO as opções que o usuário estuda. 
Responda APENAS com o nome da categoria, sem mais nenhum texto.

Categorias disponíveis: Programação, Inglês, Design, Geral.
Título da página: "${title}"
Conteúdo/Descrição: "${content.substring(0, 300)}"
`;

        // A chamada à API pode demorar alguns segundos
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        return text.trim() || 'Geral';

    } catch (error) {
        console.error('Erro na categorização do Gemini:', error);
        return 'Geral';
    }
}
