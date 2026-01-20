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

const FileActionSheet = ({
    visible,
    file,
    onClose,
    onOpen,
    onRename,
    onMove,
    onCopy,
    onShare,
    onToggleStar,
    onDelete,
    onRestore,
    onPermanentDelete,
    onRemoveAccess,
    isTrash = false,
    isOwner = true
}) => {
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

        if (isOwner) {
            actions.push(
                { icon: 'edit', label: 'Rename', onPress: onRename },
                { icon: 'drive-file-move', label: 'Move', onPress: onMove },
                { icon: 'content-copy', label: 'Make a copy', onPress: onCopy },
                { icon: 'person-add', label: 'Share', onPress: onShare }
            );
        }

        actions.push({
            icon: file.starred ? 'star' : 'star-border',
            label: file.starred ? 'Remove from starred' : 'Add to starred',
            onPress: onToggleStar
        });

        if (isOwner) {
            actions.push({ icon: 'delete', label: 'Remove', onPress: onDelete, destructive: true });
        } else {
            actions.push({ icon: 'remove-circle-outline', label: 'Remove access', onPress: onRemoveAccess, destructive: true });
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
                <Pressable style={styles.sheet}>
                    <View style={styles.header}>
                        <View style={styles.handle} />
                        <Text style={styles.fileName} numberOfLines={1}>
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
                                    color={action.destructive ? '#D93025' : '#5F6368'}
                                />
                                <Text style={[
                                    styles.actionLabel,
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
        backgroundColor: '#FFFFFF',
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
        borderBottomColor: '#E8EAED',
    },
    handle: {
        width: 40,
        height: 4,
        backgroundColor: '#DADCE0',
        borderRadius: 2,
        marginBottom: 16,
    },
    fileName: {
        fontSize: 16,
        fontWeight: '500',
        color: '#202124',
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
        color: '#202124',
    },
    destructiveLabel: {
        color: '#D93025',
    },
});

export default FileActionSheet;
