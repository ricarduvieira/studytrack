import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import AppNavigation from './src/navigation/AppNavigation';
import { initDatabase } from './src/database/dbService';

export default function App() {
  useEffect(() => {
    initDatabase();
  }, []);

  return (
    <>
      <AppNavigation />
      <StatusBar style="auto" />
    </>
  );
}
