import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Modal,
    Pressable
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

const FileActionSheet = ({
    visible,
    file,
    onClose,
    onOpen,
    onRename,
    onMove,
    onCopy,
    onDownload,
    onShare,
    onToggleStar,
    onDelete,
    onRestore,
    onPermanentDelete,
    onRemoveAccess,
    isTrash = false,
    isOwner = true,
    canEdit = false
}) => {
    const { theme } = useTheme();

    if (!file) return null;

    const actions = [];

    if (isTrash) {
        actions.push(
            { icon: 'restore', label: 'Restore', onPress: onRestore },
            { icon: 'delete-forever', label: 'Delete forever', onPress: onPermanentDelete, destructive: true }
        );
    } else {
        if (!file.isDir) {
            actions.push({ icon: 'open-in-new', label: 'Open', onPress: onOpen });
        }

        // Users with edit permission OR owners can rename and move
        if (isOwner || canEdit) {
            actions.push(
                { icon: 'edit', label: 'Rename', onPress: onRename },
                { icon: 'drive-file-move', label: 'Move', onPress: onMove }
            );
        }

        // Only owners can share
        if (isOwner) {
            actions.push({ icon: 'person-add', label: 'Share', onPress: onShare });
        }

        if (!file.isDir) {
            actions.push({ icon: 'content-copy', label: 'Make a copy', onPress: onCopy });
            actions.push({ icon: 'file-download', label: 'Download', onPress: onDownload });
        }

        actions.push({
            icon: file.starred ? 'star' : 'star-border',
            label: file.starred ? 'Remove from starred' : 'Add to starred',
            onPress: onToggleStar
        });

        // Owners can move to trash, non-owners can remove from their shared files
        if (isOwner) {
            actions.push({ icon: 'delete', label: 'Move to Trash', onPress: onDelete, destructive: true });
        } else {
            actions.push({ icon: 'remove-circle-outline', label: 'Remove', onPress: onRemoveAccess, destructive: true });
        }
    }

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable style={[styles.sheet, { backgroundColor: theme.surface }]}>
                    <View style={[styles.header, { borderBottomColor: theme.border }]}>
                        <View style={[styles.handle, { backgroundColor: theme.border }]} />
                        <Text style={[styles.fileName, { color: theme.text }]} numberOfLines={1}>
                            {file.name}
                        </Text>
                    </View>

                    <View style={styles.actions}>
                        {actions.map((action, index) => (
                            <TouchableOpacity
                                key={index}
                                style={styles.actionItem}
                                onPress={() => {
                                    onClose();
                                    action.onPress();
                                }}
                            >
                                <MaterialIcons
                                    name={action.icon}
                                    size={24}
                                    color={action.destructive ? '#D93025' : theme.icon}
                                />
                                <Text style={[
                                    styles.actionLabel,
                                    { color: theme.text },
                                    action.destructive && styles.destructiveLabel
                                ]}>
                                    {action.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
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
        justifyContent: 'flex-end',
    },
    sheet: {
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        paddingBottom: 24,
        maxHeight: '80%',
    },
    header: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 16,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        marginBottom: 16,
    },
    fileName: {
        fontSize: 16,
        fontWeight: '500',
    },
    actions: {
        paddingTop: 8,
    },
    actionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 24,
    },
    actionLabel: {
        marginLeft: 24,
        fontSize: 16,
    },
    destructiveLabel: {
        color: '#D93025',
    },
});

export default FileActionSheet;
