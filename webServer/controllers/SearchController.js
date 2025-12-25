const dataBase = require('../models/DataBase');
const WebClient = require('../models/webClient');

exports.searchFiles = (req, res) => {
    const userID = req.userID;
    const query = req.query.q;
    if (!query) {
        return res.status(400).json({ message: 'Missing search query' });
    }
    const resultFiles = [];
    for (const permission of dataBase.permissions.values()) { // iterate over all permissions
        if (permission.userID === userID) { // check if permission belongs to the user
            const file = dataBase.findInFiles(permission.fileID); // get the file info
            if (file && file.name.includes(query)) {
                // push file to resultFiles
                resultFiles.push(file);
            }
            // additionally, check file content using WebClient
            const fileContentResponse = WebClient.send('GET ' + file.storageNameOfFile);
            if (file && fileContentResponse.includes("200")) { // successful retrieval
                const content = fileContentResponse.split('\n').slice(1).join('\n'); // extract content
                if (content.includes(query) && !resultFiles.includes(file)) { // avoid duplicates
                    resultFiles.push(file);
                }
            }
        }
    }
    res.status(200).json(resultFiles);
}
