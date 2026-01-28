import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const getFileIcon = (file) => {
    if (file.isDir) {
        return { name: 'folder', color: '#5F6368' };
    }

    const mimeType = file.mimeType || '';
    if (mimeType.startsWith('image/')) {
        return { name: 'image', color: '#4285F4' };
    }
    if (mimeType.includes('pdf')) {
        return { name: 'picture-as-pdf', color: '#EA4335' };
    }
    if (mimeType.includes('word') || mimeType.includes('document')) {
        return { name: 'description', color: '#4285F4' };
    }
    if (mimeType.includes('sheet') || mimeType.includes('excel')) {
        return { name: 'table-chart', color: '#34A853' };
    }
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) {
        return { name: 'slideshow', color: '#FBBC04' };
    }
    if (mimeType.startsWith('video/')) {
        return { name: 'videocam', color: '#EA4335' };
    }
    if (mimeType.startsWith('audio/')) {
        return { name: 'audiotrack', color: '#9C27B0' };
    }
    if (mimeType.includes('text') || mimeType.includes('plain')) {
        return { name: 'article', color: '#4285F4' };
    }

    return { name: 'insert-drive-file', color: '#5F6368' };
};

const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    if (diffDays === 1) {
        return 'Yesterday';
    }
    if (diffDays < 7) {
        return date.toLocaleDateString([], { weekday: 'short' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const formatSize = (bytes) => {
    if (!bytes || bytes === 0) return '';
    const units = ['B', 'KB', 'MB', 'GB'];
    let unitIndex = 0;
    let size = bytes;
    while (size >= 1024 && unitIndex < units.length - 1) {
        size /= 1024;
        unitIndex++;
    }
    return `${size.toFixed(1)} ${units[unitIndex]}`;
};

const FileItem = ({ file, onPress, onLongPress, isSelected, viewMode = 'list', theme }) => {
    const icon = getFileIcon(file);
    const colors = theme || {
        background: '#FFFFFF',
        text: '#202124',
        textSecondary: '#5F6368',
        border: '#E8EAED',
        primaryLight: '#E8F0FE',
        icon: '#5F6368'
    };

    if (viewMode === 'grid') {
        return (
            <TouchableOpacity
                style={[
                    styles.gridItem,
                    { backgroundColor: colors.background, borderColor: colors.border },
                    isSelected && { backgroundColor: colors.primaryLight }
                ]}
                onPress={() => onPress(file)}
                onLongPress={() => onLongPress(file)}
            >
                <View style={styles.gridIconContainer}>
                    {file.isDir ? (
                        <MaterialIcons name="folder" size={64} color={colors.icon} />
                    ) : file.mimeType?.startsWith('image/') && file.thumbnail ? (
                        <Image source={{ uri: file.thumbnail }} style={styles.gridThumbnail} />
                    ) : (
                        <MaterialIcons name={icon.name} size={48} color={icon.color} />
                    )}
                    {file.starred && (
                        <MaterialIcons
                            name="star"
                            size={16}
                            color="#FBBC04"
                            style={styles.gridStarIcon}
                        />
                    )}
                </View>
                <Text style={[styles.gridFileName, { color: colors.text }]} numberOfLines={2}>
                    {file.name}
                </Text>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            style={[
                styles.listItem,
                { backgroundColor: colors.background, borderBottomColor: colors.border },
                isSelected && { backgroundColor: colors.primaryLight }
            ]}
            onPress={() => onPress(file)}
            onLongPress={() => onLongPress(file)}
        >
            <View style={styles.iconContainer}>
                <MaterialIcons name={icon.name} size={24} color={icon.color} />
            </View>
            <View style={styles.fileInfo}>
                <Text style={[styles.fileName, { color: colors.text }]} numberOfLines={1}>
                    {file.name}
                </Text>
                <View style={styles.fileDetails}>
                    {file.ownerName && file.ownerID !== file.currentUserId && (
                        <Text style={[styles.ownerText, { color: colors.textSecondary }]}>{file.ownerName}</Text>
                    )}
                    <Text style={[styles.dateText, { color: colors.textSecondary }]}>{formatDate(file.modifiedAt)}</Text>
                    {!file.isDir && file.size > 0 && (
                        <>
                            <Text style={[styles.separator, { color: colors.textSecondary }]}> - </Text>
                            <Text style={[styles.sizeText, { color: colors.textSecondary }]}>{formatSize(file.size)}</Text>
                        </>
                    )}
                </View>
            </View>
            <View style={styles.rightIcons}>
                {file.starred && (
                    <MaterialIcons name="star" size={20} color="#FBBC04" style={styles.starIcon} />
                )}
                <TouchableOpacity
                    style={styles.moreButton}
                    onPress={() => onLongPress(file)}
                >
                    <MaterialIcons name="more-vert" size={24} color={colors.icon} />
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
    },
    gridItem: {
        width: '48%',
        borderRadius: 8,
        padding: 12,
        marginBottom: 12,
        alignItems: 'center',
        borderWidth: 1,
    },
    selectedItem: {
    },
    iconContainer: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    gridIconContainer: {
        width: 80,
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        position: 'relative',
    },
    gridThumbnail: {
        width: 80,
        height: 80,
        borderRadius: 4,
    },
    gridStarIcon: {
        position: 'absolute',
        bottom: 0,
        right: 0,
    },
    fileInfo: {
        flex: 1,
    },
    fileName: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 2,
    },
    gridFileName: {
        fontSize: 13,
        textAlign: 'center',
    },
    fileDetails: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ownerText: {
        fontSize: 12,
        marginRight: 8,
    },
    dateText: {
        fontSize: 12,
    },
    separator: {
    },
    sizeText: {
        fontSize: 12,
    },
    rightIcons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    starIcon: {
        marginRight: 8,
    },
    moreButton: {
        padding: 4,
    },
});

export default FileItem;
