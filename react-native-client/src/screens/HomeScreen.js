import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    Image,
    Platform,
    StatusBar
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import FileList from '../components/FileList';
import FileActionSheet from '../components/FileActionSheet';
import NewItemModal from '../components/modals/NewItemModal';
import RenameModal from '../components/modals/RenameModal';
import MoveModal from '../components/modals/MoveModal';
import ShareModal from '../components/modals/ShareModal';
import FileViewerModal from '../components/modals/FileViewerModal';

const HomeScreen = ({ navigation, route }) => {
    const { user, logout } = useAuth();
    const [files, setFiles] = useState([]);
    const [allFiles, setAllFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [viewMode, setViewMode] = useState('list');
    const [currentFolder, setCurrentFolder] = useState(null);
    const [folderPath, setFolderPath] = useState([]);

    // Modal states
    const [selectedFile, setSelectedFile] = useState(null);
    const [actionSheetVisible, setActionSheetVisible] = useState(false);
    const [newItemVisible, setNewItemVisible] = useState(false);
    const [renameVisible, setRenameVisible] = useState(false);
    const [moveVisible, setMoveVisible] = useState(false);
    const [shareVisible, setShareVisible] = useState(false);
    const [fileViewerVisible, setFileViewerVisible] = useState(false);
    const [fileContent, setFileContent] = useState('');

    // View type from route params (my-drive, shared, starred, recent, trash)
    const viewType = route.params?.viewType || 'my-drive';

    const fetchFiles = useCallback(async () => {
        try {
            let fetchedFiles;
            switch (viewType) {
                case 'shared':
                    fetchedFiles = await api.getSharedFiles();
                    break;
                case 'starred':
                    fetchedFiles = await api.getStarredFiles();
                    break;
                case 'recent':
                    fetchedFiles = await api.getRecentFiles();
                    break;
                case 'trash':
                    fetchedFiles = await api.getTrashedFiles();
                    break;
                default:
                    fetchedFiles = await api.getFiles();
            }
            setAllFiles(fetchedFiles);
            filterFilesForCurrentFolder(fetchedFiles);
        } catch (error) {
            Alert.alert('Error', 'Failed to load files');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [viewType, currentFolder]);

    const filterFilesForCurrentFolder = (allFiles) => {
        if (viewType !== 'my-drive') {
            setFiles(allFiles);
            return;
        }

        const parentId = currentFolder?.FID || '';
        const filtered = allFiles.filter(file => {
            const fileParent = file.parentID || '';
            return fileParent === parentId || (fileParent === '/' && parentId === '');
        });
        setFiles(filtered);
    };

    useEffect(() => {
        fetchFiles();
    }, [fetchFiles]);

    useEffect(() => {
        filterFilesForCurrentFolder(allFiles);
    }, [currentFolder, allFiles]);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchFiles();
    };

    const handleFilePress = async (file) => {
        if (file.isDir && viewType === 'my-drive') {
            setFolderPath([...folderPath, file]);
            setCurrentFolder(file);
        } else if (!file.isDir) {
            try {
                const result = await api.getFileContent(file.FID);
                setFileContent(result.content || '');
                setSelectedFile(file);
                setFileViewerVisible(true);
            } catch (error) {
                Alert.alert('Error', 'Failed to open file');
            }
        }
    };

    const handleFileLongPress = (file) => {
        setSelectedFile(file);
        setActionSheetVisible(true);
    };

    const navigateBack = () => {
        if (folderPath.length > 0) {
            const newPath = folderPath.slice(0, -1);
            setFolderPath(newPath);
            setCurrentFolder(newPath.length > 0 ? newPath[newPath.length - 1] : null);
        }
    };

    const navigateToRoot = () => {
        setFolderPath([]);
        setCurrentFolder(null);
    };

    // File operations
    const handleCreate = async (data) => {
        await api.createFile(data);
        fetchFiles();
    };

    const handleRename = async (fileId, newName) => {
        await api.updateFile(fileId, { newNameOfFile: newName });
        fetchFiles();
    };

    const handleMove = async (fileId, parentId) => {
        await api.updateFile(fileId, { newParentID: parentId });
        fetchFiles();
    };

    const handleShare = async (fileId, email, permission) => {
        await api.addPermission(fileId, email, permission);
    };

    const handleToggleStar = async () => {
        if (!selectedFile) return;
        try {
            await api.toggleStar(selectedFile.FID);
            fetchFiles();
        } catch (error) {
            Alert.alert('Error', 'Failed to update star status');
        }
    };

    const handleDelete = async () => {
        if (!selectedFile) return;
        Alert.alert(
            'Move to Trash',
            `Are you sure you want to move "${selectedFile.name}" to trash?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Move to Trash',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.deleteFile(selectedFile.FID);
                            fetchFiles();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete file');
                        }
                    }
                }
            ]
        );
    };

    const handleRestore = async () => {
        if (!selectedFile) return;
        try {
            await api.restoreFile(selectedFile.FID);
            fetchFiles();
        } catch (error) {
            Alert.alert('Error', 'Failed to restore file');
        }
    };

    const handlePermanentDelete = async () => {
        if (!selectedFile) return;
        Alert.alert(
            'Delete Forever',
            `Are you sure you want to permanently delete "${selectedFile.name}"? This cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete Forever',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.permanentlyDeleteFile(selectedFile.FID);
                            fetchFiles();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete file');
                        }
                    }
                }
            ]
        );
    };

    const handleRemoveAccess = async () => {
        if (!selectedFile) return;
        try {
            await api.removeAccess(selectedFile.FID);
            fetchFiles();
        } catch (error) {
            Alert.alert('Error', 'Failed to remove access');
        }
    };

    const handleCopy = async () => {
        if (!selectedFile) return;
        try {
            await api.copyFile(selectedFile.FID);
            fetchFiles();
        } catch (error) {
            Alert.alert('Error', 'Failed to copy file');
        }
    };

    const handleSaveFile = async (fileId, content) => {
        await api.updateFile(fileId, { newContent: content });
        fetchFiles();
    };

    const handleEmptyTrash = () => {
        Alert.alert(
            'Empty Trash',
            'Are you sure you want to permanently delete all items in trash? This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Empty Trash',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.emptyTrash();
                            fetchFiles();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to empty trash');
                        }
                    }
                }
            ]
        );
    };

    const handleLogout = () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign Out', onPress: logout }
            ]
        );
    };

    const getViewTitle = () => {
        switch (viewType) {
            case 'shared': return 'Shared with me';
            case 'starred': return 'Starred';
            case 'recent': return 'Recent';
            case 'trash': return 'Trash';
            default:
                if (currentFolder) return currentFolder.name;
                return 'My Drive';
        }
    };

    const getEmptyMessage = () => {
        switch (viewType) {
            case 'shared': return 'No files have been shared with you';
            case 'starred': return 'No starred files';
            case 'recent': return 'No recent files';
            case 'trash': return 'Trash is empty';
            default: return 'This folder is empty';
        }
    };

    const getEmptyIcon = () => {
        switch (viewType) {
            case 'shared': return 'people';
            case 'starred': return 'star-border';
            case 'recent': return 'access-time';
            case 'trash': return 'delete-outline';
            default: return 'folder-open';
        }
    };

    const isOwner = (file) => file?.ownerID === user?.id;
    const folders = allFiles.filter(f => f.isDir);

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.menuButton}
                    onPress={() => navigation.openDrawer()}
                >
                    <MaterialIcons name="menu" size={24} color="#5F6368" />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.searchBar}
                    onPress={() => navigation.navigate('Search')}
                >
                    <MaterialIcons name="search" size={20} color="#5F6368" />
                    <Text style={styles.searchPlaceholder}>Search in Drive</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.viewToggle}
                    onPress={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
                >
                    <MaterialIcons
                        name={viewMode === 'list' ? 'grid-view' : 'view-list'}
                        size={24}
                        color="#5F6368"
                    />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.avatarButton}
                    onPress={handleLogout}
                >
                    {user?.image ? (
                        <Image source={{ uri: user.image }} style={styles.avatar} />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Text style={styles.avatarText}>
                                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {/* Breadcrumb for My Drive */}
            {viewType === 'my-drive' && folderPath.length > 0 && (
                <View style={styles.breadcrumb}>
                    <TouchableOpacity onPress={navigateToRoot} style={styles.breadcrumbItem}>
                        <MaterialIcons name="home" size={20} color="#1A73E8" />
                    </TouchableOpacity>
                    {folderPath.map((folder, index) => (
                        <React.Fragment key={folder.FID}>
                            <MaterialIcons name="chevron-right" size={20} color="#5F6368" />
                            <TouchableOpacity
                                onPress={() => {
                                    const newPath = folderPath.slice(0, index + 1);
                                    setFolderPath(newPath);
                                    setCurrentFolder(folder);
                                }}
                                style={styles.breadcrumbItem}
                            >
                                <Text style={[
                                    styles.breadcrumbText,
                                    index === folderPath.length - 1 && styles.breadcrumbTextActive
                                ]}>
                                    {folder.name}
                                </Text>
                            </TouchableOpacity>
                        </React.Fragment>
                    ))}
                </View>
            )}

            {/* Title Bar */}
            <View style={styles.titleBar}>
                {viewType === 'my-drive' && folderPath.length > 0 ? (
                    <TouchableOpacity onPress={navigateBack} style={styles.backButton}>
                        <MaterialIcons name="arrow-back" size={24} color="#5F6368" />
                    </TouchableOpacity>
                ) : null}
                <Text style={styles.title}>{getViewTitle()}</Text>
                {viewType === 'trash' && files.length > 0 && (
                    <TouchableOpacity onPress={handleEmptyTrash} style={styles.emptyTrashButton}>
                        <Text style={styles.emptyTrashText}>Empty trash</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* File List */}
            <FileList
                files={files}
                onFilePress={handleFilePress}
                onFileLongPress={handleFileLongPress}
                selectedFile={selectedFile}
                viewMode={viewMode}
                loading={loading}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                emptyMessage={getEmptyMessage()}
                emptyIcon={getEmptyIcon()}
            />

            {/* FAB for creating new items */}
            {viewType === 'my-drive' && (
                <TouchableOpacity
                    style={styles.fab}
                    onPress={() => setNewItemVisible(true)}
                >
                    <MaterialIcons name="add" size={24} color="#1A73E8" />
                </TouchableOpacity>
            )}

            {/* Modals */}
            <FileActionSheet
                visible={actionSheetVisible}
                file={selectedFile}
                onClose={() => setActionSheetVisible(false)}
                onOpen={() => handleFilePress(selectedFile)}
                onRename={() => setRenameVisible(true)}
                onMove={() => setMoveVisible(true)}
                onCopy={handleCopy}
                onShare={() => setShareVisible(true)}
                onToggleStar={handleToggleStar}
                onDelete={handleDelete}
                onRestore={handleRestore}
                onPermanentDelete={handlePermanentDelete}
                onRemoveAccess={handleRemoveAccess}
                isTrash={viewType === 'trash'}
                isOwner={isOwner(selectedFile)}
            />

            <NewItemModal
                visible={newItemVisible}
                onClose={() => setNewItemVisible(false)}
                onCreate={handleCreate}
                parentId={currentFolder?.FID || ''}
            />

            <RenameModal
                visible={renameVisible}
                file={selectedFile}
                onClose={() => setRenameVisible(false)}
                onRename={handleRename}
            />

            <MoveModal
                visible={moveVisible}
                file={selectedFile}
                folders={folders}
                onClose={() => setMoveVisible(false)}
                onMove={handleMove}
            />

            <ShareModal
                visible={shareVisible}
                file={selectedFile}
                onClose={() => setShareVisible(false)}
                onShare={handleShare}
            />

            <FileViewerModal
                visible={fileViewerVisible}
                file={selectedFile}
                content={fileContent}
                onClose={() => setFileViewerVisible(false)}
                onSave={handleSaveFile}
                canEdit={isOwner(selectedFile) || selectedFile?.role === 'edit'}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 8,
        paddingTop: Platform.OS === 'ios' ? Constants.statusBarHeight + 8 : StatusBar.currentHeight + 8,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E8EAED',
    },
    menuButton: {
        padding: 8,
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F3F4',
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: 10,
        marginHorizontal: 8,
    },
    searchPlaceholder: {
        marginLeft: 12,
        fontSize: 16,
        color: '#5F6368',
    },
    viewToggle: {
        padding: 8,
    },
    avatarButton: {
        padding: 4,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
    },
    avatarPlaceholder: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#1A73E8',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
    breadcrumb: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#F8F9FA',
    },
    breadcrumbItem: {
        paddingHorizontal: 4,
    },
    breadcrumbText: {
        fontSize: 14,
        color: '#1A73E8',
    },
    breadcrumbTextActive: {
        color: '#202124',
        fontWeight: '500',
    },
    titleBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    backButton: {
        marginRight: 12,
    },
    title: {
        flex: 1,
        fontSize: 20,
        fontWeight: '500',
        color: '#202124',
    },
    emptyTrashButton: {
        padding: 8,
    },
    emptyTrashText: {
        color: '#1A73E8',
        fontSize: 14,
        fontWeight: '500',
    },
    fab: {
        position: 'absolute',
        right: 16,
        bottom: 16,
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: '#E8EAED',
    },
});

export default HomeScreen;
