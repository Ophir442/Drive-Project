import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext(null);

// Color palettes
export const lightTheme = {
    background: '#FFFFFF',
    surface: '#F8F9FA',
    surfaceVariant: '#F1F3F4',
    text: '#202124',
    textSecondary: '#5F6368',
    primary: '#1A73E8',
    primaryLight: '#E8F0FE',
    border: '#E8EAED',
    icon: '#5F6368',
    error: '#D93025',
    statusBar: 'dark',
};

export const darkTheme = {
    background: '#202124',
    surface: '#292A2D',
    surfaceVariant: '#3C4043',
    text: '#E8EAED',
    textSecondary: '#9AA0A6',
    primary: '#8AB4F8',
    primaryLight: '#394457',
    border: '#5F6368',
    icon: '#9AA0A6',
    error: '#F28B82',
    statusBar: 'light',
};

export const ThemeProvider = ({ children }) => {
    const [isDark, setIsDark] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        try {
            const storedTheme = await AsyncStorage.getItem('theme');
            if (storedTheme !== null) {
                setIsDark(storedTheme === 'dark');
            }
        } catch (error) {
            console.error('Error loading theme:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleTheme = async () => {
        try {
            const newTheme = !isDark;
            setIsDark(newTheme);
            await AsyncStorage.setItem('theme', newTheme ? 'dark' : 'light');
        } catch (error) {
            console.error('Error saving theme:', error);
        }
    };

    const theme = isDark ? darkTheme : lightTheme;

    return (
        <ThemeContext.Provider value={{
            isDark,
            theme,
            toggleTheme,
            loading
        }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
