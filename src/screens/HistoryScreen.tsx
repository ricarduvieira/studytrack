import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getHistory } from '../database/dbService';

export default function HistoryScreen() {
    const [history, setHistory] = useState<any[]>([]);

    // useFocusEffect recarrega a lista toda vez que o usuário entra nessa aba
    useFocusEffect(
        useCallback(() => {
            const loadData = async () => {
                const data = await getHistory();
                setHistory(data);
            };
            loadData();
        }, [])
    );

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        if (mins === 0) return `${secs} s`;
        return `${mins}m ${secs}s`;
    };

    const renderItem = ({ item }: any) => (
        <View style={styles.historyItem}>
            <View style={styles.itemHeader}>
                <Text style={styles.categoryBadge}>{item.category}</Text>
                <Text style={styles.duration}>{formatDuration(item.durationSeconds)}</Text>
            </View>
            <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
            <Text style={styles.date}>{item.date}</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.headerTitle}>Histórico de Estudos</Text>
            {history.length === 0 ? (
                <Text style={styles.emptyText}>Nenhuma sessão registrada ainda.</Text>
            ) : (
                <FlatList
                    data={history}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 20,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
        marginTop: 40,
    },
    emptyText: {
        textAlign: 'center',
        color: '#888',
        marginTop: 50,
        fontSize: 16,
    },
    listContainer: {
        paddingBottom: 20,
    },
    historyItem: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        marginBottom: 15,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    categoryBadge: {
        backgroundColor: '#E3F2FD',
        color: '#1565C0',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        fontSize: 12,
        fontWeight: '600',
    },
    duration: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#4CAF50',
    },
    title: {
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
        marginBottom: 5,
    },
    date: {
        fontSize: 12,
        color: '#888',
    }
});
