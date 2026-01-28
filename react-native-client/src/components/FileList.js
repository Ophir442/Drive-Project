import React from 'react';
import {
    View,
    FlatList,
    Text,
    StyleSheet,
    RefreshControl,
    ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import FileItem from './FileItem';

const FileList = ({
    files,
    onFilePress,
    onFileLongPress,
    selectedFile,
    viewMode = 'list',
    loading = false,
    refreshing = false,
    onRefresh,
    emptyMessage = 'No files found',
    emptyIcon = 'folder-open',
    theme
}) => {
    const colors = theme || { primary: '#1A73E8', textSecondary: '#5F6368', border: '#DADCE0' };

    if (loading && !refreshing) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading files...</Text>
            </View>
        );
    }

    if (!files || files.length === 0) {
        return (
            <View style={styles.centerContainer}>
                <MaterialIcons name={emptyIcon} size={80} color={colors.border} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{emptyMessage}</Text>
            </View>
        );
    }

    const renderItem = ({ item }) => (
        <FileItem
            file={item}
            onPress={onFilePress}
            onLongPress={onFileLongPress}
            isSelected={selectedFile?.FID === item.FID}
            viewMode={viewMode}
            theme={theme}
        />
    );

    return (
        <FlatList
            data={files}
            renderItem={renderItem}
            keyExtractor={(item) => item.FID?.toString()}
            contentContainerStyle={[
                styles.listContent,
                viewMode === 'grid' && styles.gridContent
            ]}
            numColumns={viewMode === 'grid' ? 2 : 1}
            key={viewMode}
            columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
            refreshControl={
                onRefresh ? (
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[colors.primary]}
                        tintColor={colors.primary}
                    />
                ) : undefined
            }
            showsVerticalScrollIndicator={false}
        />
    );
};

const styles = StyleSheet.create({
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        textAlign: 'center',
    },
    listContent: {
        paddingBottom: 80,
    },
    gridContent: {
        padding: 8,
    },
    gridRow: {
        justifyContent: 'space-between',
        paddingHorizontal: 8,
    },
});

export default FileList;
