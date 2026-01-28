import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Modal,
    Pressable,
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
    TouchableWithoutFeedback
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { validateFileName } from '../../utils/validation';

const NewItemModal = ({ visible, onClose, onCreate, parentId }) => {
    const [itemType, setItemType] = useState(null); // 'folder', 'file', 'upload'
    const [name, setName] = useState('');
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const reset = () => {
        setItemType(null);
        setName('');
        setContent('');
        setError('');
    };

    const handleClose = () => {
        reset();
        onClose();
    };

    const handleCreate = async () => {
        const validationError = validateFileName(name);
        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);
        try {
            await onCreate({
                nameOfFile: itemType === 'file' && !name.includes('.') ? `${name}.txt` : name,
                isDir: itemType === 'folder',
                content: itemType === 'file' ? content : '',
                parentID: parentId || '',
                mimeType: itemType === 'file' ? 'text/plain' : undefined
            });
            handleClose();
        } catch (err) {
            Alert.alert('Error', err.message || 'Failed to create item');
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: '*/*',
                copyToCacheDirectory: true
            });

            if (result.canceled) return;

            const pickedFile = result.assets[0];
            setLoading(true);

            let fileContent = '';
            let mimeType = pickedFile.mimeType || 'application/octet-stream';

            const fileRef = new File(pickedFile.uri);

            // Read file content based on type using the new class methods
            if (pickedFile.mimeType?.startsWith('image/') || pickedFile.mimeType?.includes('pdf')) {
                const base64Data = fileRef.base64();
                fileContent = `data:${mimeType};base64,${base64Data}`;
            } else {
                fileContent = fileRef.text();
            }

            await onCreate({
                nameOfFile: pickedFile.name,
                isDir: false,
                content: fileContent,
                parentID: parentId || '',
                mimeType
            });
            handleClose();
        } catch (err) {
            console.error(err);
            Alert.alert('Error', err.message || 'Failed to upload file');
        } finally {
            setLoading(false);
        }
    };

    if (!itemType) {
        return (
            <Modal
                visible={visible}
                transparent
                animationType="slide"
                onRequestClose={handleClose}
            >
                <Pressable style={styles.overlay} onPress={handleClose}>
                    <Pressable style={styles.sheet}>
                        <View style={styles.header}>
                            <View style={styles.handle} />
                            <Text style={styles.title}>Create new</Text>
                        </View>

                        <View style={styles.options}>
                            <TouchableOpacity
                                style={styles.optionItem}
                                onPress={() => setItemType('folder')}
                            >
                                <View style={[styles.optionIcon, { backgroundColor: '#E8EAED' }]}>
                                    <MaterialIcons name="create-new-folder" size={24} color="#5F6368" />
                                </View>
                                <Text style={styles.optionLabel}>Folder</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.optionItem}
                                onPress={handleUpload}
                            >
                                <View style={[styles.optionIcon, { backgroundColor: '#E8F0FE' }]}>
                                    <MaterialIcons name="upload-file" size={24} color="#1A73E8" />
                                </View>
                                <Text style={styles.optionLabel}>Upload</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.optionItem}
                                onPress={() => setItemType('file')}
                            >
                                <View style={[styles.optionIcon, { backgroundColor: '#E6F4EA' }]}>
                                    <MaterialIcons name="note-add" size={24} color="#34A853" />
                                </View>
                                <Text style={styles.optionLabel}>Text File</Text>
                            </TouchableOpacity>
                        </View>

                        {loading && (
                            <View style={styles.loadingOverlay}>
                                <ActivityIndicator size="large" color="#1A73E8" />
                                <Text style={styles.loadingText}>Uploading...</Text>
                            </View>
                        )}
                    </Pressable>
                </Pressable>
            </Modal>
        );
    }

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={handleClose}
        >
            <Pressable style={styles.overlay} onPress={handleClose}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={{ width: '100%' }}
                >
                    <Pressable style={styles.sheet}>
                        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                            <View>
                                <View style={styles.header}>
                                    <TouchableOpacity onPress={reset} style={styles.backButton}>
                                        <MaterialIcons name="arrow-back" size={24} color="#5F6368" />
                                    </TouchableOpacity>
                                    <Text style={styles.title}>
                                        {itemType === 'folder' ? 'New folder' : 'New text file'}
                                    </Text>
                                </View>

                                <View style={styles.form}>
                                    <Text style={styles.label}>Name</Text>
                                    <TextInput
                                        style={[styles.input, error && styles.inputError]}
                                        placeholder={itemType === 'folder' ? 'Folder name' : 'File name'}
                                        placeholderTextColor="#9AA0A6"
                                        value={name}
                                        onChangeText={(text) => {
                                            setName(text);
                                            setError('');
                                        }}
                                        autoFocus
                                    />
                                    {error && <Text style={styles.errorText}>{error}</Text>}

                                    {itemType === 'file' && (
                                        <>
                                            <Text style={styles.label}>Content (optional)</Text>
                                            <TextInput
                                                style={[styles.input, styles.contentInput]}
                                                placeholder="Enter file content..."
                                                placeholderTextColor="#9AA0A6"
                                                value={content}
                                                onChangeText={setContent}
                                                multiline
                                                textAlignVertical="top"
                                            />
                                        </>
                                    )}

                                    <View style={styles.buttonRow}>
                                        <TouchableOpacity
                                            style={styles.cancelButton}
                                            onPress={handleClose}
                                        >
                                            <Text style={styles.cancelButtonText}>Cancel</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={[styles.createButton, loading && styles.buttonDisabled]}
                                            onPress={handleCreate}
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <ActivityIndicator color="#FFFFFF" size="small" />
                                            ) : (
                                                <Text style={styles.createButtonText}>Create</Text>
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </Pressable>
                </KeyboardAvoidingView>
            </Pressable>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        paddingBottom: 24,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 16,
        paddingBottom: 16,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E8EAED',
    },
    handle: {
        position: 'absolute',
        top: 8,
        left: '50%',
        marginLeft: -20,
        width: 40,
        height: 4,
        backgroundColor: '#DADCE0',
        borderRadius: 2,
    },
    backButton: {
        marginRight: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: '500',
        color: '#202124',
    },
    options: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 24,
        paddingHorizontal: 16,
    },
    optionItem: {
        alignItems: 'center',
    },
    optionIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    optionLabel: {
        fontSize: 14,
        color: '#202124',
    },
    form: {
        padding: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#202124',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F1F3F4',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        color: '#202124',
        marginBottom: 16,
    },
    inputError: {
        borderColor: '#D93025',
        borderWidth: 1,
    },
    contentInput: {
        height: 120,
        textAlignVertical: 'top',
    },
    errorText: {
        color: '#D93025',
        fontSize: 12,
        marginTop: -12,
        marginBottom: 16,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 8,
    },
    cancelButton: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        marginRight: 12,
    },
    cancelButtonText: {
        fontSize: 16,
        color: '#1A73E8',
        fontWeight: '500',
    },
    createButton: {
        backgroundColor: '#1A73E8',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    buttonDisabled: {
        backgroundColor: '#A8C7FA',
    },
    createButtonText: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '500',
    },
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#5F6368',
    },
});

export default NewItemModal;
