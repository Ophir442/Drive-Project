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
    Alert
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { validateEmail } from '../../utils/validation';

const ShareModal = ({ visible, file, onClose, onShare }) => {
    const [email, setEmail] = useState('');
    const [permission, setPermission] = useState('view');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleShare = async () => {
        const emailError = validateEmail(email);
        if (emailError) {
            setError(emailError);
            return;
        }

        setLoading(true);
        try {
            await onShare(file.FID, email, permission);
            setEmail('');
            setError('');
            Alert.alert('Success', `File shared with ${email}`);
            onClose();
        } catch (err) {
            Alert.alert('Error', err.message || 'Failed to share file');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setEmail('');
        setError('');
        setPermission('view');
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <Pressable style={styles.overlay} onPress={handleClose}>
                <Pressable style={styles.dialog}>
                    <View style={styles.header}>
                        <MaterialIcons name="person-add" size={24} color="#1A73E8" />
                        <Text style={styles.title}>Share "{file?.name}"</Text>
                    </View>

                    <View style={styles.form}>
                        <Text style={styles.label}>Email address</Text>
                        <TextInput
                            style={[styles.input, error && styles.inputError]}
                            placeholder="Enter email address"
                            placeholderTextColor="#9AA0A6"
                            value={email}
                            onChangeText={(text) => {
                                setEmail(text);
                                setError('');
                            }}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoFocus
                        />
                        {error && <Text style={styles.errorText}>{error}</Text>}

                        <Text style={styles.label}>Permission</Text>
                        <View style={styles.permissionRow}>
                            <TouchableOpacity
                                style={[
                                    styles.permissionOption,
                                    permission === 'view' && styles.permissionSelected
                                ]}
                                onPress={() => setPermission('view')}
                            >
                                <MaterialIcons
                                    name="visibility"
                                    size={20}
                                    color={permission === 'view' ? '#1A73E8' : '#5F6368'}
                                />
                                <Text style={[
                                    styles.permissionText,
                                    permission === 'view' && styles.permissionTextSelected
                                ]}>
                                    Viewer
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.permissionOption,
                                    permission === 'edit' && styles.permissionSelected
                                ]}
                                onPress={() => setPermission('edit')}
                            >
                                <MaterialIcons
                                    name="edit"
                                    size={20}
                                    color={permission === 'edit' ? '#1A73E8' : '#5F6368'}
                                />
                                <Text style={[
                                    styles.permissionText,
                                    permission === 'edit' && styles.permissionTextSelected
                                ]}>
                                    Editor
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.permissionDescription}>
                            <MaterialIcons name="info-outline" size={16} color="#5F6368" />
                            <Text style={styles.descriptionText}>
                                {permission === 'view'
                                    ? 'Viewers can only view the file'
                                    : 'Editors can view and edit the file'}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={handleClose}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.shareButton, loading && styles.buttonDisabled]}
                            onPress={handleShare}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" size="small" />
                            ) : (
                                <Text style={styles.shareButtonText}>Share</Text>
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
        width: '100%',
        maxWidth: 400,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E8EAED',
    },
    title: {
        fontSize: 18,
        fontWeight: '500',
        color: '#202124',
        marginLeft: 12,
        flex: 1,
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
    errorText: {
        color: '#D93025',
        fontSize: 12,
        marginTop: -12,
        marginBottom: 16,
    },
    permissionRow: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    permissionOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E8EAED',
        marginRight: 12,
    },
    permissionSelected: {
        backgroundColor: '#E8F0FE',
        borderColor: '#1A73E8',
    },
    permissionText: {
        fontSize: 14,
        color: '#5F6368',
        marginLeft: 8,
    },
    permissionTextSelected: {
        color: '#1A73E8',
        fontWeight: '500',
    },
    permissionDescription: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        padding: 12,
        borderRadius: 8,
    },
    descriptionText: {
        fontSize: 13,
        color: '#5F6368',
        marginLeft: 8,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#E8EAED',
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
    shareButton: {
        backgroundColor: '#1A73E8',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    buttonDisabled: {
        backgroundColor: '#A8C7FA',
    },
    shareButtonText: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '500',
    },
});

export default ShareModal;
