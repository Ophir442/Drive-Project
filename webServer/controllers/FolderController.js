const fileInfoModel = require('../models/FileInfo');
const dataBase = require('../models/DataBase');
const WebClient = require('../models/webClient');
const permissionModel = require('../models/Permission');

exports.getPermissionsByFileID = (req, res) => {
    const fileID = parseInt(req.params.fileID);
    if (dataBase.findInFiles(fileID)) {
        const permissionsOfFile = permissionModel.getPermissionsByFileID(fileID);
        res.status(200).json(permissionsOfFile);
    } else {
        res.status(404).json({ message: 'File not found' });
    }
}

exports.getUserFiles = (req, res) => {
    const userID = req.userID;
    const userFiles = fileInfoModel.fileByOwnerID(userID);
    if (!userFiles) {
        return res.status(404).json({ message: 'User not found or has no files' });
    }
    res.status(200).json(userFiles);
}

exports.createFile = (req, res) => {
    const { nameOfFile, isDir, content, parentID } = req.body;
    const ownerOfFileID = req.userID;
    if (!nameOfFile || !ownerOfFileID) {
        return res.status(400).json({ message: 'Missing required fields' });
    }
    const storageNameOfFile = `${ownerOfFileID}_${Date.now()}_${nameOfFile}`;
    const sendResponse = WebClient.send('POST ' + storageNameOfFile + ' ' + (content || ''));
    if (sendResponse.includes("201")) {
        const newFile = fileInfoModel.create(nameOfFile, storageNameOfFile, ownerOfFileID, isDir, parentID);
        permissionModel.create(newFile.FID, ownerOfFileID, 'admin');
        res.status(201).json(newFile);
    } else {
        res.status(500).json({ message: 'Error storing file in WebClient' });
    }
}

exports.updateFile = (req, res) => {
    const fileID = parseInt(req.params.fileID);
    const { newNameOfFile } = req.body;
    if (!newNameOfFile) {
        return res.status(400).json({ message: 'Missing new file name' });
    }
    const fileToUpdate = dataBase.findInFiles(fileID);
    if (!fileToUpdate) {
        return res.status(404).json({ message: 'File not found' });
    }
    const updatedFile = fileInfoModel.update(fileID, newNameOfFile);
    if (updatedFile) {
        res.status(200).json(updatedFile);
    } else {
        res.status(500).json({ message: 'Error updating file' });
    }
}

exports.deleteFile = (req, res) => {
    const fileID = parseInt(req.params.fileID);
    const fileToDelete = dataBase.findInFiles(fileID);
    if (!fileToDelete) {
        return res.status(404).json({ message: 'File not found' });
    }
    const deleteResponse = WebClient.send('DELETE ' + fileToDelete.storageNameOfFile);
    if (deleteResponse.includes("200")) {
        const deletionSuccess = fileInfoModel.delete(fileID);
        permissionModel.deleteByFileID(fileID);
        if (deletionSuccess) {
            res.status(200).json({ message: 'File deleted successfully' });
        } else {
            res.status(500).json({ message: 'Error deleting file from database' });
        }
    } else {
        res.status(500).json({ message: 'Error deleting file from WebClient' });
    }
}

exports.getFileContentByID = (req, res) => {
    const fileID = parseInt(req.params.fileID);
    const file = dataBase.findInFiles(fileID);
    if (!file) {
        return res.status(404).json({ message: 'File not found' });
    }
    const fileContentResponse = WebClient.send('GET ' + file.storageNameOfFile);
    if (fileContentResponse.includes("200")) {
        const content = fileContentResponse.split('\n').slice(1).join('\n');
        res.status(200).json({ content });
    } else {
        res.status(500).json({ message: 'Error retrieving file content from WebClient' });
    }
}

exports.getAllFiles = (req, res) => {
    const allFiles = dataBase.getAllFiles();
    res.status(200).json(allFiles);
}
