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
import { CommonActions } from '@react-navigation/native';
import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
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
    const { theme } = useTheme();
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
    const [moveFolders, setMoveFolders] = useState([]);
    const [shareVisible, setShareVisible] = useState(false);
    const [fileViewerVisible, setFileViewerVisible] = useState(false);
    const [fileContent, setFileContent] = useState('');

    // View type from route params (home, my-drive, my-drive-owned, shared, starred, recent, trash)
    const viewType = route.params?.viewType || 'my-drive';

    // State for home view recent files
    const [recentFiles, setRecentFiles] = useState([]);

    const fetchFiles = useCallback(async () => {
        try {
            let fetchedFiles;
            switch (viewType) {
                case 'home':
                    // For home view, fetch recent files
                    const recentFilesData = await api.getRecentFiles();
                    setRecentFiles(recentFilesData || []);
                    setAllFiles([]);
                    setFiles([]);
                    break;
                case 'shared':
                    fetchedFiles = await api.getSharedFiles();
                    setAllFiles(fetchedFiles);
                    setFiles(fetchedFiles);
                    break;
                case 'starred':
                    fetchedFiles = await api.getStarredFiles();
                    setAllFiles(fetchedFiles);
                    setFiles(fetchedFiles);
                    break;
                case 'recent':
                    fetchedFiles = await api.getRecentFiles();
                    setAllFiles(fetchedFiles);
                    setFiles(fetchedFiles);
                    break;
                case 'trash':
                    fetchedFiles = await api.getTrashedFiles();
                    setAllFiles(fetchedFiles);
                    setFiles(fetchedFiles);
                    break;
                case 'my-drive-owned':
                    // My Drive - all files accessible to user (with folder navigation)
                    fetchedFiles = await api.getFiles();
                    setAllFiles(fetchedFiles);
                    filterFilesForCurrentFolder(fetchedFiles);
                    break;
                default:
                    // my-drive - all files including shared
                    fetchedFiles = await api.getFiles();
                    setAllFiles(fetchedFiles);
                    filterFilesForCurrentFolder(fetchedFiles);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to load files');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [viewType, currentFolder, user?.id]);

    // Refresh when screen is focused or viewType changes (for when navigating from drawer)
    useEffect(() => {
        // Reset folder navigation when switching views
        if (viewType !== 'my-drive' && viewType !== 'my-drive-owned') {
            setCurrentFolder(null);
            setFolderPath([]);
        }
        setLoading(true);
        fetchFiles();
    }, [viewType]);

    const filterFilesForCurrentFolder = (filesArray) => {
        if (viewType !== 'my-drive' && viewType !== 'my-drive-owned') {
            setFiles(filesArray);
            return;
        }

        const parentId = currentFolder?.FID || '';
        const filtered = filesArray.filter(file => {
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
        if (file.isDir && (viewType === 'my-drive' || viewType === 'my-drive-owned')) {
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

    const openMoveModal = async () => {
        try {
            // Always fetch all files to get complete folder list
            const allFilesData = await api.getFiles();
            const folders = allFilesData.filter(f => f.isDir);
            setMoveFolders(folders);
            setMoveVisible(true);
        } catch (error) {
            Alert.alert('Error', 'Failed to load folders');
        }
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

    const handleRemoveAccess = async () => {
        if (!selectedFile) return;
        Alert.alert(
            'Remove',
            `Remove "${selectedFile.name}" from your shared files? This won't delete the original file.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.removeAccess(selectedFile.FID);
                            fetchFiles();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to remove file');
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

    const handleCopy = async () => {
        if (!selectedFile) return;
        try {
            await api.copyFile(selectedFile.FID);
            fetchFiles();
        } catch (error) {
            Alert.alert('Error', 'Failed to copy file');
        }
    };

    const handleDownload = async () => {
        if (!selectedFile || selectedFile.isDir) return;
        try {
            const result = await api.getFileContent(selectedFile.FID);
            const content = result.content ?? '';

            // Sanitize filename for file system compatibility
            const sanitizedName = selectedFile.name.replace(/[/\\?%*:|"<>]/g, '_');
            const fileUri = FileSystem.cacheDirectory + sanitizedName;

            await FileSystem.writeAsStringAsync(fileUri, content);

            const canShare = await Sharing.isAvailableAsync();
            if (canShare) {
                Alert.alert(
                    'File Ready',
                    `"${sanitizedName}" is ready. Tap Save to choose where to save it.`,
                    [
                        {
                            text: 'Save',
                            onPress: async () => {
                                await Sharing.shareAsync(fileUri, {
                                    UTI: getUTIForFile(sanitizedName),
                                    mimeType: selectedFile.mimeType || getMimeType(sanitizedName)
                                });
                            }
                        },
                        { text: 'Cancel', style: 'cancel' }
                    ]
                );
            } else {
                Alert.alert('Downloaded', `File saved to app storage: ${sanitizedName}`);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to download file');
        }
    };

    const getUTIForFile = (filename) => {
        const ext = filename.split('.').pop()?.toLowerCase();
        const utiMap = {
            'txt': 'public.plain-text',
            'pdf': 'com.adobe.pdf',
            'jpg': 'public.jpeg',
            'jpeg': 'public.jpeg',
            'png': 'public.png',
            'json': 'public.json',
            'js': 'public.source-code',
            'html': 'public.html',
            'css': 'public.source-code',
            'md': 'public.plain-text'
        };
        return utiMap[ext] || 'public.data';
    };

    const getMimeType = (filename) => {
        const ext = filename.split('.').pop()?.toLowerCase();
        const mimeMap = {
            'txt': 'text/plain',
            'pdf': 'application/pdf',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'json': 'application/json',
            'js': 'text/javascript',
            'html': 'text/html',
            'css': 'text/css',
            'md': 'text/markdown'
        };
        return mimeMap[ext] || 'application/octet-stream';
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
            case 'home': return 'Home';
            case 'shared': return 'Shared with me';
            case 'starred': return 'Starred';
            case 'recent': return 'Recent';
            case 'trash': return 'Trash';
            case 'my-drive-owned':
                if (currentFolder) return currentFolder.name;
                return 'My Drive';
            default:
                if (currentFolder) return currentFolder.name;
                return 'My Drive';
        }
    };

    const getEmptyMessage = () => {
        switch (viewType) {
            case 'home': return 'Welcome to Drive';
            case 'shared': return 'No files have been shared with you';
            case 'starred': return 'No starred files';
            case 'recent': return 'No recent files';
            case 'trash': return 'Trash is empty';
            case 'my-drive-owned': return 'No files in your drive';
            default: return 'This folder is empty';
        }
    };

    const getEmptyIcon = () => {
        switch (viewType) {
            case 'home': return 'home';
            case 'shared': return 'people';
            case 'starred': return 'star-border';
            case 'recent': return 'access-time';
            case 'trash': return 'delete-outline';
            case 'my-drive-owned': return 'folder';
            default: return 'folder-open';
        }
    };

    const isOwner = (file) => {
        const userId = user?.ID || user?.id || user?._id;
        return String(file?.ownerID) === String(userId);
    };

    const isSpecialView = viewType === 'recent' || viewType === 'trash';

    const handleBackToHome = () => {
        // Reset the Home stack to show home view
        navigation.dispatch(
            CommonActions.reset({
                index: 0,
                routes: [{ name: 'HomeMain', params: { viewType: 'home' } }],
            })
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.background, borderBottomColor: theme.border }]}>
                {isSpecialView ? (
                    <TouchableOpacity
                        style={styles.menuButton}
                        onPress={handleBackToHome}
                    >
                        <MaterialIcons name="arrow-back" size={24} color={theme.icon} />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={styles.menuButton}
                        onPress={() => navigation.openDrawer()}
                    >
                        <MaterialIcons name="menu" size={24} color={theme.icon} />
                    </TouchableOpacity>
                )}

                <TouchableOpacity
                    style={[styles.searchBar, { backgroundColor: theme.surfaceVariant }]}
                    onPress={() => navigation.navigate('Search')}
                >
                    <MaterialIcons name="search" size={20} color={theme.icon} />
                    <Text style={[styles.searchPlaceholder, { color: theme.textSecondary }]}>Search in Drive</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.viewToggle}
                    onPress={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
                >
                    <MaterialIcons
                        name={viewMode === 'list' ? 'grid-view' : 'view-list'}
                        size={24}
                        color={theme.icon}
                    />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.avatarButton}
                    onPress={handleLogout}
                >
                    {user?.image ? (
                        <Image source={{ uri: user.image }} style={styles.avatar} />
                    ) : (
                        <View style={[styles.avatarPlaceholder, { backgroundColor: theme.primary }]}>
                            <Text style={styles.avatarText}>
                                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {/* Breadcrumb for My Drive */}
            {(viewType === 'my-drive' || viewType === 'my-drive-owned') && folderPath.length > 0 && (
                <View style={[styles.breadcrumb, { backgroundColor: theme.surface }]}>
                    <TouchableOpacity onPress={navigateToRoot} style={styles.breadcrumbItem}>
                        <MaterialIcons name="home" size={20} color={theme.primary} />
                    </TouchableOpacity>
                    {folderPath.map((folder, index) => (
                        <React.Fragment key={folder.FID}>
                            <MaterialIcons name="chevron-right" size={20} color={theme.icon} />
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
                                    { color: theme.primary },
                                    index === folderPath.length - 1 && { color: theme.text, fontWeight: '500' }
                                ]}>
                                    {folder.name}
                                </Text>
                            </TouchableOpacity>
                        </React.Fragment>
                    ))}
                </View>
            )}

            {/* Title Bar */}
            {viewType !== 'home' && (
                <View style={styles.titleBar}>
                    {(viewType === 'my-drive' || viewType === 'my-drive-owned') && folderPath.length > 0 ? (
                        <TouchableOpacity onPress={navigateBack} style={styles.backButton}>
                            <MaterialIcons name="arrow-back" size={24} color={theme.icon} />
                        </TouchableOpacity>
                    ) : null}
                    <Text style={[styles.title, { color: theme.text }]}>{getViewTitle()}</Text>
                    {viewType === 'trash' && files.length > 0 && (
                        <TouchableOpacity onPress={handleEmptyTrash} style={styles.emptyTrashButton}>
                            <Text style={[styles.emptyTrashText, { color: theme.primary }]}>Empty trash</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}

            {/* Home View - Recent Files */}
            {viewType === 'home' ? (
                <View style={styles.homeContainer}>
                    <Text style={[styles.welcomeTitle, { color: theme.text }]}>Welcome, {user?.name?.split(' ')[0] || 'User'}</Text>
                    <Text style={[styles.sectionTitle, { color: theme.textSecondary, paddingHorizontal: 16 }]}>Recent files</Text>
                    <FileList
                        files={recentFiles}
                        onFilePress={handleFilePress}
                        onFileLongPress={handleFileLongPress}
                        selectedFile={selectedFile}
                        viewMode={viewMode}
                        loading={loading}
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        emptyMessage="No recent files"
                        emptyIcon="access-time"
                        theme={theme}
                    />
                </View>
            ) : (
                /* File List for other views */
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
                    theme={theme}
                />
            )}

            {/* FAB for creating new items */}
            {(viewType === 'home' || viewType === 'my-drive' || viewType === 'my-drive-owned') && (
                <TouchableOpacity
                    style={[styles.fab, { backgroundColor: theme.background, borderColor: theme.border }]}
                    onPress={() => setNewItemVisible(true)}
                >
                    <MaterialIcons name="add" size={24} color={theme.primary} />
                </TouchableOpacity>
            )}

            {/* Modals */}
            <FileActionSheet
                visible={actionSheetVisible}
                file={selectedFile}
                onClose={() => setActionSheetVisible(false)}
                onOpen={() => handleFilePress(selectedFile)}
                onRename={() => setRenameVisible(true)}
                onMove={openMoveModal}
                onCopy={handleCopy}
                onDownload={handleDownload}
                onShare={() => setShareVisible(true)}
                onToggleStar={handleToggleStar}
                onDelete={handleDelete}
                onRestore={handleRestore}
                onPermanentDelete={handlePermanentDelete}
                onRemoveAccess={handleRemoveAccess}
                isTrash={viewType === 'trash'}
                isOwner={isOwner(selectedFile)}
                canEdit={selectedFile?.role === 'edit'}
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
                folders={moveFolders}
                onClose={() => setMoveVisible(false)}
                onMove={handleMove}
                theme={theme}
            />

            <ShareModal
                visible={shareVisible}
                file={selectedFile}
                onClose={() => setShareVisible(false)}
            />

            <FileViewerModal
                visible={fileViewerVisible}
                file={selectedFile}
                content={fileContent}
                onClose={() => setFileViewerVisible(false)}
                onSave={handleSaveFile}
                canEdit={isOwner(selectedFile) || selectedFile?.role === 'edit'}
                theme={theme}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 8,
        paddingTop: Platform.OS === 'ios' ? Constants.statusBarHeight + 8 : StatusBar.currentHeight + 8,
        borderBottomWidth: 1,
    },
    menuButton: {
        padding: 8,
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: 10,
        marginHorizontal: 8,
    },
    searchPlaceholder: {
        marginLeft: 12,
        fontSize: 16,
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
    },
    breadcrumbItem: {
        paddingHorizontal: 4,
    },
    breadcrumbText: {
        fontSize: 14,
    },
    breadcrumbTextActive: {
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
    },
    emptyTrashButton: {
        padding: 8,
    },
    emptyTrashText: {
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
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        borderWidth: 1,
    },
    homeContainer: {
        flex: 1,
    },
    welcomeTitle: {
        fontSize: 24,
        fontWeight: '400',
        marginTop: 16,
        marginBottom: 16,
        paddingHorizontal: 16,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 12,
    },
});

export default HomeScreen;
