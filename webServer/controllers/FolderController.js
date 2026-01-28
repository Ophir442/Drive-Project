const FileInfo = require('../models/FileInfo');
const Permission = require('../models/Permission');
const User = require('../models/user');
const WebClient = require('../models/webClient');


const encodeContent = (content) => Buffer.from(content || '').toString('base64');
const decodeContent = (encoded) => Buffer.from(encoded || '', 'base64').toString('utf8');

const sanitizeForStorage = (filename) => {
    return filename
        .replace(/\s+/g, '_')
        .replace(/[^a-zA-Z0-9._-]/g, '')
        .substring(0, 200);
};

const getOwnerName = async (ownerID) => {
    const user = await User.findByID(ownerID);
    return user ? user.name : 'Unknown';
};

exports.getPermissionsByFileID = async (req, res) => {
    const fileID = req.params.fileID;
    try {
        const fileExists = await FileInfo.findInFiles(fileID);
        if (fileExists) {
            const permissionsOfFile = await Permission.getPermissionsByFileID(fileID);
            res.status(200).json(permissionsOfFile);
        } else {
            res.status(404).json({ message: 'File not found' });
        }
    } catch (e) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.createFile = async (req, res) => {
    const { nameOfFile, isDir, content, parentID, mimeType } = req.body;


    const ownerOfFileID = req.userId;

    if (!nameOfFile) return res.status(400).json({ message: 'Missing required fields' });

    const sanitizedName = sanitizeForStorage(nameOfFile);
    const storageNameOfFile = `${ownerOfFileID}_${Date.now()}_${sanitizedName}`;

    try {
        const encodedContent = encodeContent(content);
        const size = content ? Buffer.byteLength(content, 'utf8') : 0;
        
        // attempt to save to physical storage first
        const sendResponse = await WebClient.send('POST ' + storageNameOfFile + ' ' + encodedContent);

        if (sendResponse && sendResponse.includes('201')) {
            try {
                // If storage succeeds, save metadata
                const newFile = await FileInfo.create(nameOfFile, storageNameOfFile, ownerOfFileID, isDir, parentID, mimeType, size);
                await Permission.create(newFile.FID, ownerOfFileID, 'edit');
                
                res.status(201).json({
                    FID: newFile.FID,
                    name: newFile.name,
                    isDir: newFile.isDir,
                    ownerID: newFile.ownerID,
                    mimeType: newFile.mimeType,
                    size: newFile.size,
                    createdAt: newFile.createdAt,
                });
            } catch (dbError) {
                // If DB fails, delete the file we just created in storage
                console.error("DB Save failed, rolling back storage:", dbError);
                await WebClient.send('DELETE ' + storageNameOfFile); 
                throw dbError; // Re-throw to hit the outer catch
            }
        } else {
            res.status(500).json({ message: 'Error storing file in WebClient' });
        }
    } catch (error) {
        console.error("WebClient Error:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

exports.updateFile = async (req, res) => {
    const fileID = req.params.id;
    const userID = req.userId;
    
    try {
        const userPermission = await Permission.getUserPermission(fileID, userID);
        if (!userPermission || userPermission.role !== 'edit') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        const { newNameOfFile, newContent, newParentID } = req.body;
        const fileToUpdate = await FileInfo.findInFiles(fileID);
        if (!fileToUpdate) {
            return res.status(404).json({ message: 'File not found' });
        }

        // If content is being updated
        if (newContent !== undefined) {
            const encodedContent = encodeContent(newContent);
            const newSize = Buffer.byteLength(newContent, 'utf8');

            // Optimistic update: Try to update storage first
            
            const deleteResponse = await WebClient.send('DELETE ' + fileToUpdate.storageNameOfFile);
            // We proceed even if delete fails (maybe it didn't exist)

            const postResponse = await WebClient.send('POST ' + fileToUpdate.storageNameOfFile + ' ' + encodedContent);
            
            if (!postResponse || !postResponse.includes('201')) {
                // If storage update failed, we DO NOT update the DB. 
                // We might have lost the old file content if DELETE succeeded, 
                // but at least DB metadata isn't pointing to a non-existent new size.
                throw new Error('WebClient update failed');
            }

            // Storage success, update DB
            await FileInfo.update(fileID, newNameOfFile, newParentID, newSize);
        } else {
            // Metadata only update because content is unchanged
            await FileInfo.update(fileID, newNameOfFile, newParentID, null);
        }

        // Fetch updated doc to return
        const updatedFile = await FileInfo.findInFiles(fileID);

        res.status(200).json({
            FID: updatedFile.FID,
            name: updatedFile.name,
            isDir: updatedFile.isDir,
            ownerID: updatedFile.ownerID,
            size: updatedFile.size,
            modifiedAt: updatedFile.modifiedAt,
        });

    } catch (error) {
        console.error("Update Error:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

exports.deleteFile = async (req, res) => {
    const fileID = req.params.id;
    const userID = req.userId;

    try {
        const fileToTrash = await FileInfo.findInFiles(fileID);
        if (!fileToTrash) return res.status(404).json({ message: 'File not found' });

        const userPermission = await Permission.getUserPermission(fileID, userID);
        if (!userPermission || userPermission.role !== 'edit') {
            return res.status(403).json({ message: 'Forbidden' });
        }

// Get trashed files
exports.getTrashedFiles = (req, res) => {
    const userID = req.userId;
    const allFiles = dataBase.getAllFiles();

    const trashedFiles = allFiles.filter(file => {
        const userPermission = permissionObject.getUserPermission(file.FID, userID);
        return file.trashed && userPermission && userPermission.role === 'edit';
    });

    const responseData = trashedFiles.map(file => ({
        FID: file.FID,
        name: file.name,
        isDir: file.isDir,
        ownerID: file.ownerID,
        parentID: file.parentID || '',
        trashedAt: file.trashedAt,
    }));

    res.status(200).json(responseData);
};

// Restore file from trash
exports.restoreFile = (req, res) => {
    const fileID = parseInt(req.params.id);
    const userID = req.userId;
    try {
        // Find permissions first
        const permissions = await Permission.find({ userID: userID, role: 'edit' });
        const fileIDs = permissions.map(p => p.fileID);

        // Query DB for files that match IDs AND are trashed
        const trashedFiles = await FileInfo.find({
            _id: { $in: fileIDs },
            trashed: true
        });

        const responseData = trashedFiles.map(file => ({
            FID: file.FID,
            name: file.name,
            isDir: file.isDir,
            ownerID: file.ownerID,
            parentID: file.parentID || '',
            trashedAt: file.trashedAt,
        }));

        res.status(200).json(responseData);
    } catch (e) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.restoreFile = async (req, res) => {
    const fileID = req.params.id;
    const userID = req.userId;
    try {
        const file = await FileInfo.findInFiles(fileID);
        if (!file || !file.trashed) return res.status(404).json({ message: 'File not found in trash' });

        const userPermission = await Permission.getUserPermission(fileID, userID);
        if (!userPermission || userPermission.role !== 'edit') return res.status(403).json({ message: 'Forbidden' });

        await file.restore();
        res.status(200).json({ message: 'File restored' });
    } catch (e) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.permanentlyDeleteFile = async (req, res) => {
    const fileID = req.params.id;
    const userID = req.userId;
    try {
        const fileToDelete = await FileInfo.findInFiles(fileID);
        if (!fileToDelete) return res.status(404).json({ message: 'File not found' });

        const userPermission = await Permission.getUserPermission(fileID, userID);
        if (!userPermission || userPermission.role !== 'edit') return res.status(403).json({ message: 'Forbidden' });

        // Delete from storage
        const deleteResponse = await WebClient.send('DELETE ' + fileToDelete.storageNameOfFile);

        if (deleteResponse && deleteResponse.includes('204')) {
            // Only if storage delete success (or if we don't care about orphans), delete from DB
            await Permission.deleteByFileID(fileID);
            await FileInfo.delete(fileID);
            res.status(204).json({ message: 'Permanently deleted' });
        } else {
            // If storage fails, we keep the DB entry so user can try again later
            res.status(500).json({ message: 'Error deleting from storage server' });
        }
    } catch (error) {
        console.error("WebClient Error:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

exports.emptyTrash = async (req, res) => {
    const userID = req.userId;
    try {
        // Fetch only relevant files
        const permissions = await Permission.find({ userID: userID, role: 'edit' });
        const fileIDs = permissions.map(p => p.fileID);

        const trashedFiles = await FileInfo.find({
            _id: { $in: fileIDs },
            trashed: true
        });

        let deletedCount = 0;
        for (const file of trashedFiles) {
            try {
                const response = await WebClient.send('DELETE ' + file.storageNameOfFile);
                if (response && response.includes('204')) {
                    await Permission.deleteByFileID(file.FID);
                    await FileInfo.delete(file.FID);
                    deletedCount++;
                }
            } catch (err) {
                console.error(`Failed to delete file ${file.FID}`, err);
                // Continue to next file even if one fails
            }
        }
        res.status(200).json({ message: 'Trash emptied', count: deletedCount });
    } catch (error) {
        console.error("Empty Trash Error:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

exports.getFileContentByID = async (req, res) => {
    const fileID = req.params.id;
    const userID = req.userId;

    try {
        const userPermission = await Permission.getUserPermission(fileID, userID);
        if (!userPermission) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        const file = await FileInfo.findInFiles(fileID);
        if (!file) {
            return res.status(404).json({ message: 'File not found' });
        }

        // Async update of last accessed (fire and forget, or await if critical)
        await file.updateLastAccessed();

        const fileContentResponse = await WebClient.send('GET ' + file.storageNameOfFile);

        if (fileContentResponse && fileContentResponse.includes("200")) {
            const lines = fileContentResponse.split(/\r?\n|\r/);
            const encodedContent = lines.slice(1).join('');
            const content = decodeContent(encodedContent);
            res.status(200).json({ content });
        } else {
            res.status(500).json({ message: 'Error retrieving file content' });
        }
    } catch (error) {
        console.error("Get Content Error:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

exports.getRecentFiles = async (req, res) => {
    const userID = req.userId;
    try {
        // Get all file IDs user has access to
        const permissions = await Permission.find({ userID: userID });
        const fileIDs = permissions.map(p => p.fileID);

        // Query DB with filters and sort
        const recentFiles = await FileInfo.find({
            _id: { $in: fileIDs },
            trashed: false,
            isDir: false
        })
        .sort({ lastAccessed: -1 })
        .limit(20);

        // Map to response
        const responseData = await Promise.all(recentFiles.map(async (file) => {
            const perm = permissions.find(p => String(p.fileID) === String(file._id));
            return {
                FID: file.FID,
                name: file.name,
                isDir: file.isDir,
                ownerID: file.ownerID,
                ownerName: await getOwnerName(file.ownerID),
                parentID: file.parentID || '',
                starred: file.isStarredBy(userID),
                lastAccessed: file.lastAccessed,
                mimeType: file.mimeType,
                size: file.size || 0,
                createdAt: file.createdAt,
                modifiedAt: file.modifiedAt,
                role: perm ? perm.role : null,
            };
        }));

        res.status(200).json(responseData);
    } catch (e) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getAllFiles = async (req, res) => {
    const userID = req.userId;
    try {
        const permissions = await Permission.find({ userID: userID });
        const fileIDs = permissions.map(p => p.fileID);

        const files = await FileInfo.find({
            _id: { $in: fileIDs },
            trashed: false
        });

        const responseData = await Promise.all(files.map(async (file) => {
            const perm = permissions.find(p => String(p.fileID) === String(file._id));
            return {
                FID: file.FID,
                name: file.name,
                isDir: file.isDir,
                ownerID: file.ownerID,
                ownerName: await getOwnerName(file.ownerID),
                parentID: file.parentID || '',
                starred: file.isStarredBy(userID),
                mimeType: file.mimeType,
                size: file.size || 0,
                createdAt: file.createdAt,
                modifiedAt: file.modifiedAt,
                lastAccessed: file.lastAccessed,
                role: perm ? perm.role : null,
            };
        }));
        res.status(200).json(responseData);
    } catch (e) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getSharedFiles = async (req, res) => {
    const userID = req.userId;
    try {
        const permissions = await Permission.find({ userID: userID });
        const fileIDs = permissions.map(p => p.fileID);

        // Filter by ownerID != userID in the query
        const sharedFiles = await FileInfo.find({
            _id: { $in: fileIDs },
            trashed: false,
            ownerID: { $ne: userID } // Not equal to my ID
        });

        const responseData = await Promise.all(sharedFiles.map(async (file) => {
            const perm = permissions.find(p => String(p.fileID) === String(file._id));
            return {
                FID: file.FID,
                name: file.name,
                isDir: file.isDir,
                ownerID: file.ownerID,
                ownerName: await getOwnerName(file.ownerID),
                parentID: file.parentID || '',
                starred: file.isStarredBy(userID),
                mimeType: file.mimeType,
                size: file.size || 0,
                createdAt: file.createdAt,
                modifiedAt: file.modifiedAt,
                lastAccessed: file.lastAccessed,
                role: perm ? perm.role : null,
            };
        }));

        res.status(200).json(responseData);
    } catch (e) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.toggleStar = async (req, res) => {
    const fileID = req.params.id;
    const userID = req.userId;
    try {
        const file = await FileInfo.findInFiles(fileID);
        if (!file) return res.status(404).json({ message: 'File not found' });

        const userPermission = await Permission.getUserPermission(fileID, userID);
        if (!userPermission) return res.status(403).json({ message: 'Forbidden' });

        const isNowStarred = await file.toggleStar(userID);
        res.status(200).json({ starred: isNowStarred });
    } catch (e) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getStarredFiles = async (req, res) => {
    const userID = req.userId;
    try {
        const permissions = await Permission.find({ userID: userID });
        const fileIDs = permissions.map(p => p.fileID);

        // Filter where starredBy array contains userID
        const starredFiles = await FileInfo.find({
            _id: { $in: fileIDs },
            trashed: false,
            starredBy: String(userID) 
        });

        const responseData = await Promise.all(starredFiles.map(async (file) => {
            const perm = permissions.find(p => String(p.fileID) === String(file._id));
            return {
                FID: file.FID,
                name: file.name,
                isDir: file.isDir,
                ownerID: file.ownerID,
                ownerName: await getOwnerName(file.ownerID),
                parentID: file.parentID || '',
                starred: true,
                mimeType: file.mimeType,
                size: file.size || 0,
                createdAt: file.createdAt,
                modifiedAt: file.modifiedAt,
                lastAccessed: file.lastAccessed,
                role: perm ? perm.role : null,
            };
        }));

        res.status(200).json(responseData);
    } catch (e) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.removeAccess = async (req, res) => {
    const fileID = req.params.id;
    const userID = req.userId;

    try {
        const file = await FileInfo.findInFiles(fileID);
        if (!file) return res.status(404).json({ message: 'File not found' });

        if (String(file.ownerID) === String(userID)) {
            return res.status(400).json({ message: 'Cannot remove access from your own file' });
        }

        const userPermission = await Permission.getUserPermission(fileID, userID);
        if (!userPermission) return res.status(404).json({ message: 'No access to remove' });

        await Permission.delete(fileID, userPermission.pid);
        res.status(200).json({ message: 'Access removed' });
    } catch (e) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.copyFile = async (req, res) => {
    const fileID = req.params.id;
    const userID = req.userId;

    try {
        const userPermission = await Permission.getUserPermission(fileID, userID);
        if (!userPermission) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        const originalFile = await FileInfo.findInFiles(fileID);
        if (!originalFile) {
            return res.status(404).json({ message: 'File not found' });
        }

        if (originalFile.isDir) {
            return res.status(400).json({ message: 'Cannot copy directories' });
        }

        // Get original content
        const fileContentResponse = await WebClient.send('GET ' + originalFile.storageNameOfFile);
        if (!fileContentResponse || !fileContentResponse.includes("200")) {
            return res.status(500).json({ message: 'Error retrieving original file content' });
        }

        const lines = fileContentResponse.split(/\r?\n|\r/);
        const encodedContent = lines.slice(1).join('');

        // Name Generation
        const baseName = originalFile.name;
        
        // Regex query in Mongo is faster than fetching all files and checking in JS
        const escapedBaseName = baseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const copyPattern = new RegExp(`^Copy of ${escapedBaseName}(?: \\((\\d+)\\))?$`);

        // Find files belonging to user that match the pattern
        const similarFiles = await FileInfo.find({
            ownerID: userID,
            name: { $regex: copyPattern }
        });

        let copyNumber = 1;
        similarFiles.forEach(f => {
            const match = f.name.match(copyPattern);
            if (match) {
                if (match[1]) {
                    const num = parseInt(match[1]);
                    if (num >= copyNumber) copyNumber = num + 1;
                } else {
                    copyNumber = Math.max(copyNumber, 2);
                }
            }
        });

        let copyName = `Copy of ${baseName}`;
        if (copyNumber > 1) {
            copyName = `Copy of ${baseName} (${copyNumber})`;
        }

        const sanitizedName = sanitizeForStorage(copyName);
        const storageNameOfFile = `${userID}_${Date.now()}_${sanitizedName}`;

        // Save to storage
        const sendResponse = await WebClient.send('POST ' + storageNameOfFile + ' ' + encodedContent);

        if (sendResponse && sendResponse.includes('201')) {
            try {
                // Save to DB
                const newFile = await FileInfo.create(
                    copyName,
                    storageNameOfFile,
                    userID,
                    false,
                    '/', 
                    originalFile.mimeType,
                    originalFile.size
                );
                await Permission.create(newFile.FID, userID, 'edit');

                res.status(201).json({
                    FID: newFile.FID,
                    name: newFile.name,
                    isDir: newFile.isDir,
                    ownerID: newFile.ownerID,
                    mimeType: newFile.mimeType,
                    size: newFile.size,
                    createdAt: newFile.createdAt,
                });
            } catch (dbErr) {
                // Rollback storage if DB fails
                console.error("Copy DB save failed, rolling back storage");
                await WebClient.send('DELETE ' + storageNameOfFile);
                throw dbErr;
            }
        } else {
            res.status(500).json({ message: 'Error storing copied file' });
        }
    } catch (error) {
        console.error("Copy File Error:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};