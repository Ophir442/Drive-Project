import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    Platform,
    StatusBar
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { api } from '../services/api';
import FileList from '../components/FileList';
import FileActionSheet from '../components/FileActionSheet';
import FileViewerModal from '../components/modals/FileViewerModal';
import ShareModal from '../components/modals/ShareModal';
import RenameModal from '../components/modals/RenameModal';
import MoveModal from '../components/modals/MoveModal';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const SearchScreen = ({ navigation }) => {
    const { user } = useAuth();
    const { theme } = useTheme();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [actionSheetVisible, setActionSheetVisible] = useState(false);
    const [fileViewerVisible, setFileViewerVisible] = useState(false);
    const [fileContent, setFileContent] = useState('');
    const [shareVisible, setShareVisible] = useState(false);
    const [renameVisible, setRenameVisible] = useState(false);
    const [moveVisible, setMoveVisible] = useState(false);
    const [moveFolders, setMoveFolders] = useState([]);

    const debounce = (func, wait) => {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), wait);
        };
    };

    const performSearch = async (searchQuery) => {
        if (!searchQuery.trim()) {
            setResults([]);
            setSearched(false);
            return;
        }

        setLoading(true);
        setSearched(true);
        try {
            const searchResults = await api.searchFiles(searchQuery);
            setResults(searchResults);
        } catch (error) {
            Alert.alert('Error', 'Search failed');
            setResults([]);
        } finally {
            setLoading(false);
        }
    };

    const debouncedSearch = useCallback(debounce(performSearch, 500), []);

    useEffect(() => {
        debouncedSearch(query);
    }, [query]);

    const handleFilePress = async (file) => {
        if (file.isDir) {
            navigation.navigate('Home', { viewType: 'my-drive' });
        } else {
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

    const handleToggleStar = async () => {
        if (!selectedFile) return;
        try {
            await api.toggleStar(selectedFile.FID);
            performSearch(query);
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
                            performSearch(query);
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
                            performSearch(query);
                        } catch (error) {
                            Alert.alert('Error', 'Failed to remove file');
                        }
                    }
                }
            ]
        );
    };

    const handleRename = async (fileId, newName) => {
        await api.updateFile(fileId, { newNameOfFile: newName });
        performSearch(query);
    };

    const handleMove = async (fileId, parentId) => {
        await api.updateFile(fileId, { newParentID: parentId });
        performSearch(query);
    };

    const openMoveModal = async () => {
        try {
            const allFilesData = await api.getFiles();
            const folders = allFilesData.filter(f => f.isDir);
            setMoveFolders(folders);
            setMoveVisible(true);
        } catch (error) {
            Alert.alert('Error', 'Failed to load folders');
        }
    };

    const handleCopy = async () => {
        if (!selectedFile) return;
        try {
            await api.copyFile(selectedFile.FID);
            performSearch(query);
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

    const isOwner = (file) => {
        const userId = user?.ID || user?.id || user?._id;
        return String(file?.ownerID) === String(userId);
    };

    const handleSaveFile = async (fileId, content) => {
        await api.updateFile(fileId, { newContent: content });
        performSearch(query);
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={[styles.header, { backgroundColor: theme.background, borderBottomColor: theme.border }]}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <MaterialIcons name="arrow-back" size={24} color={theme.icon} />
                </TouchableOpacity>

                <View style={[styles.searchInputContainer, { backgroundColor: theme.surfaceVariant }]}>
                    <MaterialIcons name="search" size={20} color={theme.icon} />
                    <TextInput
                        style={[styles.searchInput, { color: theme.text }]}
                        placeholder="Search in Drive"
                        placeholderTextColor={theme.textSecondary}
                        value={query}
                        onChangeText={setQuery}
                        autoFocus
                        returnKeyType="search"
                    />
                    {query.length > 0 && (
                        <TouchableOpacity onPress={() => setQuery('')}>
                            <MaterialIcons name="close" size={20} color={theme.icon} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <View style={styles.content}>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={theme.primary} />
                        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Searching...</Text>
                    </View>
                ) : searched && results.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <MaterialIcons name="search-off" size={64} color={theme.border} />
                        <Text style={[styles.emptyTitle, { color: theme.text }]}>No results found</Text>
                        <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                            Try different keywords or check the spelling
                        </Text>
                    </View>
                ) : !searched ? (
                    <View style={styles.emptyContainer}>
                        <MaterialIcons name="search" size={64} color={theme.border} />
                        <Text style={[styles.emptyTitle, { color: theme.text }]}>Search your Drive</Text>
                        <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                            Search by file name or content
                        </Text>
                    </View>
                ) : (
                    <>
                        <Text style={[styles.resultsCount, { color: theme.textSecondary }]}>
                            {results.length} result{results.length !== 1 ? 's' : ''}
                        </Text>
                        <FileList
                            files={results}
                            onFilePress={handleFilePress}
                            onFileLongPress={handleFileLongPress}
                            selectedFile={selectedFile}
                            viewMode="list"
                            theme={theme}
                        />
                    </>
                )}
            </View>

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
                onRemoveAccess={handleRemoveAccess}
                isOwner={isOwner(selectedFile)}
                canEdit={selectedFile?.role === 'edit'}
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

            <ShareModal
                visible={shareVisible}
                file={selectedFile}
                onClose={() => setShareVisible(false)}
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
    backButton: {
        padding: 8,
    },
    searchInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: 10,
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        marginLeft: 12,
        marginRight: 8,
    },
    content: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    emptyTitle: {
        marginTop: 16,
        fontSize: 18,
        fontWeight: '500',
    },
    emptySubtitle: {
        marginTop: 8,
        fontSize: 14,
        textAlign: 'center',
    },
    resultsCount: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 14,
    },
});

export default SearchScreen;
