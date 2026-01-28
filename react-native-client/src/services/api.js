import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

const BASE_URL = API_BASE_URL;

const getHeaders = async () => {
    const token = await AsyncStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
};

export const api = {
    // --- User & Auth ---
    login: async (email, password) => {
        const res = await fetch(`${BASE_URL}/tokens`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ gmail: email, password })
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({}));
            throw new Error(error.message || 'Login failed');
        }
        return res.text();
    },

    register: async (userData) => {
        const res = await fetch(`${BASE_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({}));
            throw new Error(error.message || 'Registration failed');
        }
        return res.json();
    },

    getUser: async (id) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/users/${id}`, { headers });
        if (!res.ok) throw new Error('Failed to fetch user');
        return res.json();
    },

    // --- Files ---
    getFiles: async () => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files`, { headers });
        if (!res.ok) throw new Error('Failed to fetch files');
        return res.json();
    },

    createFile: async (fileData) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files`, {
            method: 'POST',
            headers,
            body: JSON.stringify(fileData)
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({}));
            throw new Error(error.message || 'Failed to create file');
        }
        return res.json();
    },

    deleteFile: async (id) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/${id}`, {
            method: 'DELETE',
            headers
        });
        if (!res.ok) throw new Error('Failed to delete file');
    },

    getFileContent: async (id) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/${id}`, { headers });
        if (!res.ok) throw new Error('Failed to fetch file content');
        return res.json();
    },

    updateFile: async (id, data) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/${id}`, {
            method: 'PATCH',
            headers,
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('Failed to update file');
        return res.json();
    },

    getSharedFiles: async () => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/shared`, { headers });
        if (!res.ok) throw new Error('Failed to fetch shared files');
        return res.json();
    },

    getStarredFiles: async () => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/starred`, { headers });
        if (!res.ok) throw new Error('Failed to fetch starred files');
        return res.json();
    },

    getRecentFiles: async () => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/recent`, { headers });
        if (!res.ok) throw new Error('Failed to fetch recent files');
        return res.json();
    },

    searchFiles: async (query) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/search/${encodeURIComponent(query)}`, { headers });
        if (!res.ok) throw new Error('Failed to search files');
        return res.json();
    },

    toggleStar: async (fileId) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/${fileId}/star`, {
            method: 'POST',
            headers
        });
        if (!res.ok) throw new Error('Failed to toggle star');
        return res.json();
    },

    // Trash functions
    getTrashedFiles: async () => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/trash`, { headers });
        if (!res.ok) throw new Error('Failed to fetch trashed files');
        return res.json();
    },

    restoreFile: async (fileId) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/${fileId}/restore`, {
            method: 'POST',
            headers
        });
        if (!res.ok) throw new Error('Failed to restore file');
        return res.json();
    },

    permanentlyDeleteFile: async (fileId) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/${fileId}/permanent`, {
            method: 'DELETE',
            headers
        });
        if (!res.ok) throw new Error('Failed to permanently delete file');
    },

    removeAccess: async (fileId) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/${fileId}/access`, {
            method: 'DELETE',
            headers
        });
        if (!res.ok) throw new Error('Failed to remove access');
        return res.json();
    },

    emptyTrash: async () => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/trash`, {
            method: 'DELETE',
            headers
        });
        if (!res.ok) throw new Error('Failed to empty trash');
        return res.json();
    },

    // Permissions
    getPermissions: async (fileId) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/${fileId}/permissions`, { headers });
        if (!res.ok) throw new Error('Failed to fetch permissions');
        return res.json();
    },

    addPermission: async (fileId, email, permission = 'view') => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/${fileId}/permissions`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ email, privilege: permission.toUpperCase() })
        });
        if (!res.ok) {
            const error = await res.json().catch(() => ({}));
            throw new Error(error.message || 'Failed to share file');
        }
        return res.json();
    },

    updatePermission: async (fileId, permissionId, role) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/${fileId}/permissions/${permissionId}`, {
            method: 'PATCH',
            headers,
            body: JSON.stringify({ role })
        });
        if (!res.ok) throw new Error('Failed to update permission');
        return res.json();
    },

    deletePermission: async (fileId, permissionId) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/${fileId}/permissions/${permissionId}`, {
            method: 'DELETE',
            headers
        });
        if (!res.ok) throw new Error('Failed to delete permission');
    },

    copyFile: async (fileId) => {
        const headers = await getHeaders();
        const res = await fetch(`${BASE_URL}/files/${fileId}/copy`, {
            method: 'POST',
            headers
        });
        if (!res.ok) throw new Error('Failed to copy file');
        return res.json();
    }
};
