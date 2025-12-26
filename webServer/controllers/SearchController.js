const dataBase = require('../models/DataBase');
const WebClient = require('../models/webClient');

exports.searchFiles = async (req, res) => { // Added async
    const userID = req.userId;
    const query = req.params.query;
    
    if (!query) {
        return res.status(400).json({ message: 'Missing search query' });
    }

    const resultFiles = [];
    
    try {
        for (const permission of dataBase.permissions.values()) { // iterate over all permissions
            if (permission.userID === userID) { // check if permission belongs to the user
                const file = dataBase.findInFiles(permission.fileID); // get the file info
                
                if (!file) continue;

                // 1. Check filename
                if (file.name.includes(query)) {
                    resultFiles.push(file);
                    continue; // Already found, skip content check for efficiency
                }
                
                // 2. Check file content using WebClient
                // Added await to wait for the C++ server response
                const fileContentResponse = await WebClient.send('GET ' + file.storageNameOfFile);
                
                if (fileContentResponse && fileContentResponse.includes('200')) { // successful retrieval
                    const content = fileContentResponse.split('\n').slice(1).join('\n'); // extract content
                    
                    if (content.includes(query)) {
                        // Check if file is already in results (avoid duplicates)
                        if (!resultFiles.some(f => f.FID === file.FID)) {
                            resultFiles.push(file);
                        }
                    }
                }
            }
        }
        res.status(200).json(resultFiles);
    } catch (error) {
        console.error('Search Error:', error);
        res.status(500).json({ message: 'Internal Server Error during search' });
    }
}