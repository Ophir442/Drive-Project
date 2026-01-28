import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import DrawerContent from './src/components/DrawerContent';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

// Auth Stack (Login/Register)
const AuthStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
);

// Screen wrapper for each tab with its own stack (for Search)
const HomeTabScreen = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen
            name="HomeMain"
            component={HomeScreen}
            initialParams={{ viewType: 'home' }}
        />
        <Stack.Screen name="Search" component={SearchScreen} />
    </Stack.Navigator>
);

const StarredTabScreen = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen
            name="StarredMain"
            component={HomeScreen}
            initialParams={{ viewType: 'starred' }}
        />
        <Stack.Screen name="Search" component={SearchScreen} />
    </Stack.Navigator>
);

const SharedTabScreen = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen
            name="SharedMain"
            component={HomeScreen}
            initialParams={{ viewType: 'shared' }}
        />
        <Stack.Screen name="Search" component={SearchScreen} />
    </Stack.Navigator>
);

const MyDriveTabScreen = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen
            name="MyDriveMain"
            component={HomeScreen}
            initialParams={{ viewType: 'my-drive-owned' }}
        />
        <Stack.Screen name="Search" component={SearchScreen} />
    </Stack.Navigator>
);

// Bottom Tab Navigator
const BottomTabs = () => {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: theme.background,
                    borderTopColor: theme.border,
                    borderTopWidth: 1,
                    height: 56 + insets.bottom,
                    paddingBottom: insets.bottom,
                    paddingTop: 8,
                },
                tabBarActiveTintColor: theme.primary,
                tabBarInactiveTintColor: theme.textSecondary,
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '500',
                },
                tabBarIcon: ({ focused, color }) => {
                    let iconName;

                    if (route.name === 'Home') {
                        iconName = 'home';
                    } else if (route.name === 'Starred') {
                        iconName = focused ? 'star' : 'star-border';
                    } else if (route.name === 'Shared') {
                        iconName = 'people-outline';
                    } else if (route.name === 'MyDrive') {
                        iconName = 'folder';
                    }

                    return <MaterialIcons name={iconName} size={24} color={color} />;
                },
            })}
        >
            <Tab.Screen
                name="Home"
                component={HomeTabScreen}
                options={{ tabBarLabel: 'Home' }}
            />
            <Tab.Screen
                name="Starred"
                component={StarredTabScreen}
                options={{ tabBarLabel: 'Starred' }}
            />
            <Tab.Screen
                name="Shared"
                component={SharedTabScreen}
                options={{ tabBarLabel: 'Shared' }}
            />
            <Tab.Screen
                name="MyDrive"
                component={MyDriveTabScreen}
                options={{ tabBarLabel: 'My Drive' }}
            />
        </Tab.Navigator>
    );
};

// Main Drawer Navigator (wraps the bottom tabs)
const MainDrawer = () => {
    const { theme } = useTheme();
    return (
        <Drawer.Navigator
            drawerContent={(props) => <DrawerContent {...props} />}
            screenOptions={{
                headerShown: false,
                drawerType: 'front',
                drawerStyle: {
                    width: 280,
                    backgroundColor: theme.background,
                },
            }}
        >
            <Drawer.Screen name="MainTabs" component={BottomTabs} />
        </Drawer.Navigator>
    );
};

// Root Navigator - switches between Auth and Main based on auth state
const RootNavigator = () => {
    const { isAuthenticated, loading: authLoading } = useAuth();
    const { theme, loading: themeLoading } = useTheme();

    if (authLoading || themeLoading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.primary} />
            </View>
        );
    }

    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            {isAuthenticated ? (
                <Stack.Screen name="Main" component={MainDrawer} />
            ) : (
                <Stack.Screen name="Auth" component={AuthStack} />
            )}
        </Stack.Navigator>
    );
};

const AppContent = () => {
    const { isDark } = useTheme();
    return (
        <NavigationContainer>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <RootNavigator />
        </NavigationContainer>
    );
};

export default function App() {
    return (
        <GestureHandlerRootView style={styles.container}>
            <ThemeProvider>
                <AuthProvider>
                    <AppContent />
                </AuthProvider>
            </ThemeProvider>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
});
