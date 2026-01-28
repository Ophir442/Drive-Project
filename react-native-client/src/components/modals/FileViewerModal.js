import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Modal,
    ScrollView,
    ActivityIndicator,
    Alert,
    Image,
    Dimensions,
    Platform,
    StatusBar
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const FileViewerModal = ({ visible, file, content, onClose, onSave, canEdit = false, theme: propTheme }) => {
    // Default theme colors if not provided
    const theme = propTheme || {
        background: '#FFFFFF',
        surface: '#F8F9FA',
        surfaceVariant: '#F1F3F4',
        text: '#202124',
        textSecondary: '#5F6368',
        primary: '#1A73E8',
        primaryLight: '#E8F0FE',
        border: '#E8EAED',
        icon: '#5F6368',
    };
    const [editedContent, setEditedContent] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [pdfUri, setPdfUri] = useState(null);
    const [pdfLoading, setPdfLoading] = useState(false);

    // Undo/Redo history
    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const isUndoRedo = useRef(false);

    // Track the last saved content to know if there are unsaved changes
    const savedContentRef = useRef('');
    const editedContentRef = useRef(editedContent);
    editedContentRef.current = editedContent;

    // Check if there are unsaved changes
    const hasUnsavedChanges = editedContent !== savedContentRef.current;

    // Prepare PDF file when modal opens with PDF content
    const preparePdfFile = async (pdfContent) => {
        try {
            setPdfLoading(true);
            // Extract base64 data from data URI
            const base64Data = pdfContent.replace(/^data:application\/pdf;base64,/, '');
            const fileUri = FileSystem.cacheDirectory + `temp_${Date.now()}.pdf`;

            await FileSystem.writeAsStringAsync(fileUri, base64Data, {
                encoding: FileSystem.EncodingType.Base64,
            });

            setPdfUri(fileUri);
        } catch (error) {
            console.error('Error preparing PDF:', error);
            Alert.alert('Error', 'Failed to load PDF');
        } finally {
            setPdfLoading(false);
        }
    };

    // Only reset when modal opens (visible changes to true)
    useEffect(() => {
        if (visible) {
            const initialContent = content !== undefined && content !== null ? content : '';
            setEditedContent(initialContent);
            editedContentRef.current = initialContent;
            savedContentRef.current = initialContent;
            setIsEditing(false);
            // Initialize history with initial content
            setHistory([initialContent]);
            setHistoryIndex(0);

            // Prepare PDF if it's a PDF file
            const isPdfFile = file?.mimeType?.includes('pdf');
            if (isPdfFile && initialContent) {
                preparePdfFile(initialContent);
            } else {
                setPdfUri(null);
            }
        } else {
            // Cleanup PDF file when modal closes
            if (pdfUri) {
                FileSystem.deleteAsync(pdfUri, { idempotent: true }).catch(() => {});
                setPdfUri(null);
            }
        }
    }, [visible]);

    // Update history when content changes (but not during undo/redo)
    const updateContent = (text) => {
        setEditedContent(text);
        editedContentRef.current = text;

        if (!isUndoRedo.current) {
            // Add to history, removing any future states if we're not at the end
            const newHistory = history.slice(0, historyIndex + 1);
            newHistory.push(text);
            // Limit history to 50 entries
            if (newHistory.length > 50) {
                newHistory.shift();
            }
            setHistory(newHistory);
            setHistoryIndex(newHistory.length - 1);
        }
        isUndoRedo.current = false;
    };

    const handleUndo = () => {
        if (historyIndex > 0) {
            isUndoRedo.current = true;
            const newIndex = historyIndex - 1;
            setHistoryIndex(newIndex);
            setEditedContent(history[newIndex]);
            editedContentRef.current = history[newIndex];
        }
    };

    const handleRedo = () => {
        if (historyIndex < history.length - 1) {
            isUndoRedo.current = true;
            const newIndex = historyIndex + 1;
            setHistoryIndex(newIndex);
            setEditedContent(history[newIndex]);
            editedContentRef.current = history[newIndex];
        }
    };

    const canUndo = historyIndex > 0;
    const canRedo = historyIndex < history.length - 1;

    const handleSave = async () => {
        const contentToSave = editedContentRef.current;

        // If content hasn't changed from last save, just exit edit mode
        if (contentToSave === savedContentRef.current) {
            setIsEditing(false);
            return;
        }

        setLoading(true);
        try {
            await onSave(file.FID, contentToSave);
            // Update saved content reference after successful save
            savedContentRef.current = contentToSave;
            setIsEditing(false);
            Alert.alert('Success', 'File saved successfully');
        } catch (err) {
            Alert.alert('Error', err.message || 'Failed to save file');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        const currentContent = editedContentRef.current;
        // Compare against last saved content, not the original prop
        if (currentContent !== savedContentRef.current) {
            Alert.alert(
                'Unsaved Changes',
                'You have unsaved changes. Do you want to save before closing?',
                [
                    { text: 'Discard', onPress: onClose, style: 'destructive' },
                    { text: 'Save', onPress: async () => { await handleSave(); onClose(); } },
                    { text: 'Cancel', style: 'cancel' }
                ]
            );
        } else {
            onClose();
        }
    };

    const isImage = file?.mimeType?.startsWith('image/');
    const isPdf = file?.mimeType?.includes('pdf');
    const isText = !isImage && !isPdf;

    const renderContent = () => {
        if (loading && !editedContent) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.primary} />
                    <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Loading file...</Text>
                </View>
            );
        }

        if (isImage && content) {
            return (
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: content }}
                        style={styles.image}
                        resizeMode="contain"
                    />
                </View>
            );
        }

        if (isPdf && content) {
            if (pdfLoading) {
                return (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={theme.primary} />
                        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Preparing PDF...</Text>
                    </View>
                );
            }

            const openPdfInViewer = async () => {
                if (pdfUri) {
                    try {
                        const isAvailable = await Sharing.isAvailableAsync();
                        if (isAvailable) {
                            await Sharing.shareAsync(pdfUri, {
                                mimeType: 'application/pdf',
                                UTI: 'com.adobe.pdf',
                            });
                        } else {
                            Alert.alert('Error', 'Sharing is not available on this device');
                        }
                    } catch (error) {
                        console.error('Error opening PDF:', error);
                        Alert.alert('Error', 'Failed to open PDF');
                    }
                }
            };

            return (
                <View style={[styles.pdfContainer, { backgroundColor: theme.surface }]}>
                    <MaterialIcons name="picture-as-pdf" size={80} color="#EA4335" />
                    <Text style={[styles.pdfFileName, { color: theme.text }]}>{file?.name}</Text>
                    <TouchableOpacity
                        style={[styles.openPdfButton, { backgroundColor: theme.primary }]}
                        onPress={openPdfInViewer}
                        disabled={!pdfUri}
                    >
                        <MaterialIcons name="open-in-new" size={24} color="#FFFFFF" />
                        <Text style={styles.openPdfButtonText}>Open PDF</Text>
                    </TouchableOpacity>
                    <Text style={[styles.pdfHint, { color: theme.textSecondary }]}>
                        Tap to open in your device's PDF viewer
                    </Text>
                </View>
            );
        }

        if (isText) {
            if (isEditing) {
                return (
                    <TextInput
                        style={[styles.textEditor, { color: theme.text, backgroundColor: theme.background }]}
                        value={editedContent}
                        onChangeText={updateContent}
                        multiline
                        textAlignVertical="top"
                        autoFocus
                    />
                );
            }

            return (
                <ScrollView style={styles.textContainer}>
                    <Text style={[styles.textContent, { color: theme.text }]}>
                        {editedContent || 'No content'}
                    </Text>
                </ScrollView>
            );
        }

        return (
            <View style={styles.unsupportedContainer}>
                <MaterialIcons name="insert-drive-file" size={64} color={theme.icon} />
                <Text style={[styles.unsupportedText, { color: theme.textSecondary }]}>
                    This file type cannot be previewed.
                </Text>
            </View>
        );
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            onRequestClose={handleClose}
        >
            <View style={[styles.container, { backgroundColor: theme.background }]}>
                <View style={[styles.header, { backgroundColor: theme.background, borderBottomColor: theme.border }]}>
                    <TouchableOpacity onPress={handleClose} style={styles.headerButton}>
                        <MaterialIcons name="close" size={24} color={theme.icon} />
                    </TouchableOpacity>

                    <View style={styles.headerTitle}>
                        <Text style={[styles.fileName, { color: theme.text }]} numberOfLines={1}>
                            {file?.name}
                        </Text>
                        {hasUnsavedChanges && <Text style={styles.unsavedBadge}>Unsaved</Text>}
                    </View>

                    {isText && canEdit && (
                        isEditing ? (
                            <View style={styles.editingButtons}>
                                {/* Undo button */}
                                <TouchableOpacity
                                    onPress={handleUndo}
                                    style={[styles.headerButton, !canUndo && styles.buttonDisabled]}
                                    disabled={!canUndo}
                                >
                                    <MaterialIcons
                                        name="undo"
                                        size={24}
                                        color={canUndo ? theme.icon : theme.border}
                                    />
                                </TouchableOpacity>

                                {/* Redo button */}
                                <TouchableOpacity
                                    onPress={handleRedo}
                                    style={[styles.headerButton, !canRedo && styles.buttonDisabled]}
                                    disabled={!canRedo}
                                >
                                    <MaterialIcons
                                        name="redo"
                                        size={24}
                                        color={canRedo ? theme.icon : theme.border}
                                    />
                                </TouchableOpacity>

                                {/* Save button */}
                                <TouchableOpacity
                                    onPress={handleSave}
                                    style={styles.headerButton}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <ActivityIndicator color={theme.primary} size="small" />
                                    ) : (
                                        <MaterialIcons name="check" size={24} color={theme.primary} />
                                    )}
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity
                                onPress={() => setIsEditing(true)}
                                style={styles.headerButton}
                            >
                                <MaterialIcons name="edit" size={24} color={theme.icon} />
                            </TouchableOpacity>
                        )
                    )}
                </View>

                <View style={[styles.content, { backgroundColor: theme.background }]}>
                    {renderContent()}
                </View>
            </View>
        </Modal>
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
        paddingVertical: 12,
        paddingTop: Platform.OS === 'ios' ? Constants.statusBarHeight + 12 : (StatusBar.currentHeight || 0) + 12,
        borderBottomWidth: 1,
    },
    headerButton: {
        padding: 8,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    headerTitle: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 8,
    },
    fileName: {
        fontSize: 18,
        fontWeight: '500',
        flex: 1,
    },
    unsavedBadge: {
        fontSize: 12,
        color: '#FBBC04',
        fontWeight: '500',
        marginLeft: 8,
        backgroundColor: '#FEF7E0',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    editingButtons: {
        flexDirection: 'row',
        alignItems: 'center',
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
    imageContainer: {
        flex: 1,
        backgroundColor: '#202124',
        justifyContent: 'center',
        alignItems: 'center',
    },
    image: {
        width: SCREEN_WIDTH,
        height: '100%',
    },
    pdfViewer: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    pdfContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    pdfFileName: {
        fontSize: 18,
        fontWeight: '500',
        marginTop: 16,
        marginBottom: 24,
        textAlign: 'center',
    },
    openPdfButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 28,
        borderRadius: 24,
    },
    openPdfButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
    pdfHint: {
        marginTop: 16,
        fontSize: 14,
        textAlign: 'center',
    },
    textContainer: {
        flex: 1,
        padding: 16,
    },
    textContent: {
        fontSize: 14,
        lineHeight: 22,
        fontFamily: 'monospace',
    },
    textEditor: {
        flex: 1,
        padding: 16,
        fontSize: 14,
        lineHeight: 22,
        fontFamily: 'monospace',
        textAlignVertical: 'top',
    },
    unsupportedContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    unsupportedText: {
        marginTop: 16,
        fontSize: 16,
        textAlign: 'center',
    },
});

export default FileViewerModal;
