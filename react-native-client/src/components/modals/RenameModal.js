import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Modal,
    Pressable,
    ActivityIndicator,
    Alert
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { validateFileName } from '../../utils/validation';

const RenameModal = ({ visible, file, onClose, onRename }) => {
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (file) {
            setName(file.name);
            setError('');
        }
    }, [file]);

    const handleRename = async () => {
        const validationError = validateFileName(name);
        if (validationError) {
            setError(validationError);
            return;
        }

        if (name === file.name) {
            onClose();
            return;
        }

        setLoading(true);
        try {
            await onRename(file.FID, name);
            onClose();
        } catch (err) {
            Alert.alert('Error', err.message || 'Failed to rename');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable style={styles.dialog}>
                    <Text style={styles.title}>Rename</Text>

                    <TextInput
                        style={[styles.input, error && styles.inputError]}
                        value={name}
                        onChangeText={(text) => {
                            setName(text);
                            setError('');
                        }}
                        autoFocus
                        selectTextOnFocus
                    />
                    {error && <Text style={styles.errorText}>{error}</Text>}

                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={onClose}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.renameButton, loading && styles.buttonDisabled]}
                            onPress={handleRename}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" size="small" />
                            ) : (
                                <Text style={styles.renameButtonText}>Rename</Text>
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
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 24,
        width: '100%',
        maxWidth: 400,
    },
    title: {
        fontSize: 20,
        fontWeight: '500',
        color: '#202124',
        marginBottom: 16,
    },
    input: {
        backgroundColor: '#F1F3F4',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        color: '#202124',
    },
    inputError: {
        borderColor: '#D93025',
        borderWidth: 1,
    },
    errorText: {
        color: '#D93025',
        fontSize: 12,
        marginTop: 8,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 24,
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
    renameButton: {
        backgroundColor: '#1A73E8',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    buttonDisabled: {
        backgroundColor: '#A8C7FA',
    },
    renameButtonText: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '500',
    },
});

export default RenameModal;
