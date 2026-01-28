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

const DrawerContent = ({ navigation, state }) => {
    const { user } = useAuth();

    const menuItems = [
        { icon: 'home', label: 'Home', route: 'HomeStack', params: { screen: 'Home', params: { viewType: 'my-drive' } } },
        { icon: 'star-border', label: 'Starred', route: 'HomeStack', params: { screen: 'Home', params: { viewType: 'starred' } } },
        { icon: 'people-outline', label: 'Shared with me', route: 'HomeStack', params: { screen: 'Home', params: { viewType: 'shared' } } },
        { icon: 'access-time', label: 'Recent', route: 'HomeStack', params: { screen: 'Home', params: { viewType: 'recent' } } },
        { icon: 'delete-outline', label: 'Trash', route: 'HomeStack', params: { screen: 'Home', params: { viewType: 'trash' } } },
    ];

    const isActive = (item) => {
        const currentRoute = state.routes[state.index];
        // Try to get viewType from params or from nested state
        const currentParams = currentRoute?.params?.params?.viewType ||
                              currentRoute?.state?.routes?.[currentRoute?.state?.index ?? 0]?.params?.viewType;

        const itemViewType = item.params?.params?.viewType;

        // If we have a current viewType, match it exactly
        if (currentParams) {
            return itemViewType === currentParams;
        }

        // Default to Home (my-drive) when no viewType is set
        return item.label === 'Home';
    };

    const handleNavigation = (item) => {
        navigation.navigate(item.route, item.params);
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.logoContainer}>
                    <MaterialIcons name="cloud" size={32} color="#4285F4" />
                    <Text style={styles.logoText}>Drive</Text>
                </View>
            </View>

            {/* User Info */}
            <View style={styles.userSection}>
                {user?.image ? (
                    <Image source={{ uri: user.image }} style={styles.avatar} />
                ) : (
                    <View style={styles.avatarPlaceholder}>
                        <Text style={styles.avatarText}>
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </Text>
                    </View>
                )}
                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{user?.name || 'User'}</Text>
                    <Text style={styles.userEmail}>{user?.gmail || ''}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            {/* Menu Items */}
            <ScrollView style={styles.menuContainer}>
                {menuItems.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[
                            styles.menuItem,
                            isActive(item) && styles.menuItemActive
                        ]}
                        onPress={() => handleNavigation(item)}
                    >
                        <MaterialIcons
                            name={item.icon}
                            size={24}
                            color={isActive(item) ? '#1A73E8' : '#5F6368'}
                        />
                        <Text style={[
                            styles.menuLabel,
                            isActive(item) && styles.menuLabelActive
                        ]}>
                            {item.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Storage Info */}
            <View style={styles.storageSection}>
                <View style={styles.divider} />
                <View style={styles.storageInfo}>
                    <MaterialIcons name="cloud-queue" size={20} color="#5F6368" />
                    <View style={styles.storageText}>
                        <Text style={styles.storageTitle}>Storage</Text>
                        <View style={styles.progressBar}>
                            <View style={[styles.progressFill, { width: '25%' }]} />
                        </View>
                        <Text style={styles.storageUsed}>2.5 GB of 15 GB used</Text>
                    </View>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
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
        color: '#202124',
        marginLeft: 12,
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
        backgroundColor: '#1A73E8',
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
        color: '#202124',
    },
    userEmail: {
        fontSize: 14,
        color: '#5F6368',
        marginTop: 2,
    },
    divider: {
        height: 1,
        backgroundColor: '#E8EAED',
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
        backgroundColor: '#E8F0FE',
    },
    menuLabel: {
        fontSize: 14,
        color: '#202124',
        marginLeft: 20,
        fontWeight: '500',
    },
    menuLabelActive: {
        color: '#1A73E8',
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
        color: '#202124',
        marginBottom: 8,
    },
    progressBar: {
        height: 4,
        backgroundColor: '#E8EAED',
        borderRadius: 2,
        marginBottom: 8,
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#1A73E8',
        borderRadius: 2,
    },
    storageUsed: {
        fontSize: 12,
        color: '#5F6368',
    },
});

export default DrawerContent;
