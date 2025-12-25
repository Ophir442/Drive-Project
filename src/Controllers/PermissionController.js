const dataBase = require('../DataBase');
const permission = require('../Models/Permission');

exports.getPermissionsByFileID = (req, res) => {
    const fileID = parseInt(req.params.fileID);
    if (dataBase.findInFiles(fileID)) {
        const permissionsOfFile = permission.getPermissionsByFileID(fileID);
        res.status(200).json(permissionsOfFile);
    } else {
        res.status(404).json({ message: 'File not found' });
    }
}

exports.addPermissionToFile = (req, res) => {
    // need to implement
}

exports.updatePermission = (req, res) => { 
    // need to implement
}