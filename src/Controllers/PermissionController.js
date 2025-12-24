const dataBase = require('../DataBase');
const permission = require('../Models/Permission');

exports.getPermissionsByFileID = (req, res) => {
    const fileID = parseInt(req.params.fileID);
    if (dataBase.findInFiles(fileID)) {
        const permissions = dataBase.findInPermissions(fileID) || [];
        res.status(200).json({ permissions });
    } else {
        res.status(404).json({ message: 'File not found' });
    }
}

exports.addPermissionToFile = (req, res) => {
    const fileID = parseInt(req.params.fileID);
    const { userID, permissions } = req.body;

    if (!dataBase.findInFiles(fileID)) {
        return res.status(404).json({ message: 'File not found' });
    }

    const newPermission = new permission(fileID, userID, permissions);
    if (!dataBase.findInPermissions(fileID)) {
        dataBase.saveInPermissions(fileID, []);
    }   
    dataBase.findInPermissions(fileID).push(newPermission);

    res.status(201).json({ message: 'Permission added', permission: newPermission });
}

exports.updatePermission = (req, res) => {
    const fileID = parseInt(req.params.fileID);
    const permissionID = parseInt(req.params.permissionID);
    const { permissions } = req.body;

    if (!dataBase.findInFiles(fileID)) {
        return res.status(404).json({ message: 'File not found' });
    }

    const permissionsOfFile = dataBase.findInPermissions(fileID) || [];
    const permissionToUpdate = permissionsOfFile.find(perm => perm.PID === permissionID);

    if (!permissionToUpdate) {
        return res.status(404).json({ message: 'Permission not found' });
    }

    permissionToUpdate.permissions = permissions;
    res.status(200).json({ message: 'Permission updated', permission: permissionToUpdate });
}