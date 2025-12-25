const dataBase = require('../DataBase')

class FileInfo {

    constructor(FID, nameOfFile, storageNameOfFile, ownerOfFileID, isDir = false, parentID = '/') {
        this.FID = FID;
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
    
    // static update(fileID, newNameOfFile) {
    //     const updatedFile = dataBase.findInFiles(fileID);
    //     if (updatedFile) {
    //         updatedFile.name = newNameOfFile;
    //         return updatedFile;
    //     }
    //     return null;
    // }
    
    static delete(fileID) {
        return dataBase.deleteFromFiles(fileID);
    }
    
    static fileByOwnerID(ownerID) {
        const files = [];
        for (const file of dataBase.getAllFiles()) {
            if (file.ownerID === ownerID) {
                files.push(file);
            }
        }
        return files;
    }
}

module.exports = FileInfo;