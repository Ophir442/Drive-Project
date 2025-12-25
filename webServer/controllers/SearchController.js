const WebClient = require('../models/webClient');
const fileInfo = require('../models/FileInfo');
const dataBase = require('../models/DataBase');
searchFiles = (req, res) => {
    const query = req.query.q;
    if (!query) {
        return res.status(400).json({ message: 'Missing search query' });
    }
    const allFiles = dataBase.getAllFiles();
    WebClient.Search(query, allFiles);
    res.status(200).json({ files: matchedFiles });
};

module.exports = {
    searchFiles
};