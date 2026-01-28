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
    Alert,
    ScrollView
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { validateEmail } from '../../utils/validation';
import { api } from '../../services/api';
import { useTheme } from '../../contexts/ThemeContext';

const ShareModal = ({ visible, file, onClose, onShared }) => {
    const { theme } = useTheme();
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [permission, setPermission] = useState('view');
    const [error, setError] = useState('');
    const [adding, setAdding] = useState(false);

    // Fetch permissions when modal opens
    useEffect(() => {
        if (visible && file) {
            fetchPermissions();
        } else {
            setPermissions([]);
            setEmail('');
            setPermission('view');
            setError('');
        }
    }, [visible, file]);

    const fetchPermissions = async () => {
        setLoading(true);
        try {
            const perms = await api.getPermissions(file.FID || file._id);
            setPermissions(perms || []);
        } catch (e) {
            setPermissions([]);
        }
        setLoading(false);
    };

    const handleShare = async () => {
        const emailError = validateEmail(email);
        if (emailError) {
            setError(emailError);
            return;
        }

        setAdding(true);
        setError('');
        try {
            await api.addPermission(file.FID || file._id, email.trim(), permission);
            setEmail('');
            await fetchPermissions();
            if (onShared) onShared();
        } catch (e) {
            setError(e.message || 'Failed to share file');
        }
        setAdding(false);
    };

    const handleUpdatePermission = async (perm, newRole) => {
        try {
            await api.updatePermission(file.FID || file._id, perm.pid || perm._id, newRole);
            await fetchPermissions();
        } catch (e) {
            Alert.alert('Error', 'Failed to update permission');
        }
    };

    const handleRemovePermission = (perm) => {
        Alert.alert(
            'Remove Access',
            `Remove access for ${perm.userName || perm.userEmail || 'this user'}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.deletePermission(file.FID || file._id, perm.pid || perm._id);
                            await fetchPermissions();
                        } catch (e) {
                            Alert.alert('Error', 'Failed to remove permission');
                        }
                    }
                }
            ]
        );
    };

    const handleClose = () => {
        setEmail('');
        setError('');
        setPermission('view');
        onClose();
    };

    if (!file) return null;

    // Filter out owner from permissions list
    const sharedPermissions = permissions.filter(p =>
        String(p.userID) !== String(file.ownerID)
    );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <Pressable style={styles.overlay} onPress={handleClose}>
                <Pressable style={[styles.dialog, { backgroundColor: theme.surface }]} onPress={e => e.stopPropagation()}>
                    <View style={[styles.header, { borderBottomColor: theme.border }]}>
                        <MaterialIcons name="person-add" size={24} color={theme.primary} />
                        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>Share "{file?.name}"</Text>
                        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                            <MaterialIcons name="close" size={24} color={theme.icon} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                        {/* Add new person section */}
                        <View style={[styles.section, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.label, { color: theme.textSecondary }]}>Add people</Text>
                            <View style={styles.addRow}>
                                <TextInput
                                    style={[styles.input, { flex: 1, backgroundColor: theme.surfaceVariant, color: theme.text }, error && styles.inputError]}
                                    placeholder="Enter email"
                                    placeholderTextColor={theme.textSecondary}
                                    value={email}
                                    onChangeText={(text) => { setEmail(text); setError(''); }}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                                <TouchableOpacity
                                    style={[styles.roleButton, { backgroundColor: theme.primaryLight }]}
                                    onPress={() => setPermission(permission === 'view' ? 'edit' : 'view')}
                                >
                                    <MaterialIcons
                                        name={permission === 'view' ? 'visibility' : 'edit'}
                                        size={18}
                                        color={theme.primary}
                                    />
                                    <Text style={[styles.roleButtonText, { color: theme.primary }]}>
                                        {permission === 'view' ? 'View' : 'Edit'}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.addButton, { backgroundColor: theme.primary }, (!email.trim() || adding) && { opacity: 0.5 }]}
                                    onPress={handleShare}
                                    disabled={!email.trim() || adding}
                                >
                                    {adding ? (
                                        <ActivityIndicator color="#FFFFFF" size="small" />
                                    ) : (
                                        <MaterialIcons name="add" size={20} color="#FFFFFF" />
                                    )}
                                </TouchableOpacity>
                            </View>
                            {error ? <Text style={styles.errorText}>{error}</Text> : null}
                        </View>

                        {/* People with access section */}
                        <View style={[styles.section, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.label, { color: theme.textSecondary }]}>People with access</Text>

                            {loading ? (
                                <View style={styles.loadingContainer}>
                                    <ActivityIndicator size="small" color={theme.primary} />
                                </View>
                            ) : (
                                <View style={styles.permissionsList}>
                                    {/* Owner */}
                                    <View style={styles.permissionItem}>
                                        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
                                            <Text style={styles.avatarText}>
                                                {(file.ownerName || 'O').charAt(0).toUpperCase()}
                                            </Text>
                                        </View>
                                        <View style={styles.userInfo}>
                                            <Text style={[styles.userName, { color: theme.text }]}>{file.ownerName || 'Owner'}</Text>
                                            <Text style={[styles.userRole, { color: theme.textSecondary }]}>Owner</Text>
                                        </View>
                                        <View style={[styles.ownerBadge, { backgroundColor: theme.surfaceVariant }]}>
                                            <Text style={[styles.ownerBadgeText, { color: theme.textSecondary }]}>Owner</Text>
                                        </View>
                                    </View>

                                    {/* Shared users */}
                                    {sharedPermissions.length === 0 ? (
                                        <View style={styles.emptyState}>
                                            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Not shared with anyone yet</Text>
                                        </View>
                                    ) : (
                                        sharedPermissions.map(perm => (
                                            <View key={perm.pid || perm._id} style={styles.permissionItem}>
                                                <View style={[styles.avatar, { backgroundColor: theme.icon }]}>
                                                    <Text style={styles.avatarText}>
                                                        {(perm.userName || perm.userEmail || 'U').charAt(0).toUpperCase()}
                                                    </Text>
                                                </View>
                                                <View style={styles.userInfo}>
                                                    <Text style={[styles.userName, { color: theme.text }]}>
                                                        {perm.userName || perm.userEmail || 'User'}
                                                    </Text>
                                                    <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{perm.userEmail || ''}</Text>
                                                </View>
                                                <TouchableOpacity
                                                    style={[styles.roleSelector, { backgroundColor: theme.surfaceVariant }]}
                                                    onPress={() => handleUpdatePermission(
                                                        perm,
                                                        perm.role === 'view' ? 'edit' : 'view'
                                                    )}
                                                >
                                                    <Text style={[styles.roleSelectorText, { color: theme.textSecondary }]}>
                                                        {perm.role === 'view' ? 'Viewer' : 'Editor'}
                                                    </Text>
                                                    <MaterialIcons name="arrow-drop-down" size={20} color={theme.icon} />
                                                </TouchableOpacity>
                                                <TouchableOpacity
                                                    style={styles.removeButton}
                                                    onPress={() => handleRemovePermission(perm)}
                                                >
                                                    <MaterialIcons name="close" size={20} color="#D93025" />
                                                </TouchableOpacity>
                                            </View>
                                        ))
                                    )}
                                </View>
                            )}
                        </View>
                    </ScrollView>

                    <View style={[styles.footer, { borderTopColor: theme.border }]}>
                        <TouchableOpacity style={[styles.doneButton, { backgroundColor: theme.primary }]} onPress={handleClose}>
                            <Text style={styles.doneButtonText}>Done</Text>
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
        padding: 16,
    },
    dialog: {
        borderRadius: 12,
        width: '100%',
        maxWidth: 450,
        maxHeight: '80%',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: '500',
        marginLeft: 12,
        flex: 1,
    },
    closeButton: {
        padding: 4,
    },
    content: {
        maxHeight: 400,
    },
    section: {
        padding: 16,
        borderBottomWidth: 1,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 12,
    },
    addRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    input: {
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
    },
    inputError: {
        borderColor: '#D93025',
        borderWidth: 1,
    },
    roleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 8,
        gap: 4,
    },
    roleButtonText: {
        fontSize: 14,
        fontWeight: '500',
    },
    addButton: {
        padding: 10,
        borderRadius: 8,
    },
    errorText: {
        color: '#D93025',
        fontSize: 12,
        marginTop: 8,
    },
    loadingContainer: {
        padding: 24,
        alignItems: 'center',
    },
    permissionsList: {
        gap: 8,
    },
    permissionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '500',
    },
    userInfo: {
        flex: 1,
        marginLeft: 12,
    },
    userName: {
        fontSize: 14,
        fontWeight: '500',
    },
    userEmail: {
        fontSize: 12,
    },
    userRole: {
        fontSize: 12,
    },
    ownerBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    ownerBadgeText: {
        fontSize: 12,
        fontWeight: '500',
    },
    roleSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderRadius: 4,
    },
    roleSelectorText: {
        fontSize: 12,
    },
    removeButton: {
        padding: 8,
        marginLeft: 4,
    },
    emptyState: {
        padding: 16,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 14,
    },
    footer: {
        padding: 16,
        borderTopWidth: 1,
        alignItems: 'flex-end',
    },
    doneButton: {
        paddingVertical: 10,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    doneButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '500',
    },
});

export default ShareModal;
