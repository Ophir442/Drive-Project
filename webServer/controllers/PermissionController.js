const dataBase = require('../models/DataBase');
const permissionModel = require('../models/Permission');

// Rerturns all permissions for a specific file
exports.getPermissions = (req, res) => {
    const fileID = parseInt(req.params.id); // File ID from URL parameter

    if (dataBase.findInFiles(fileID)) {
        const permissionsOfFile = permissionModel.getPermissionsByFileID(fileID);
        res.status(200).json(permissionsOfFile);
    } else {
        res.status(404).json({ message: 'Not Found' });
    }
}

// Adds a new permission to a specific file
exports.addPermission = (req, res) => {
    const fileID = parseInt(req.params.id);
    const { userID, role } = req.body;

    if (!userID || !role) {
        return res.status(400).json({ message: 'Bad Request' });
    }

    if (!dataBase.findInFiles(fileID)) {
        return res.status(404).json({ message: 'Not Found' });
    }

    try {
        const newPermission = permissionModel.create(fileID, userID, role);
        res.status(201).json(newPermission);
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

// Updates the role of an existing permission
exports.updatePermission = (req, res) => { 
    const fileID = parseInt(req.params.id);
    const pid = parseInt(req.params.pid);

    const { role } = req.body;

    if (!role) {
        return res.status(400).json({ message: 'Bad Request' });
    }

    // Check if file exists
    if (!dataBase.findInFiles(fileID)) {
        return res.status(404).json({ message: 'Not Found' });
    }

    const updatedPerm = permissionModel.update(fileID, pid, role);
    if (updatedPerm) {
        res.status(200).json(updatedPerm);
    } else {
        res.status(404).json({ message: 'Not Found' });
    }
}

exports.createPermission = (req, res) => {
    const fileID = parseInt(req.params.id);
    const { userID, role } = req.body;
    if (!userID || !role) {
        return res.status(400).json({ message: 'Bad Request' });
    }
    if (!dataBase.findInFiles(fileID)) {
        return res.status(404).json({ message: 'Not Found' });
    }
    try {
        const newPermission = permissionModel.create(fileID, userID, role);
        if (!newPermission) {
            return res.status(400).json({ message: 'Bad Request' });
        }
        res.status(201).json(newPermission);
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

// Deletes a specific permission
exports.deletePermission = (req, res) => {
    const fileID = parseInt(req.params.id);
    const pid = req.params.pid;

    if (!dataBase.findInFiles(fileID)) {
        return res.status(404).json({ message: 'Not Found' });
    }

    const isDeleted = permissionModel.delete(fileID, pid);
    if (isDeleted) {
        res.status(200).json({ message: 'OK' });
    } else {
        res.status(404).json({ message: 'Not Found' });
    }
}