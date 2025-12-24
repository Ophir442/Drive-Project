const dataBase = require('../DataBase')

class FileInfo {

    constructor(FID, nameOfFile, ownerOfFileID, isDir = false, parentID = '/') {
        this.FID = FID;
        this.name = nameOfFile;
        this.ownerID = ownerOfFileID;
        this.isDir = isDir;
        this.parentID = parentID;
    }

    static create(nameOfFile, ownerOfFileID, isDir = false, parentID = '/') {
        const fileID = dataBase.generateFID();
        const newFileInfo = new FileInfo(fileID, nameOfFile, ownerOfFileID, isDir, parentID);
        dataBase.saveInFiles(fileID, newFileInfo);
        return newFileInfo;
    }
    
    static update(fileID, newNameOfFile) {
        if (dataBase.findInFiles(fileID)) {
            const fileInfo = dataBase.files.get(fileID);
            fileInfo.name = newNameOfFile;
            dataBase.saveInFiles(fileID, fileInfo);
            return fileInfo;
        }
        return null;
    }
    static delete(fileID) {
        if (dataBase.findInFiles(fileID)) {
            dataBase.deleteFromFiles(fileID);
            dataBase.deleteFromPermissions(fileID);
            return true;
        }
        return false;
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
    // static updatePermissions(fileID, newPerm) {
    //     // Placeholder for permission update logic
    //     return true;
    // }
}

module.exports = FileInfo;