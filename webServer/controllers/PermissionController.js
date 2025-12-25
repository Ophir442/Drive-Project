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

// Updates the role of an existing permission
exports.updatePermission = (req, res) => { 
    const fileID = parseInt(req.params.id);
    const pid = parseInt(req.params.pid);
    const { role } = req.body;

    // Validate role
    if (!role || (role !== 'view' && role !== 'edit')) {
        return res.status(400).json({ message: 'Bad Request' });
    }

    // Check if file exists
    if (!dataBase.findInFiles(fileID)) {
        return res.status(404).json({ message: 'Not Found' });
    }
    // Check if permission exists
    const filePerms = dataBase.findInPermissions(fileID);
    if (!filePerms || !filePerms.has(pid)) {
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
    // get fileID , userID and role from request
    const fileID = parseInt(req.params.id);
    const userID = req.userID;
    const { role } = req.body;

    // validate input
    if (!fileID || !userID || !role) {
        return res.status(400).json({ message: 'Bad Request' });
    }

    if (role !== 'view' && role !== 'edit') {
        return res.status(400).json({ message: 'Bad Request' });
    }

    if (!dataBase.findInFiles(fileID)) {
        return res.status(404).json({ message: 'Not Found' });
    }

    // check for existing permission
    const existingPerm = permissionModel.getUserPermission(fileID, userID);
    if (existingPerm) {
        return res.status(409).json({ message: 'Conflict' });
    }

    try {
        const newPermission = permissionModel.create(fileID, userID, role);
        res.status(201).json(newPermission);
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

// Deletes a specific permission
exports.deletePermission = (req, res) => {
    const fileID = parseInt(req.params.id);
    const pid = req.params.pid;
    const userID = req.userID;

    // check if file exists
    if (!dataBase.findInFiles(fileID)) {
        return res.status(404).json({ message: 'Not Found' });
    }
    // check if permission exists
    if (!permissionModel.getPermissionByID(fileID, pid)) {
        return res.status(404).json({ message: 'Not Found' });
    }

    // only owner can delete permissions
    const file = dataBase.findInFiles(fileID);
    if (file.ownerID !== userID) {
        return res.status(403).json({ message: 'Access Denied' });
    }

    // delete permission
    const isDeleted = permissionModel.delete(fileID, pid);
    if (isDeleted) {
        res.status(204).json({ message: 'No Content' });
    } else {
        res.status(500).json({ message: 'Internal Server Error' });
    }
}