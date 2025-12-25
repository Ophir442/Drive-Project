const express = require('express');
const router = express.Router();
const authorizer = require('../middleware/authorizer');

// import controllers
const folderController = require('../controllers/folder');
const usersController = require('../controllers/users');
const permissionsController = require('../controllers/permissions');
const searchController = require('../controllers/search');

// use authorizater to check if the user is authorized to access the routes
router.use(authorizer);
// if we got here, we are authorized to do the specific action we want


// --- Users Routes ---
// register
router.post('/users', usersController.register);
// get user info by ID
router.get('/users/:id', usersController.getUserInfo);
// login (check password) - return user id if exists
router.post('/tokens', usersController.login);

// --- Files Routes ---
// get all files or create a new file
router.route('/files')
    .get(folderController.getAllFiles)
    .post(folderController.createFile);

// actions on specific file by ID
router.route('/files/:id')
    .get(folderController.getFileById)
    .patch(folderController.updateFile)
    .delete(folderController.deleteFile);

// --- Permissions Routes ---
// permissions management
router.route('/files/:id/permissions')
    .get(permissionsController.getPermissions)
    .post(permissionsController.createPermission);

// actions on specific permission by pid
router.route('/files/:id/permissions/:pid')
    .patch(permissionsController.updatePermission)
    .delete(permissionsController.deletePermission);

// --- Search Routes ---
router.get('/search/:query', searchController.searchFiles);

module.exports = router;