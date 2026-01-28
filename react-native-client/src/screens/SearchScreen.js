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
import { api } from '../services/api';
import FileList from '../components/FileList';
import FileActionSheet from '../components/FileActionSheet';
import FileViewerModal from '../components/modals/FileViewerModal';
import { useAuth } from '../contexts/AuthContext';

const SearchScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [actionSheetVisible, setActionSheetVisible] = useState(false);
    const [fileViewerVisible, setFileViewerVisible] = useState(false);
    const [fileContent, setFileContent] = useState('');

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

    const isOwner = (file) => file?.ownerID === user?.id;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <MaterialIcons name="arrow-back" size={24} color="#5F6368" />
                </TouchableOpacity>

                <View style={styles.searchInputContainer}>
                    <MaterialIcons name="search" size={20} color="#5F6368" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search in Drive"
                        placeholderTextColor="#9AA0A6"
                        value={query}
                        onChangeText={setQuery}
                        autoFocus
                        returnKeyType="search"
                    />
                    {query.length > 0 && (
                        <TouchableOpacity onPress={() => setQuery('')}>
                            <MaterialIcons name="close" size={20} color="#5F6368" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <View style={styles.content}>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#1A73E8" />
                        <Text style={styles.loadingText}>Searching...</Text>
                    </View>
                ) : searched && results.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <MaterialIcons name="search-off" size={64} color="#DADCE0" />
                        <Text style={styles.emptyTitle}>No results found</Text>
                        <Text style={styles.emptySubtitle}>
                            Try different keywords or check the spelling
                        </Text>
                    </View>
                ) : !searched ? (
                    <View style={styles.emptyContainer}>
                        <MaterialIcons name="search" size={64} color="#DADCE0" />
                        <Text style={styles.emptyTitle}>Search your Drive</Text>
                        <Text style={styles.emptySubtitle}>
                            Search by file name or content
                        </Text>
                    </View>
                ) : (
                    <>
                        <Text style={styles.resultsCount}>
                            {results.length} result{results.length !== 1 ? 's' : ''}
                        </Text>
                        <FileList
                            files={results}
                            onFilePress={handleFilePress}
                            onFileLongPress={handleFileLongPress}
                            selectedFile={selectedFile}
                            viewMode="list"
                        />
                    </>
                )}
            </View>

            <FileActionSheet
                visible={actionSheetVisible}
                file={selectedFile}
                onClose={() => setActionSheetVisible(false)}
                onOpen={() => handleFilePress(selectedFile)}
                onToggleStar={handleToggleStar}
                onDelete={handleDelete}
                isOwner={isOwner(selectedFile)}
            />

            <FileViewerModal
                visible={fileViewerVisible}
                file={selectedFile}
                content={fileContent}
                onClose={() => setFileViewerVisible(false)}
                canEdit={false}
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
    backButton: {
        padding: 8,
    },
    searchInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F3F4',
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: 10,
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#202124',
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
        color: '#5F6368',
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
        color: '#202124',
    },
    emptySubtitle: {
        marginTop: 8,
        fontSize: 14,
        color: '#5F6368',
        textAlign: 'center',
    },
    resultsCount: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 14,
        color: '#5F6368',
    },
});

export default SearchScreen;
