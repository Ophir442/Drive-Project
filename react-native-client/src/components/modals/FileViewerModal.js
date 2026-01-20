import React, { useState, useEffect } from 'react';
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
    Dimensions
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const FileViewerModal = ({ visible, file, content, onClose, onSave, canEdit = false }) => {
    const [editedContent, setEditedContent] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    useEffect(() => {
        if (content !== undefined && content !== null) {
            setEditedContent(content);
        }
        setIsEditing(false);
        setHasChanges(false);
    }, [content, visible]);

    const handleSave = async () => {
        if (!hasChanges) {
            setIsEditing(false);
            return;
        }

        setLoading(true);
        try {
            await onSave(file.FID, editedContent);
            setIsEditing(false);
            setHasChanges(false);
            Alert.alert('Success', 'File saved successfully');
        } catch (err) {
            Alert.alert('Error', err.message || 'Failed to save file');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (hasChanges) {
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
                    <ActivityIndicator size="large" color="#1A73E8" />
                    <Text style={styles.loadingText}>Loading file...</Text>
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

        if (isPdf) {
            return (
                <View style={styles.unsupportedContainer}>
                    <MaterialIcons name="picture-as-pdf" size={64} color="#EA4335" />
                    <Text style={styles.unsupportedText}>
                        PDF viewing is not supported in the app.
                    </Text>
                </View>
            );
        }

        if (isText) {
            if (isEditing) {
                return (
                    <TextInput
                        style={styles.textEditor}
                        value={editedContent}
                        onChangeText={(text) => {
                            setEditedContent(text);
                            setHasChanges(text !== content);
                        }}
                        multiline
                        textAlignVertical="top"
                        autoFocus
                    />
                );
            }

            return (
                <ScrollView style={styles.textContainer}>
                    <Text style={styles.textContent}>
                        {content || 'No content'}
                    </Text>
                </ScrollView>
            );
        }

        return (
            <View style={styles.unsupportedContainer}>
                <MaterialIcons name="insert-drive-file" size={64} color="#5F6368" />
                <Text style={styles.unsupportedText}>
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
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleClose} style={styles.headerButton}>
                        <MaterialIcons name="close" size={24} color="#5F6368" />
                    </TouchableOpacity>

                    <View style={styles.headerTitle}>
                        <Text style={styles.fileName} numberOfLines={1}>
                            {file?.name}
                        </Text>
                        {hasChanges && <Text style={styles.unsavedBadge}>Unsaved</Text>}
                    </View>

                    {isText && canEdit && (
                        isEditing ? (
                            <TouchableOpacity
                                onPress={handleSave}
                                style={styles.headerButton}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#1A73E8" size="small" />
                                ) : (
                                    <MaterialIcons name="check" size={24} color="#1A73E8" />
                                )}
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                onPress={() => setIsEditing(true)}
                                style={styles.headerButton}
                            >
                                <MaterialIcons name="edit" size={24} color="#5F6368" />
                            </TouchableOpacity>
                        )
                    )}
                </View>

                <View style={styles.content}>
                    {renderContent()}
                </View>
            </View>
        </Modal>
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
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E8EAED',
        backgroundColor: '#FFFFFF',
    },
    headerButton: {
        padding: 8,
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
        color: '#202124',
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
    textContainer: {
        flex: 1,
        padding: 16,
    },
    textContent: {
        fontSize: 14,
        lineHeight: 22,
        color: '#202124',
        fontFamily: 'monospace',
    },
    textEditor: {
        flex: 1,
        padding: 16,
        fontSize: 14,
        lineHeight: 22,
        color: '#202124',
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
        color: '#5F6368',
        textAlign: 'center',
    },
});

export default FileViewerModal;
