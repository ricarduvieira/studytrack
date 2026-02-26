import React, { useRef, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSessionTimer } from '../services/useSessionTimer';
import { categorizeStudySession } from '../services/geminiService';

export default function BrowserScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const { url, title } = route.params as { url: string; title: string };

    const webViewRef = useRef<WebView>(null);
    const [loading, setLoading] = useState(true);
    const [currentUrl, setCurrentUrl] = useState(url);
    const [pageTitle, setPageTitle] = useState(title);

    // Nossos hooks recém criados
    const { startSession, endSession, secondsElapsed, isActive, session } = useSessionTimer();

    // Script injetado para extrair informações (Título, Meta Description, texto visível)
    const injectedJavaScript = `
    (function() {
      const getInfo = () => {
        // Tenta pegar o título real do vídeo no Youtube ou outros sites, senão cai pro genérico
        let title = document.querySelector('h1.title, h1, .title, #title, .slim-video-information-title')?.textContent?.trim();
        if (!title || title.length < 3) title = document.title;
        
        const metaDescription = document.querySelector('meta[name="description"]')?.content || '';
        const textContent = document.body.innerText.substring(0, 400); 
        
        window.ReactNativeWebView.postMessage(JSON.stringify({ 
          type: 'PAGE_INFO', 
          payload: { title, metaDescription, textContent, url: window.location.href } 
        }));
      };
      
      // Primeira Carga (Múltiplas tentativas pra garantir em SPAs atrasados)
      window.onload = getInfo;
      setTimeout(getInfo, 1500);
      setTimeout(getInfo, 4000);

      // Ouvinte para SPAs (Como Youtube) que mudam a URL sem recarregar a tela
      let lastUrl = location.href; 
      new MutationObserver(() => {
        const url = location.href;
        if (url !== lastUrl) {
          lastUrl = url;
          setTimeout(getInfo, 1000); // Aguarda o DOM do Spa renderizar o novo vídeo
        }
      }).observe(document, {subtree: true, childList: true});

    })();
    true;
  `;

    // Estado local para segurar a categoria resolvida
    const [pageCategory, setPageCategory] = useState<string>('Buscando...');

    // Finaliza sessão quando fecha a tela
    useEffect(() => {
        return () => {
            // onUnmount do BrowserScreen chama endSession passando a última categoria descoberta
            // Usamos um callback closure para garatir que temos acesso ao state?
            // Melhor: endSession já tem acesso aos dados iniciais, só precisa do override da category:
            // Como hooks de ref/cleanup no onUnmount capturam state antigo, refatoramos para ref:
        };
    }, []);

    const categoryRef = useRef('Geral');
    useEffect(() => {
        return () => {
            endSession(categoryRef.current);
        };
    }, []); // on unmount


    const handleMessage = async (event: any) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'PAGE_INFO') {
                console.log('Dados Extraídos da Página para a IA:', data.payload);
                setPageTitle(data.payload.title || title);
                setCurrentUrl(data.payload.url);

                // Inicia contador imediatamente
                startSession({
                    url: data.payload.url,
                    title: data.payload.title || title,
                });

                // Tenta categorizar em background com Gemini
                setPageCategory('Analisando...');
                const cat = await categorizeStudySession(
                    data.payload.title || title,
                    `${data.payload.metaDescription} ${data.payload.textContent}`
                );

                console.log('Categoria descoberta pelo Gemini:', cat);
                categoryRef.current = cat;
                setPageCategory(cat);
            }
        } catch (e) {
            console.error('Erro ao parsear mensagem do webview', e);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
                    <Text style={styles.headerBtnText}>Fechar</Text>
                </TouchableOpacity>
                <View style={styles.titleContainer}>
                    <Text style={styles.headerTitle} numberOfLines={1}>{pageTitle}</Text>
                    <Text style={styles.headerUrl} numberOfLines={1}>{currentUrl}</Text>
                </View>
            </View>

            {loading && (
                <View style={styles.loader} pointerEvents="none">
                    <ActivityIndicator size="large" color="#007AFF" />
                </View>
            )}

            <WebView
                ref={webViewRef}
                source={{ uri: url }}
                style={styles.webview}
                onLoadStart={() => setLoading(true)}
                onLoadEnd={() => setLoading(false)}
                injectedJavaScript={injectedJavaScript}
                onMessage={handleMessage}
                allowsBackForwardNavigationGestures
                javaScriptEnabled={true}
                domStorageEnabled={true}
                allowsInlineMediaPlayback={true}
                mediaPlaybackRequiresUserAction={false}
                mixedContentMode="always"
                onNavigationStateChange={(navState) => {
                    setCurrentUrl(navState.url);
                    if (!navState.loading) setLoading(false);
                }}
            />

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 50, // Ajuste para SafeArea no iOS/Android
        paddingBottom: 10,
        backgroundColor: '#f8f8f8',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
        paddingHorizontal: 15,
    },
    headerBtn: {
        marginRight: 15,
    },
    headerBtnText: {
        color: '#007AFF',
        fontSize: 16,
        fontWeight: '600',
    },
    titleContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    headerUrl: {
        fontSize: 12,
        color: '#888',
        marginTop: 2,
    },
    webview: {
        flex: 1,
    },
    loader: {
        position: 'absolute',
        top: 100,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
        backgroundColor: 'rgba(255,255,255,0.7)',
    }
});
