import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    ScrollView,
    Platform,
    StatusBar
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const DrawerContent = ({ navigation, state }) => {
    const { user } = useAuth();
    const { theme, isDark, toggleTheme } = useTheme();

    const menuItems = [
        { icon: 'home', label: 'Home', tab: 'Home' },
        { icon: 'star-border', label: 'Starred', tab: 'Starred' },
        { icon: 'people-outline', label: 'Shared with me', tab: 'Shared' },
        { icon: 'folder', label: 'My Drive', tab: 'MyDrive' },
        { icon: 'access-time', label: 'Recent', viewType: 'recent' },
        { icon: 'delete-outline', label: 'Trash', viewType: 'trash' },
    ];

    const isActive = (item) => {
        // Get the current tab from nested navigation state
        const mainTabsRoute = state.routes[state.index];
        const tabState = mainTabsRoute?.state;
        const currentTabIndex = tabState?.index ?? 0;
        const currentTabName = tabState?.routes?.[currentTabIndex]?.name;

        // Get the current viewType from the nested stack
        const currentRoute = tabState?.routes?.[currentTabIndex];
        const stackState = currentRoute?.state;
        const currentScreen = stackState?.routes?.[stackState?.index ?? 0];
        const currentViewType = currentScreen?.params?.viewType;

        // For items with viewType (recent, trash), check if viewType matches
        if (item.viewType) {
            return currentTabName === 'Home' && item.viewType === currentViewType;
        }

        // For tab items
        if (item.tab) {
            if (item.tab === 'Home') {
                // Home tab is only active if viewType is 'home' or undefined (not recent/trash)
                return currentTabName === 'Home' && (!currentViewType || currentViewType === 'home');
            }
            return currentTabName === item.tab;
        }

        return false;
    };

    const handleNavigation = (item) => {
        navigation.closeDrawer();
        if (item.tab) {
            // Navigate to a bottom tab
            if (item.tab === 'Home') {
                // For Home tab, explicitly set viewType to 'home' to reset state
                // First navigate to Home tab, then reset the stack inside it
                navigation.navigate('MainTabs', {
                    screen: 'Home',
                    params: {
                        screen: 'HomeMain',
                        params: { viewType: 'home' },
                        initial: false
                    }
                });
            } else {
                navigation.navigate('MainTabs', { screen: item.tab });
            }
        } else if (item.viewType) {
            // Navigate to Home tab with specific viewType (for recent, trash)
            navigation.navigate('MainTabs', {
                screen: 'Home',
                params: {
                    screen: 'HomeMain',
                    params: { viewType: item.viewType },
                    initial: false
                }
            });
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.logoContainer}>
                    <MaterialIcons name="cloud" size={32} color={theme.primary} />
                    <Text style={[styles.logoText, { color: theme.text }]}>Drive</Text>
                </View>
                <TouchableOpacity
                    style={[styles.themeToggle, { backgroundColor: theme.surfaceVariant }]}
                    onPress={toggleTheme}
                >
                    <MaterialIcons
                        name={isDark ? 'light-mode' : 'dark-mode'}
                        size={20}
                        color={isDark ? '#FDD835' : theme.icon}
                    />
                </TouchableOpacity>
            </View>

            {/* User Info */}
            <View style={styles.userSection}>
                {user?.image ? (
                    <Image source={{ uri: user.image }} style={styles.avatar} />
                ) : (
                    <View style={[styles.avatarPlaceholder, { backgroundColor: theme.primary }]}>
                        <Text style={styles.avatarText}>
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </Text>
                    </View>
                )}
                <View style={styles.userInfo}>
                    <Text style={[styles.userName, { color: theme.text }]}>{user?.name || 'User'}</Text>
                    <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{user?.gmail || ''}</Text>
                </View>
            </View>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            {/* Menu Items */}
            <ScrollView style={styles.menuContainer}>
                {menuItems.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[
                            styles.menuItem,
                            isActive(item) && [styles.menuItemActive, { backgroundColor: theme.primaryLight }]
                        ]}
                        onPress={() => handleNavigation(item)}
                    >
                        <MaterialIcons
                            name={item.icon}
                            size={24}
                            color={isActive(item) ? theme.primary : theme.icon}
                        />
                        <Text style={[
                            styles.menuLabel,
                            { color: theme.text },
                            isActive(item) && [styles.menuLabelActive, { color: theme.primary }]
                        ]}>
                            {item.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Storage Info */}
            <View style={styles.storageSection}>
                <View style={[styles.divider, { backgroundColor: theme.border }]} />
                <View style={styles.storageInfo}>
                    <MaterialIcons name="cloud-queue" size={20} color={theme.icon} />
                    <View style={styles.storageText}>
                        <Text style={[styles.storageTitle, { color: theme.text }]}>Storage</Text>
                        <View style={[styles.progressBar, { backgroundColor: theme.surfaceVariant }]}>
                            <View style={[styles.progressFill, { width: '25%', backgroundColor: theme.primary }]} />
                        </View>
                        <Text style={[styles.storageUsed, { color: theme.textSecondary }]}>2.5 GB of 15 GB used</Text>
                    </View>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: Platform.OS === 'ios' ? Constants.statusBarHeight + 16 : (StatusBar.currentHeight || 0) + 16,
        paddingHorizontal: 16,
        paddingBottom: 8,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoText: {
        fontSize: 22,
        fontWeight: '500',
        marginLeft: 12,
    },
    themeToggle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    userSection: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 16,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    avatarPlaceholder: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: '600',
    },
    userInfo: {
        marginLeft: 16,
        flex: 1,
    },
    userName: {
        fontSize: 16,
        fontWeight: '500',
    },
    userEmail: {
        fontSize: 14,
        marginTop: 2,
    },
    divider: {
        height: 1,
        marginHorizontal: 16,
    },
    menuContainer: {
        flex: 1,
        paddingTop: 8,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginHorizontal: 8,
        borderRadius: 24,
    },
    menuItemActive: {
    },
    menuLabel: {
        fontSize: 14,
        marginLeft: 20,
        fontWeight: '500',
    },
    menuLabelActive: {
    },
    storageSection: {
        paddingBottom: 24,
    },
    storageInfo: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    storageText: {
        marginLeft: 16,
        flex: 1,
    },
    storageTitle: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    progressBar: {
        height: 4,
        borderRadius: 2,
        marginBottom: 8,
    },
    progressFill: {
        height: '100%',
        borderRadius: 2,
    },
    storageUsed: {
        fontSize: 12,
    },
});

export default DrawerContent;
