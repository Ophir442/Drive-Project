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
import { useTheme } from '../../contexts/ThemeContext';

const RenameModal = ({ visible, file, onClose, onRename }) => {
    const { theme } = useTheme();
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
                <Pressable style={[styles.dialog, { backgroundColor: theme.surface }]}>
                    <Text style={[styles.title, { color: theme.text }]}>Rename</Text>

                    <TextInput
                        style={[styles.input, { backgroundColor: theme.surfaceVariant, color: theme.text }, error && styles.inputError]}
                        value={name}
                        onChangeText={(text) => {
                            setName(text);
                            setError('');
                        }}
                        placeholderTextColor={theme.textSecondary}
                        autoFocus
                        selectTextOnFocus
                    />
                    {error && <Text style={styles.errorText}>{error}</Text>}

                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={onClose}
                        >
                            <Text style={[styles.cancelButtonText, { color: theme.primary }]}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.renameButton, { backgroundColor: theme.primary }, loading && { opacity: 0.5 }]}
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
        borderRadius: 12,
        padding: 24,
        width: '100%',
        maxWidth: 400,
    },
    title: {
        fontSize: 20,
        fontWeight: '500',
        marginBottom: 16,
    },
    input: {
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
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
        fontWeight: '500',
    },
    renameButton: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    renameButtonText: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '500',
    },
});

export default RenameModal;
