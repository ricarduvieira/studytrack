# 📚 StudyTrack (MVP)

Um Hub Mobile focado em estudantes, projetado para contabilizar automaticamente o tempo gasto em diferentes assuntos de estudo. O app atua como um navegador interno, categorizando conteúdos através de Inteligência Artificial para garantir métricas de estudo precisas.

## 🌟 Funcionalidades Principais

- **Navegador Embutido (WebView):** Acesse plataformas de curso, YouTube ou artigos diretamente pelo aplicativo.
- **Categorização Automática com IA:** O app utiliza a API do **Google Gemini** para ler o título e o contexto da página acessada, classificando automaticamente seu estudo em categorias (Ex: *Programação, Inglês, Design*).
- **Cronômetro Inteligente:** Contabiliza o tempo ativo de visualização. Se o app for minimizado, o tempo é automaticamente pausado.
- **Dashboard e Histórico Local:** Acompanhe o seu progresso através de um gráfico semanal intuitivo. Todos os dados são salvos offline de forma segura com `SQLite`.

## 🚀 Tecnologias Utilizadas

Este projeto foi construído rapidamente utilizando um ecossistema Javascript moderno focado no desenvolvimento cross-platform (Android & iOS).

- **React Native** com **Expo**
- **React Navigation** (Navegação baseada em Bottom Tabs e Stack)
- **Expo SQLite** (Armazenamento offline)
- **React Native WebView** (Hub de visualização de conteúdo)
- **Google Generative AI SDK** (Integração Gemini)
- **React Native Chart Kit** (Visualização de dados)

---

## 🛠️ Como Executar na sua Máquina

### 1. Pré-requisitos
- Ter o **Node.js** instalado.
- Ter o aplicativo **Expo Go** instalado no seu smartphone (disponível na Google Play e App Store).

### 2. Instalação
Clone este repositório (ou acesse a pasta) e instale as dependências:

```bash
cd studytrack-mvp
npm install
```

### 3. Configurando a Chave da API (Gemini)
Para a categorização com Inteligência Artificial funcionar corretamente:
1. Vá até o arquivo `src/services/geminiService.ts`
2. Substitua a constante `API_KEY` por uma chave real gerada no [Google AI Studio](https://aistudio.google.com/).
*(Nota: Para fins de teste/MVP, se nenhuma chave for identificada, o aplicativo usará um sistema mockado baseado em palavras-chave no título da página).*

### 4. Rodando o App
Inicie o servidor de desenvolvimento do Expo:

```bash
npm start
```
- Um **QR Code** será exibido no seu terminal.
- Acesse o aplicativo **Expo Go** no seu celular, aponte a câmera para o QR Code (ou clique em "Scan QR Code") e o aplicativo será construído e aberto em segundos no seu celular via rede local de Wi-Fi.

---
*Projeto MVP criado para mensurar tempo qualificado de estudo focado em conteúdos específicos da internet.*
