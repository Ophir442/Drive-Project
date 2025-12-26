const dataBase = require('./DataBase')

class FileInfo {

    constructor(fileID, nameOfFile, storageNameOfFile, ownerOfFileID, isDir = false, parentID = '/') {
        this.FID = fileID;
        this.name = nameOfFile;
        this.ownerID = ownerOfFileID;
        this.isDir = isDir;
        this.parentID = parentID;
        this.storageNameOfFile = storageNameOfFile;
    }

    static create(nameOfFile, storageNameOfFile, ownerOfFileID, isDir = false, parentID = '/') {
        const fileID = dataBase.generateFID();
        const newFileInfo = new FileInfo(fileID, nameOfFile, storageNameOfFile, ownerOfFileID, isDir, parentID);
        dataBase.saveInFiles(fileID, newFileInfo);
        return newFileInfo;
    }
    
    static update(fileID, newNameOfFile) {
        const updateFile = dataBase.findInFiles(fileID);
        if (!updateFile) {
            return null;
        }
        updateFile.name = newNameOfFile;
        dataBase.saveInFiles(fileID, updateFile); // overwrite with updated info
        return updateFile;
    }
    
    static delete(fileID) {
        return dataBase.deleteFromFiles(fileID);
    }
    
    // static fileByOwnerID(ownerID) {
    //     const files = [];
    //     for (const file of dataBase.getAllFiles()) {
    //         if (file.ownerID === ownerID) {
    //             files.push(file);
    //         }
    //     }
    //     return files;
    // }
}

module.exports = FileInfo;
