const FileInfo = require('../models/FileInfo');
const WebClient = require('../models/webClient');
const Permission = require('../models/Permission');
const User = require('../models/user');

// Helper to decode base64 content
const decodeContent = (encoded) => Buffer.from(encoded || '', 'base64').toString('utf8');

// Helper function to get owner name by ID
const getOwnerName = async (ownerID) => {
    const user = await User.findByID(ownerID);
    return user ? user.name : 'Unknown';
};

exports.searchFiles = async (req, res) => {
    const userID = req.userId;
    const query = req.params.query;

    if (!query) {
        return res.status(400).json({ message: 'Missing search query' });
    }

    const resultFiles = []; // Will store { file, role }

    try {
        // Iterate over ALL files to find ones the user has access to
        const allFiles = await FileInfo.getAllFiles();

        for (const file of allFiles) {
            let hasAccess = false;
            let role = null;

            // 1. Check if user is the owner
            if (String(file.ownerID) === String(userID)) {
                hasAccess = true;
                role = 'owner';
            } else {
                // 2. Check if user has explicit permission
                const userPerm = await Permission.getUserPermission(file.FID, userID);
                if (userPerm) {
                    hasAccess = true;
                    role = userPerm.role;
                }
            }

            if (hasAccess) {
                const queryLower = query.toLowerCase();

                // Check filename (case-insensitive)
                if (file.name && file.name.toLowerCase().includes(queryLower)) {
                    resultFiles.push({ file, role });
                    continue; // Already found, skip content check
                }

                // Skip content search for directories and binary files (images/PDFs)
                if (file.isDir || (file.mimeType && (file.mimeType.startsWith('image/') || file.mimeType === 'application/pdf'))) {
                    continue;
                }

                // Check file content using WebClient
                try {
                    const fileContentResponse = await WebClient.send('GET ' + file.storageNameOfFile);

                    if (fileContentResponse && fileContentResponse.includes('200')) {
                        const lines = fileContentResponse.split('\n');
                        const encodedContent = lines.slice(1).join('\n');

                        // Decode from base64
                        const decodedContent = decodeContent(encodedContent);

                        // Skip if content looks like binary data
                        if (!decodedContent || decodedContent.startsWith('data:')) {
                            continue;
                        }

                        if (decodedContent.toLowerCase().includes(queryLower)) {
                            if (!resultFiles.some(r => r.file.FID === file.FID)) {
                                resultFiles.push({ file, role });
                            }
                        }
                    }
                } catch (err) {
                    // Skip files that fail to load
                    console.error('Content search error for file:', file.FID, err.message);
                }
            }
        }
        // return file info including new fields
        const resultFilesInfo = await Promise.all(resultFiles
            .filter(({ file }) => !file.trashed) // exclude trashed files
            .map(async ({ file, role }) => ({
                FID: file.FID,
                name: file.name,
                isDir: file.isDir,
                ownerID: file.ownerID,
                ownerName: await getOwnerName(file.ownerID),
                parentID: file.parentID || '',
                starred: file.isStarredBy ? file.isStarredBy(userID) : false,
                mimeType: file.mimeType,
                size: file.size || 0,
                createdAt: file.createdAt,
                modifiedAt: file.modifiedAt,
                lastAccessed: file.lastAccessed,
                role: role,
            })));
        res.status(200).json(resultFilesInfo);
    } catch (error) {
        console.error('Search Error:', error);
        res.status(500).json({ message: 'Internal Server Error during search' });
    }
}