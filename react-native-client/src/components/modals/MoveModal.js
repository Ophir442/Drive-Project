import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Modal,
    Pressable,
    FlatList,
    ActivityIndicator,
    Alert
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const MoveModal = ({ visible, file, folders, onClose, onMove, theme: propTheme }) => {
    // Default theme colors if not provided
    const theme = propTheme || {
        background: '#FFFFFF',
        surface: '#F8F9FA',
        text: '#202124',
        textSecondary: '#5F6368',
        primary: '#1A73E8',
        primaryLight: '#E8F0FE',
        border: '#E8EAED',
        icon: '#5F6368',
    };
    const [selectedFolder, setSelectedFolder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [currentPath, setCurrentPath] = useState([]);

    useEffect(() => {
        if (visible) {
            setSelectedFolder(null);
            setCurrentPath([]);
        }
    }, [visible]);

    const getCurrentFolders = () => {
        const parentId = currentPath.length > 0
            ? currentPath[currentPath.length - 1].FID
            : '';

        return folders.filter(f => {
            // Don't show the file being moved
            if (f.FID === file?.FID) return false;
            // Only show folders
            if (!f.isDir) return false;
            // Show folders in current directory
            const fParent = f.parentID || '';
            return fParent === parentId || fParent === '/' && parentId === '';
        });
    };

    const handleMove = async () => {
        const targetId = selectedFolder?.FID || (currentPath.length > 0 ? currentPath[currentPath.length - 1].FID : '');

        if (targetId === file.parentID) {
            onClose();
            return;
        }

        setLoading(true);
        try {
            await onMove(file.FID, targetId);
            onClose();
        } catch (err) {
            Alert.alert('Error', err.message || 'Failed to move file');
        } finally {
            setLoading(false);
        }
    };

    const navigateToFolder = (folder) => {
        setCurrentPath([...currentPath, folder]);
        setSelectedFolder(null);
    };

    const navigateBack = () => {
        setCurrentPath(currentPath.slice(0, -1));
        setSelectedFolder(null);
    };

    const currentFolders = getCurrentFolders();
    const currentFolderName = currentPath.length > 0
        ? currentPath[currentPath.length - 1].name
        : 'My Drive';

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable style={[styles.dialog, { backgroundColor: theme.background }]}>
                    <View style={[styles.header, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.title, { color: theme.text }]}>Move "{file?.name}"</Text>
                    </View>

                    <View style={[styles.breadcrumb, { backgroundColor: theme.surface }]}>
                        {currentPath.length > 0 && (
                            <TouchableOpacity
                                style={styles.backButton}
                                onPress={navigateBack}
                            >
                                <MaterialIcons name="arrow-back" size={24} color={theme.icon} />
                            </TouchableOpacity>
                        )}
                        <MaterialIcons name="folder" size={24} color={theme.icon} />
                        <Text style={[styles.breadcrumbText, { color: theme.text }]}>{currentFolderName}</Text>
                    </View>

                    <View style={styles.folderList}>
                        {currentFolders.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No folders here</Text>
                            </View>
                        ) : (
                            <FlatList
                                data={currentFolders}
                                keyExtractor={(item) => item.FID.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={[
                                            styles.folderItem,
                                            { borderBottomColor: theme.border },
                                            selectedFolder?.FID === item.FID && { backgroundColor: theme.primaryLight }
                                        ]}
                                        onPress={() => setSelectedFolder(item)}
                                        onLongPress={() => navigateToFolder(item)}
                                    >
                                        <MaterialIcons name="folder" size={24} color={theme.icon} />
                                        <Text style={[styles.folderName, { color: theme.text }]}>{item.name}</Text>
                                        <TouchableOpacity
                                            style={styles.openButton}
                                            onPress={() => navigateToFolder(item)}
                                        >
                                            <MaterialIcons name="chevron-right" size={24} color={theme.icon} />
                                        </TouchableOpacity>
                                    </TouchableOpacity>
                                )}
                            />
                        )}
                    </View>

                    <View style={[styles.buttonRow, { borderTopColor: theme.border }]}>
                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={onClose}
                        >
                            <Text style={[styles.cancelButtonText, { color: theme.primary }]}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.moveButton, { backgroundColor: theme.primary }, loading && styles.buttonDisabled]}
                            onPress={handleMove}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" size="small" />
                            ) : (
                                <Text style={styles.moveButtonText}>Move here</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    dialog: {
        borderRadius: 12,
        width: '100%',
        maxWidth: 400,
        maxHeight: '80%',
    },
    header: {
        padding: 16,
        borderBottomWidth: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: '500',
    },
    breadcrumb: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    backButton: {
        marginRight: 12,
    },
    breadcrumbText: {
        fontSize: 16,
        fontWeight: '500',
        marginLeft: 12,
    },
    folderList: {
        minHeight: 200,
        maxHeight: 300,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    emptyText: {
        fontSize: 14,
    },
    folderItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
    },
    selectedFolder: {
    },
    folderName: {
        flex: 1,
        fontSize: 16,
        marginLeft: 16,
    },
    openButton: {
        padding: 4,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        padding: 16,
        borderTopWidth: 1,
    },
    cancelButton: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        marginRight: 12,
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: '500',
    },
    moveButton: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    moveButtonText: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '500',
    },
});

export default MoveModal;
