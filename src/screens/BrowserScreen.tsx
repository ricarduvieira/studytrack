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
        const title = document.title;
        const metaDescription = document.querySelector('meta[name="description"]')?.content || '';
        // Pegamos o comecinho do body para o Gemini ter contexto caso não tenha description
        const textContent = document.body.innerText.substring(0, 300); 
        
        window.ReactNativeWebView.postMessage(JSON.stringify({ 
          type: 'PAGE_INFO', 
          payload: { title, metaDescription, textContent, url: window.location.href } 
        }));
      };
      
      // Envia a info assim que a página carregar
      window.onload = getInfo;
      // Garante que tentamos enviar mesmo se onload falhar
      setTimeout(getInfo, 2000);
    })();
    true;
  `;

    const handleMessage = (event: any) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'PAGE_INFO') {
                console.log('Dados Extraídos da Página para a IA:', data.payload);
                setPageTitle(data.payload.title || title);
                setCurrentUrl(data.payload.url);

                // TODO: Enviar data.payload para o serviço do Gemini aqui
                // TODO: Iniciar o contador de tempo da sessão!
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
                <View style={styles.loader}>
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
