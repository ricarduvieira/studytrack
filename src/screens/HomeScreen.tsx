import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { useFocusEffect } from '@react-navigation/native';
import { getWeeklySummary } from '../database/dbService';

const screenWidth = Dimensions.get('window').width;
const COLORS = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'];

export default function HomeScreen({ navigation }: any) {
    const [chartData, setChartData] = useState<any[]>([]);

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
            };
            loadDashboard();
        }, [])
    );

    return (
        <View style={styles.container}>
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
                        <Text style={styles.placeholderText}>Acesse um atalho abaixo!</Text>
                    </View>
                )}
            </View>

            <Text style={styles.subtitle}>Atalhos Rápidos</Text>
            <View style={styles.shortcutsContainer}>
                <TouchableOpacity
                    style={styles.shortcutButton}
                    onPress={() => navigation.navigate('Browser', { url: 'https://youtube.com', title: 'YouTube' })}
                >
                    <Text style={styles.shortcutText}>YouTube</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.shortcutButton}
                    onPress={() => navigation.navigate('Browser', { url: 'https://duolingo.com', title: 'Duolingo' })}
                >
                    <Text style={styles.shortcutText}>Duolingo</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.shortcutButton}
                    onPress={() => navigation.navigate('Browser', { url: 'https://udemy.com', title: 'Udemy' })}
                >
                    <Text style={styles.shortcutText}>Udemy</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
        marginTop: 40,
    },
    subtitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#555',
        marginBottom: 10,
        marginTop: 20,
    },
    dashboard: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    placeholderChart: {
        height: 150,
        backgroundColor: '#e0e0e0',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    placeholderText: {
        color: '#888',
    },
    shortcutsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    shortcutButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderRadius: 8,
        width: '48%',
        marginBottom: 15,
        alignItems: 'center',
    },
    shortcutText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
