import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, TextInput, Image } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { useFocusEffect } from '@react-navigation/native';
import { getWeeklySummary, getTopVisitedSites } from '../database/dbService';
import { AntDesign } from '@expo/vector-icons';

const screenWidth = Dimensions.get('window').width;
const COLORS = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'];

export default function HomeScreen({ navigation }: any) {
    const [chartData, setChartData] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [topSites, setTopSites] = useState<any[]>([]);

    useFocusEffect(
        useCallback(() => {
            const loadDashboard = async () => {
                const data = await getWeeklySummary();

                const formattedData = data.map((item, index) => ({
                    name: item.name,
                    population: Math.round(item.seconds / 60),
                    color: COLORS[index % COLORS.length],
                    legendFontColor: '#7F7F7F',
                    legendFontSize: 13,
                })).filter(item => item.population > 0);

                setChartData(formattedData);

                // Carregar sites mais visitados
                const sites = await getTopVisitedSites(5);
                const defaultSites = [
                    { domain: 'youtube.com', url: 'https://www.youtube.com', title: 'YouTube', duration: 0, count: 0 },
                    { domain: 'duolingo.com', url: 'https://www.duolingo.com', title: 'Duolingo', duration: 0, count: 0 },
                    { domain: 'hotmart.com', url: 'https://www.hotmart.com', title: 'Hotmart', duration: 0, count: 0 },
                    { domain: 'udemy.com', url: 'https://www.udemy.com', title: 'Udemy', duration: 0, count: 0 },
                    { domain: 'chatgpt.com', url: 'https://chatgpt.com', title: 'ChatGPT', duration: 0, count: 0 },
                ];

                const finalSites = [...sites];
                for (const ds of defaultSites) {
                    if (finalSites.length >= 5) break;
                    if (!finalSites.find(s => s.domain.includes(ds.domain))) {
                        finalSites.push(ds);
                    }
                }
                setTopSites(finalSites);
            };
            loadDashboard();
        }, [])
    );

    const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

    const handleImageError = (domain: string) => {
        setImageErrors(prev => ({ ...prev, [domain]: true }));
    };

    const getAppIconProps = (domain: string) => {
        const d = domain.toLowerCase();

        // Genérico (primeira letra do domínio) para quando o favicon falhar gravemente
        const initial = domain.replace('www.', '').charAt(0).toUpperCase() || '?';
        return {
            bgColor: '#ffffff', // Fundo branco é melhor para a maioria dos favicons com canal alpha
            fallbackBgColor: '#4A90E2',
            isText: true,
            text: initial,
            textColor: '#fff',
            fontSize: 28,
            faviconUrl: `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
        };
    };

    const handleSearch = () => {
        if (searchQuery.trim()) {
            const url = `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`;
            navigation.navigate('Browser', { url, title: `Pesquisa: ${searchQuery}` });
        }
    };

    return (
        <View style={styles.container}>
            {/* Barra de Pesquisa */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <AntDesign name="google" size={24} color="#fff" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Pesquisar"
                        placeholderTextColor="#a0a0a0"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onSubmitEditing={handleSearch}
                        returnKeyType="search"
                    />
                </View>
            </View>

            {/* Atalhos para os Apps (Dinâmicos via Favicon) */}
            <View style={styles.appsContainer}>
                {topSites.map((site, index) => {
                    const props = getAppIconProps(site.domain);
                    const hasError = imageErrors[site.domain];

                    return (
                        <TouchableOpacity key={index} style={styles.appItem} onPress={() => navigation.navigate('Browser', { url: site.url, title: site.title || site.domain })}>
                            <View style={[styles.iconBox, { backgroundColor: hasError ? props.fallbackBgColor : props.bgColor, justifyContent: 'center', alignItems: 'center' }]}>
                                {hasError || props.faviconUrl === '' ? (
                                    <Text style={{ color: props.textColor, fontSize: props.fontSize, fontWeight: '900', textAlign: 'center' }}>
                                        {props.text}
                                    </Text>
                                ) : (
                                    <Image
                                        source={{ uri: props.faviconUrl }}
                                        style={{ width: 40, height: 40, borderRadius: 8 }}
                                        onError={() => handleImageError(site.domain)}
                                        resizeMode="contain"
                                    />
                                )}
                            </View>
                            <Text style={styles.appName} numberOfLines={1}>{site.title || site.domain}</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>


            <Text style={styles.title}>StudyTrack</Text>
            <View style={styles.dashboard}>
                <Text style={styles.subtitle}>Progresso Geral (minutos)</Text>

                {chartData.length > 0 ? (
                    <PieChart
                        data={chartData}
                        width={screenWidth - 80}
                        height={160}
                        chartConfig={{
                            color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                        }}
                        accessor={"population"}
                        backgroundColor={"transparent"}
                        paddingLeft={"15"}
                        center={[10, 0]}
                        absolute
                    />
                ) : (
                    <View style={styles.placeholderChart}>
                        <Text style={styles.placeholderText}>Nenhum tempo registrado.</Text>
                        <Text style={styles.placeholderText}>Acesse um atalho acima!</Text>
                    </View>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f6f7fb', // Mais parecido com o fundo da imagem
    },
    searchContainer: {
        marginTop: 40,
        marginBottom: 30,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        borderRadius: 30,
        paddingHorizontal: 20,
        height: 60,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    searchIcon: {
        marginRight: 15,
        // Ícone G oficial do Google na versão clean dark usa cor branca ou colorida. 
        // A imagem original mostra um G multicolorido real. Como temos AntDesign 'google', podemos usar estilo flat ou tentar embutir imagem.
        // Vamos usar branco (#fff) para combinar com a interface ou estilo '#EA4335' se fosse branco o fundo, mas a barra é preta, e no print o G é colorido. Para simplicidade será o AntDesign. 
    },
    searchInput: {
        flex: 1,
        color: '#fff',
        fontSize: 18,
        height: '100%',
    },
    appsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
        paddingHorizontal: 5,
    },
    appItem: {
        alignItems: 'center',
        width: 60,
    },
    iconBox: {
        width: 60,
        height: 60,
        borderRadius: 18, // Squircle style
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },
    appName: {
        fontSize: 13,
        color: '#444',
        textAlign: 'center',
        fontWeight: '500',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
        marginTop: 10,
    },
    subtitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#555',
        marginBottom: 10,
    },
    dashboard: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    placeholderChart: {
        height: 150,
        backgroundColor: '#f0f0f0',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    placeholderText: {
        color: '#888',
        fontSize: 14,
    },
});
