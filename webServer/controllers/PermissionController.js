const mongoose = require('mongoose');
const Permission = require('../models/Permission');
const User = require('../models/user');
const FileInfo = require('../models/FileInfo');

// Returns all permissions for a specific file with user details
exports.getPermissions = async (req, res) => {
    try {
        const fileID = req.params.id;

        // Check if file exists using Mongoose
        const fileExists = await FileInfo.findInFiles(fileID);
        if (!fileExists) {
            return res.status(404).json({ message: 'File not found' });
        }

        const permissionsOfFile = await Permission.getPermissionsByFileID(fileID);

        // Enrich permissions with user details
        const enrichedPermissions = await Promise.all(
            permissionsOfFile.map(async (perm) => {
                const user = await User.findByID(perm.userID);
                return {
                    pid: perm.pid || perm._id,
                    fileID: perm.fileID,
                    userID: perm.userID,
                    role: perm.role,
                    userName: user ? user.name : 'Unknown',
                    userEmail: user ? user.gmail : ''
                };
            })
        );

        res.status(200).json(enrichedPermissions);
    } catch (error) {
        console.error('Get permissions error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// Updates the role of an existing permission
exports.updatePermission = async (req, res) => { 
    try {
        const fileID = req.params.id;
        const pid = req.params.pid;
        const userID = req.userId;
        const { role } = req.body;

        // Validate role
        if (!role || (role !== 'view' && role !== 'edit')) {
            return res.status(400).json({ message: 'Bad Request' });
        }

        // Check if file exists
        const file = await FileInfo.findInFiles(fileID);
        if (!file) {
            return res.status(404).json({ message: 'File not found' });
        }

        // Only owner can update permissions
        if (String(file.ownerID) !== String(userID)) {
            return res.status(403).json({ message: 'Access Denied' });
        }

        // Check if permission exists and belongs to this file
        const perm = await Permission.getPermissionByID(fileID, pid);
        if (!perm) {
            return res.status(404).json({ message: 'Permission not found' });
        }

        const updatedPerm = await Permission.update(fileID, pid, role);
        if (updatedPerm) {
            res.status(200).json(updatedPerm);
        } else {
            res.status(500).json({ message: 'Failed to update' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.createPermission = async (req, res) => {
    try {
        const fileID = req.params.id;
        const userID = req.userId;
        
        // Support both formats: { email, privilege } from frontend OR { PuserID, role }
        let { PuserID, role, email, privilege } = req.body;

        // Resolve User ID from Email if needed
        if (email && !PuserID) {
            const targetUser = await User.findByGmail(email);
            if (!targetUser) {
                return res.status(404).json({ message: 'User not found' });
            }
            PuserID = targetUser._id; // Keep as ObjectId, not string
        }

        // Normalize Role
        if (privilege && !role) {
            role = privilege.toLowerCase();
        }

        // Validate Input
        if (!fileID || !userID || !PuserID || !role) {
            return res.status(400).json({ message: 'Bad Request: Missing fields' });
        }

        if (role !== 'view' && role !== 'edit') {
            return res.status(400).json({ message: 'Bad Request: Invalid role' });
        }

        // Check File Existence and Ownership
        const file = await FileInfo.findInFiles(fileID);
        if (!file) {
            return res.status(404).json({ message: 'File Not Found' });
        }

        if (String(file.ownerID) !== String(userID)) {
            return res.status(403).json({ message: 'Access Denied: You are not the owner' });
        }

        // Check for Existing Permission (Update if exists)
        const existingPerm = await Permission.getUserPermission(fileID, PuserID);
        if (existingPerm) {
            const updatedPerm = await Permission.update(fileID, existingPerm.pid, role);
            if (updatedPerm) {
                return res.status(200).json(updatedPerm);
            }
            return res.status(500).json({ message: 'Failed to update existing permission' });
        }

        // Create New Permission
        const newPermission = await Permission.create(fileID, PuserID, role);
        res.status(201).json(newPermission);

    } catch (error) {
        console.error("Create Permission Error:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

// Deletes a specific permission
exports.deletePermission = async (req, res) => {
    try {
        const fileID = req.params.id;
        const pid = req.params.pid;
        const userID = req.userId;

        // Check file
        const file = await FileInfo.findInFiles(fileID);
        if (!file) {
            return res.status(404).json({ message: 'File Not Found' });
        }

        // Check owner
        if (String(file.ownerID) !== String(userID)) {
            return res.status(403).json({ message: 'Access Denied' });
        }

        // Check permission existence
        const perm = await Permission.getPermissionByID(fileID, pid);
        if (!perm) {
            return res.status(404).json({ message: 'Permission Not Found' });
        }

        // Delete
        const isDeleted = await Permission.delete(fileID, pid);
        if (isDeleted) {
            res.status(204).json({ message: 'No Content' });
        } else {
            res.status(500).json({ message: 'Internal Server Error' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};