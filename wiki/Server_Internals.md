# Server Internals - Backend Architecture

This document provides in-depth technical documentation of the Node.js web server backend, covering database schema design, controller logic, validation rules, and the request-response flow through the system.

---

## Table of Contents

1. [Technology Stack](#technology-stack)
2. [Server Architecture](#server-architecture)
3. [Database Schema](#database-schema)
4. [Request Flow](#request-flow)
5. [Controller Logic](#controller-logic)
6. [Validation and Security](#validation-and-security)
7. [C++ Storage Integration](#c-storage-integration)
8. [Error Handling](#error-handling)

---

## Technology Stack

### Core Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| **express** | ^4.18.0 | Web application framework |
| **mongoose** | ^6.0.0 | MongoDB ODM (Object Data Modeling) |
| **cors** | ^2.8.5 | Cross-Origin Resource Sharing middleware |
| **net** | Built-in | TCP socket communication with C++ server |

### Runtime Configuration

**Server Configuration** (`webServer/app.js`):
```javascript
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// Middleware
app.use(express.json({ limit: '50mb' }));           // JSON body parser (large file support)
app.use(express.urlencoded({ limit: '50mb', extended: true })); // URL-encoded parser
app.use(cors());                                    // Enable CORS for all routes

// Database Connection
mongoose.connect('mongodb://mongo:27017/googleDrive')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Could not connect to MongoDB', err));

// Routes
app.use('/api', fileRoutes);

// Start Server
app.listen(3000, '0.0.0.0', () => {
  console.log('Server is running on port 3000');
});
```

**Key Settings**:
- **Port**: 3000 (listens on all interfaces: `0.0.0.0`)
- **Body Limit**: 50MB (supports large file uploads via base64)
- **Database**: `googleDrive` on MongoDB container
- **CORS**: Enabled for all origins (development setting)

---

## Server Architecture

### Three-Layer Architecture

The backend follows a clean separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                      │
├─────────────────────────────────────────────────────────────┤
│  routes/router.js                                           │
│  - Route definitions (GET, POST, PATCH, DELETE)             │
│  - Public routes (register, login)                          │
│  - Protected routes (all others via authorizer middleware)  │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                      BUSINESS LOGIC LAYER                    │
├─────────────────────────────────────────────────────────────┤
│  controllers/                                                │
│  ├── FolderController.js     - File CRUD, upload, download  │
│  ├── userController.js       - User registration, login     │
│  ├── PermissionController.js - Sharing and access control   │
│  └── SearchController.js     - File search logic            │
│                                                              │
│  Responsibilities:                                           │
│  - Request validation                                        │
│  - Business logic execution                                  │
│  - Permission checks                                         │
│  - Coordinate between models and services                    │
│  - Format responses                                          │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                       DATA ACCESS LAYER                      │
├─────────────────────────────────────────────────────────────┤
│  models/                                                     │
│  ├── user.js        - User schema and methods               │
│  ├── FileInfo.js    - File metadata schema and methods      │
│  ├── Permission.js  - Permission schema and methods         │
│  └── webClient.js   - TCP client for C++ storage server     │
│                                                              │
│  Responsibilities:                                           │
│  - Database schema definitions                               │
│  - CRUD operations                                           │
│  - Data validation at DB level                               │
│  - Virtual fields and computed properties                    │
└───────────────────────┬─────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌──────────────┐  ┌─────────────┐  ┌──────────────────┐
│   MongoDB    │  │  C++ Server │  │  File System     │
│  Collections │  │  (TCP:8080) │  │  (Docker Volume) │
└──────────────┘  └─────────────┘  └──────────────────┘
```

---

## Database Schema

The system uses MongoDB with Mongoose ODM for schema enforcement and validation.

### Collections Overview

| Collection | Purpose | Document Count (typical) |
|------------|---------|---------------------------|
| **users** | User accounts and credentials | 10-1000+ |
| **fileinfos** | File and folder metadata | 100-10000+ |
| **permissions** | Access control records | 50-5000+ |

---

### User Schema

**File**: `webServer/models/user.js`

**Purpose**: Store user authentication credentials and profile information

```javascript
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    gmail: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    image: { type: String, required: true }
});
```

**Field Specifications**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `_id` | ObjectId | Auto-generated | MongoDB primary key |
| `name` | String | Required | User's full name |
| `gmail` | String | Required, Unique | Email address (used for login) |
| `password` | String | Required | Plain text password (≥8 chars) |
| `image` | String | Required | Base64 encoded profile image |

**Indexes**:
- `gmail`: Unique index for fast lookup and duplicate prevention

**Instance Methods**:
```javascript
userSchema.methods.verifyPassword = function(inputPassword) {
    return this.password === inputPassword;
};
```

**Static Methods**:
```javascript
// Get all users
userSchema.statics.getAllUsers = function() {
    return this.find({});
};

// Find user by email
userSchema.statics.findByGmail = function(gmail) {
    return this.findOne({ gmail: gmail });
};

// Find user by MongoDB ObjectId
userSchema.statics.findByID = function(userID) {
    return this.findById(userID);
};

// Create new user
userSchema.statics.createUser = function(userData) {
    return this.create(userData);
};
```

**Virtual Fields**:
- `id`: Maps to `_id` for consistency (enabled via `toJSON: { virtuals: true }`)

**Security Considerations**:
- ⚠️ **Passwords stored in plain text** (not recommended for production)
- ✅ **Unique constraint on email** prevents duplicate accounts
- ❌ **No email verification** implemented
- ❌ **No password hashing** (bcrypt recommended for production)

**Production Recommendations**:
```javascript
// Use bcrypt for password hashing
const bcrypt = require('bcrypt');

userSchema.pre('save', async function(next) {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 10);
    }
    next();
});

userSchema.methods.verifyPassword = async function(inputPassword) {
    return await bcrypt.compare(inputPassword, this.password);
};
```

---

### FileInfo Schema

**File**: `webServer/models/FileInfo.js`

**Purpose**: Store metadata for files and folders (actual file content stored in C++ server)

```javascript
const fileInfoSchema = new mongoose.Schema({
    name: { type: String, required: true },
    storageNameOfFile: { type: String, required: true },
    ownerID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isDir: { type: Boolean, default: false },
    parentID: { type: String, default: '/' },
    starredBy: [{ type: String }],
    trashed: { type: Boolean, default: false },
    trashedAt: { type: Date, default: null },
    lastAccessed: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now },
    modifiedAt: { type: Date, default: Date.now },
    mimeType: { type: String, default: null },
    size: { type: Number, default: 0 }
});
```

**Field Specifications**:

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `_id` | ObjectId | Auto | MongoDB primary key |
| `name` | String | Required | Display name of file/folder |
| `storageNameOfFile` | String | Required | Unique storage identifier (format: `{ownerID}_{timestamp}_{sanitizedName}`) |
| `ownerID` | ObjectId | Required | Reference to User who created file |
| `isDir` | Boolean | `false` | `true` for folders, `false` for files |
| `parentID` | String | `'/'` | Parent folder ID (`'/'` for root) |
| `starredBy` | Array[String] | `[]` | List of user IDs who starred this file |
| `trashed` | Boolean | `false` | Soft delete flag |
| `trashedAt` | Date | `null` | Timestamp when file was trashed |
| `lastAccessed` | Date | Now | Last time file was opened/viewed |
| `createdAt` | Date | Now | Creation timestamp |
| `modifiedAt` | Date | Now | Last modification timestamp |
| `mimeType` | String | `null` | MIME type (`text/plain`, `image/png`, `application/pdf`) |
| `size` | Number | `0` | File size in bytes |

**Virtual Fields**:
```javascript
fileInfoSchema.virtual('FID').get(function() {
    return this._id.toHexString();
});
```
- `FID`: String representation of `_id` for client compatibility

**Instance Methods**:

```javascript
// Update last accessed timestamp
updateLastAccessed() {
    this.lastAccessed = Date.now();
    return this.save();
}

// Move file to trash (soft delete)
moveToTrash() {
    this.trashed = true;
    this.trashedAt = Date.now();
    return this.save();
}

// Restore file from trash
restore() {
    this.trashed = false;
    this.trashedAt = null;
    return this.save();
}

// Check if user has starred this file
isStarredBy(userID) {
    return this.starredBy.includes(String(userID));
}

// Toggle star status for user
async toggleStar(userID) {
    const uid = String(userID);
    const index = this.starredBy.indexOf(uid);
    let isStarred = false;
    if (index !== -1) {
        this.starredBy.splice(index, 1);
        isStarred = false;
    } else {
        this.starredBy.push(uid);
        isStarred = true;
    }
    await this.save();
    return isStarred;
}
```

**Static Methods**:

```javascript
// Create new file
static create(nameOfFile, storageNameOfFile, ownerOfFileID, isDir = false, parentID = '/', mimeType = null, size = 0) {
    const newFile = new this({
        name: nameOfFile,
        storageNameOfFile,
        ownerID: ownerOfFileID,
        isDir,
        parentID,
        mimeType,
        size
    });
    return newFile.save();
}

// Update file metadata
static async update(fileID, newNameOfFile, newParentID, newSize = null) {
    const file = await this.findById(fileID);
    if (file) {
        if (newNameOfFile) file.name = newNameOfFile;
        if (newParentID !== undefined) file.parentID = newParentID;
        if (newSize !== null) file.size = newSize;
        file.modifiedAt = Date.now();
        return file.save();
    }
    return null;
}

// Delete file (permanent)
static delete(fileID) {
    return this.findByIdAndDelete(fileID);
}

// Get all files
static getAllFiles() {
    return this.find({});
}

// Find file by ID
static findInFiles(fileID) {
    return this.findById(fileID);
}
```

**Design Patterns**:
- **Soft Delete**: Files moved to trash retain `trashed: true` flag
- **Hierarchical Structure**: `parentID` creates folder tree (`'/'` represents root)
- **Multi-user Starring**: `starredBy` array supports multiple users starring same file
- **Computed Fields**: `FID` virtual field provides consistent ID format
- **Timestamp Tracking**: Separate timestamps for creation, modification, access, and deletion

---

### Permission Schema

**File**: `webServer/models/Permission.js`

**Purpose**: Manage file sharing and access control

```javascript
const permissionSchema = new mongoose.Schema({
    fileID: { type: mongoose.Schema.Types.ObjectId, ref: 'FileInfo', required: true },
    userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['view', 'edit'], required: true }
});
```

**Field Specifications**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `_id` | ObjectId | Auto | MongoDB primary key |
| `fileID` | ObjectId | Required, Ref: FileInfo | File being shared |
| `userID` | ObjectId | Required, Ref: User | User granted access |
| `role` | String | Required, Enum: `['view', 'edit']` | Permission level |

**Virtual Fields**:
```javascript
permissionSchema.virtual('pid').get(function() {
    return this._id.toHexString();
});
```
- `pid`: Permission ID for client compatibility

**Role Definitions**:

| Role | View File | Edit File | Delete File | Share File | Rename/Move |
|------|-----------|-----------|-------------|------------|-------------|
| **view** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **edit** | ✅ | ✅ | ✅ | ✅ | ✅ |

**Static Methods**:

```javascript
// Create new permission
static create(fileID, userID, role) {
    const newPerm = new this({ fileID, userID, role });
    return newPerm.save();
}

// Get all permissions for a file
static getPermissionsByFileID(fileID) {
    return this.find({ fileID: fileID });
}

// Get user's permission for a file
static getUserPermission(fileID, userID) {
    return this.findOne({ fileID: fileID, userID: userID });
}

// Update permission role
static async update(fileID, pid, newRole) {
    const perm = await this.findById(pid);
    if (perm) {
        perm.role = newRole;
        return perm.save();
    }
    return null;
}

// Delete permission
static delete(fileID, pid) {
    return this.findByIdAndDelete(pid);
}

// Delete all permissions for a file
static deleteByFileID(fileID) {
    return this.deleteMany({ fileID: fileID });
}
```

**Access Control Logic**:
1. **Owner**: User who created file (stored in `FileInfo.ownerID`)
   - Always has `edit` permission (implicit, no record in permissions collection)
   - Cannot be removed or downgraded
2. **Shared Users**: Explicit permission records in permissions collection
   - Can be `view` or `edit`
   - Can be removed by owner

**Example Permission Records**:
```json
[
  {
    "pid": "65a1b2c3d4e5f6g7h8i9j0k1",
    "fileID": "65a1b2c3d4e5f6g7h8i9j0k2",
    "userID": "507f1f77bcf86cd799439011",
    "role": "edit"
  },
  {
    "pid": "65a1b2c3d4e5f6g7h8i9j0k3",
    "fileID": "65a1b2c3d4e5f6g7h8i9j0k2",
    "userID": "507f1f77bcf86cd799439012",
    "role": "view"
  }
]
```

---

## Request Flow

### Example: File Upload Flow

This diagram illustrates the complete journey of a file upload request through all system layers:

```
1. CLIENT REQUEST
   │
   │  POST /api/files
   │  Headers: { Authorization: "507f1f77bcf86cd799439011" }
   │  Body: { nameOfFile: "Report.txt", content: "Hello", isDir: false, parentID: "/" }
   │
   ▼
2. EXPRESS ROUTER (routes/router.js)
   │
   │  Route Match: router.post('/files', FolderController.createFile)
   │
   ▼
3. AUTHORIZATION MIDDLEWARE (routes/authorizer.js)
   │
   │  Extract userId from Authorization header
   │  Validate user exists in database
   │  Attach req.userId = "507f1f77bcf86cd799439011"
   │  next() → Continue to controller
   │
   ▼
4. FOLDER CONTROLLER (controllers/FolderController.js)
   │
   │  A. Extract request data
   │     - nameOfFile = "Report.txt"
   │     - content = "Hello"
   │     - ownerID = req.userId
   │
   │  B. Sanitize filename
   │     - sanitizeForStorage("Report.txt")
   │     - Result: "Report.txt"
   │
   │  C. Generate storage name
   │     - storageNameOfFile = `${ownerID}_${Date.now()}_Report.txt`
   │     - Example: "507f1f77bcf86cd799439011_1706443200000_Report.txt"
   │
   │  D. Encode content to Base64
   │     - encodedContent = Buffer.from("Hello").toString('base64')
   │     - Result: "SGVsbG8="
   │
   │  E. Calculate size
   │     - size = Buffer.byteLength("Hello", 'utf8')
   │     - Result: 5 bytes
   │
   ▼
5. WEB CLIENT MODEL (models/webClient.js)
   │
   │  A. Establish TCP connection to C++ server
   │     - Host: 'server' (Docker service name)
   │     - Port: 8080
   │
   │  B. Send storage command
   │     - Command: "POST 507f1f77bcf86cd799439011_1706443200000_Report.txt SGVsbG8="
   │     - Protocol: TCP socket write
   │
   │  C. Queue request (prevent concurrency issues)
   │     - Add to requestQueue
   │     - Process sequentially
   │
   │  D. Wait for response
   │     - Read header (8 bytes): message length
   │     - Read body: status code and message
   │     - Example response: "201 Created"
   │
   ▼
6. C++ STORAGE SERVER (src/Server.cpp)
   │
   │  [Handled by ThreadPool → FolderManager → Physical Storage]
   │  [See "Storage Protocol" document for details]
   │
   │  Response: "201 Created"
   │
   ▼
7. BACK TO FOLDER CONTROLLER
   │
   │  A. Check C++ server response
   │     - If contains "201": success → continue
   │     - Else: return 500 error
   │
   │  B. Create FileInfo record in MongoDB
   │     - await FileInfo.create(
   │         "Report.txt",                              // name
   │         "507f1f77bcf86cd799439011_1706443200000_Report.txt", // storageNameOfFile
   │         "507f1f77bcf86cd799439011",               // ownerID
   │         false,                                     // isDir
   │         "/",                                       // parentID
   │         "text/plain",                              // mimeType
   │         5                                          // size
   │       )
   │
   │  C. Create owner permission
   │     - await Permission.create(newFile.FID, ownerID, 'edit')
   │
   │  D. Format response
   │     - Return file metadata as JSON
   │
   ▼
8. EXPRESS RESPONSE
   │
   │  Status: 201 Created
   │  Body: {
   │    "FID": "65a1b2c3d4e5f6g7h8i9j0k4",
   │    "name": "Report.txt",
   │    "isDir": false,
   │    "ownerID": "507f1f77bcf86cd799439011",
   │    "mimeType": "text/plain",
   │    "size": 5,
   │    "createdAt": "2026-01-28T14:00:00.000Z"
   │  }
   │
   ▼
9. CLIENT RECEIVES RESPONSE
   │
   │  Frontend updates UI with new file
```

**Transaction Safety**:
- **Rollback on DB Failure**: If MongoDB save fails, the C++ server file is deleted
```javascript
try {
    const newFile = await FileInfo.create(...);
    await Permission.create(...);
} catch (dbError) {
    // Rollback: Delete file from C++ storage
    await WebClient.send('DELETE ' + storageNameOfFile);
    throw dbError;
}
```

---

## Controller Logic

### FolderController

**File**: `webServer/controllers/FolderController.js`

**Primary Responsibilities**:
- File and folder CRUD operations
- File content retrieval and updates
- Special view filters (shared, starred, recent, trash)
- Coordinate between MongoDB metadata and C++ storage

**Key Functions**:

#### 1. createFile
**Purpose**: Create new file or folder

**Logic Flow**:
```javascript
exports.createFile = async (req, res) => {
    const { nameOfFile, isDir, content, parentID, mimeType } = req.body;
    const ownerOfFileID = req.userId;

    // 1. Validation
    if (!nameOfFile) return res.status(400).json({ message: 'Missing required fields' });

    // 2. Sanitize filename (remove special chars, limit length)
    const sanitizedName = sanitizeForStorage(nameOfFile);
    
    // 3. Generate unique storage name
    const storageNameOfFile = `${ownerOfFileID}_${Date.now()}_${sanitizedName}`;

    // 4. Encode content to Base64
    const encodedContent = encodeContent(content);
    const size = content ? Buffer.byteLength(content, 'utf8') : 0;
    
    // 5. Save to C++ storage server (TCP)
    const sendResponse = await WebClient.send('POST ' + storageNameOfFile + ' ' + encodedContent);

    // 6. Check storage success
    if (sendResponse && sendResponse.includes('201')) {
        try {
            // 7. Save metadata to MongoDB
            const newFile = await FileInfo.create(nameOfFile, storageNameOfFile, ownerOfFileID, isDir, parentID, mimeType, size);
            
            // 8. Create owner permission
            await Permission.create(newFile.FID, ownerOfFileID, 'edit');
            
            // 9. Return success response
            res.status(201).json({
                FID: newFile.FID,
                name: newFile.name,
                isDir: newFile.isDir,
                ownerID: newFile.ownerID,
                mimeType: newFile.mimeType,
                size: newFile.size,
                createdAt: newFile.createdAt,
            });
        } catch (dbError) {
            // Rollback: Delete file from storage if DB save fails
            console.error("DB Save failed, rolling back storage:", dbError);
            await WebClient.send('DELETE ' + storageNameOfFile);
            throw dbError;
        }
    } else {
        res.status(500).json({ message: 'Error storing file in WebClient' });
    }
};
```

**Filename Sanitization**:
```javascript
const sanitizeForStorage = (filename) => {
    return filename
        .replace(/\s+/g, '_')           // Replace spaces with underscores
        .replace(/[^a-zA-Z0-9._-]/g, '') // Remove special characters
        .substring(0, 200);             // Limit length to 200 chars
};
```

#### 2. updateFile
**Purpose**: Update file name, content, or parent folder

**Permission Check**:
```javascript
const userPermission = await Permission.getUserPermission(fileID, userID);
if (!userPermission || userPermission.role !== 'edit') {
    return res.status(403).json({ message: 'Forbidden' });
}
```

**Update Logic**:
- If `newContent` provided → Update storage AND database
- If only metadata changed → Update database only

**Storage Update (Optimistic)**:
```javascript
// Delete old content
await WebClient.send('DELETE ' + fileToUpdate.storageNameOfFile);

// Write new content
const postResponse = await WebClient.send('POST ' + fileToUpdate.storageNameOfFile + ' ' + encodedContent);

// Check success before updating DB
if (!postResponse || !postResponse.includes('201')) {
    throw new Error('WebClient update failed');
}

// Update database
await FileInfo.update(fileID, newNameOfFile, newParentID, newSize);
```

#### 3. getAllFiles
**Purpose**: Retrieve all files accessible to user (owned + shared)

**Access Logic**:
```javascript
const allFiles = await FileInfo.getAllFiles();
const accessibleFiles = [];

for (const file of allFiles) {
    let hasAccess = false;
    let userRole = null;

    // Check if user is owner
    if (String(file.ownerID) === String(userID)) {
        hasAccess = true;
        userRole = 'edit';
    } else {
        // Check if user has explicit permission
        const userPerm = await Permission.getUserPermission(file.FID, userID);
        if (userPerm) {
            hasAccess = true;
            userRole = userPerm.role;
        }
    }

    if (hasAccess && !file.trashed) {
        accessibleFiles.push({
            ...file.toJSON(),
            permission: userRole
        });
    }
}

return accessibleFiles;
```

#### 4. Special Views

**Shared Files**:
```javascript
exports.getSharedFiles = async (req, res) => {
    const userID = req.userId;
    const allFiles = await FileInfo.getAllFiles();
    
    // Filter: Files NOT owned by user BUT have explicit permission
    const sharedFiles = [];
    for (const file of allFiles) {
        if (String(file.ownerID) !== String(userID)) {
            const userPerm = await Permission.getUserPermission(file.FID, userID);
            if (userPerm && !file.trashed) {
                sharedFiles.push(file);
            }
        }
    }
    res.status(200).json(sharedFiles);
};
```

**Starred Files**:
```javascript
exports.getStarredFiles = async (req, res) => {
    const userID = req.userId;
    const allFiles = await FileInfo.getAllFiles();
    
    // Filter: Files where user is in starredBy array
    const starredFiles = allFiles.filter(file => 
        file.isStarredBy(userID) && !file.trashed
    );
    res.status(200).json(starredFiles);
};
```

**Recent Files**:
```javascript
exports.getRecentFiles = async (req, res) => {
    const userID = req.userId;
    const allFiles = await FileInfo.getAllFiles();
    
    // Get accessible files
    const accessibleFiles = /* ... access check logic ... */;
    
    // Sort by lastAccessed (descending) and limit to 10
    const recentFiles = accessibleFiles
        .sort((a, b) => new Date(b.lastAccessed) - new Date(a.lastAccessed))
        .slice(0, 10);
    
    res.status(200).json(recentFiles);
};
```

---

### UserController

**File**: `webServer/controllers/userController.js`

**Primary Responsibilities**:
- User registration with validation
- User login and authentication
- User profile retrieval

**Key Functions**:

#### register
```javascript
register: async (req, res) => {
    const { name, gmail, password, image } = req.body;

    // 1. Validate required fields
    if (!name || !gmail || !password || !image) {
        return res.status(400).json({ error: "400 Bad Request" });
    }
    
    // 2. Validate password length
    if (password.length < 8) {
        return res.status(400).json({ 
            error: "Password must be at least 8 characters long" 
        });
    }

    // 3. Check for duplicate email
    const existingUser = await User.findByGmail(gmail);
    if (existingUser) {
        return res.status(409).json({ error: "409 Conflict" });
    }

    // 4. Create user
    await User.createUser({ name, gmail, password, image });
    res.status(201).json({ message: "201 Created" });
}
```

#### login
```javascript
login: async (req, res) => {
    const { gmail, password } = req.body;
    
    // 1. Validate input
    if (!gmail || !password) {
        return res.status(400).json({ error: "400 Bad Request" });
    }

    // 2. Find user by email
    const user = await User.findByGmail(gmail);

    // 3. Verify password
    if (!user || !user.verifyPassword(password)) {
        return res.status(404).json({ error: "404 Not Found" });
    }

    // 4. Return user ID (acts as auth token)
    res.status(200).send(String(user._id));
}
```

---

## Validation and Security

### Input Validation

**Registration Validation**:
```javascript
// Required fields check
if (!name || !gmail || !password || !image) {
    return res.status(400).json({ error: "400 Bad Request" });
}

// Password length validation
if (password.length < 8) {
    return res.status(400).json({ 
        error: "Password must be at least 8 characters long" 
    });
}

// Email uniqueness validation
const existingUser = await User.findByGmail(gmail);
if (existingUser) {
    return res.status(409).json({ error: "409 Conflict" });
}
```

**File Creation Validation**:
```javascript
// Required field validation
if (!nameOfFile) {
    return res.status(400).json({ message: 'Missing required fields' });
}

// Filename sanitization
const sanitizedName = sanitizeForStorage(nameOfFile);

// Size calculation and validation
const size = content ? Buffer.byteLength(content, 'utf8') : 0;
```

**Permission Validation**:
```javascript
// Role validation
if (!role || (role !== 'view' && role !== 'edit')) {
    return res.status(400).json({ message: 'Bad Request: Invalid role' });
}

// Ownership validation
if (String(file.ownerID) !== String(userID)) {
    return res.status(403).json({ 
        message: 'Access Denied: You are not the owner' 
    });
}
```

### Authorization Middleware

**File**: `webServer/routes/authorizer.js`

**Purpose**: Validate authentication token and attach user ID to request

```javascript
module.exports = async (req, res, next) => {
    const token = req.headers.authorization;
    
    if (!token) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    // Verify token (user ID) exists in database
    const user = await User.findByID(token);
    
    if (!user) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    // Attach user ID to request for downstream use
    req.userId = token;
    next();
};
```

**Usage in Router**:
```javascript
// Public routes (no auth required)
router.post('/users', usersController.register);
router.post('/tokens', usersController.login);

// Protected routes (auth required)
router.use(authorizer); // Apply middleware to all routes below

router.get('/files', FolderController.getAllFiles);
router.post('/files', FolderController.createFile);
// ... all other routes ...
```

---

## C++ Storage Integration

### WebClient Model

**File**: `webServer/models/webClient.js`

**Purpose**: TCP client for communicating with C++ storage server

**Architecture**:
```javascript
class WebClient {
    constructor() {
        this.serverHost = 'server';  // Docker service name
        this.serverPort = 8080;
        this.client = new net.Socket();
        this.isConnected = false;
        this.requestQueue = [];       // Prevent concurrent requests
        this.isProcessing = false;
        this.connect();
    }
}
```

**Request Queue Pattern**:
```javascript
send(command) {
    return new Promise((resolve, reject) => {
        // Add request to queue
        this.requestQueue.push({ command, resolve, reject });

        // Process queue sequentially
        this.processQueue();
    });
}

processQueue() {
    if (this.isProcessing || this.requestQueue.length === 0) {
        return;
    }

    this.isProcessing = true;
    const { command, resolve, reject } = this.requestQueue.shift();

    // Send command via TCP
    this.client.write(command + '\n');

    // Wait for response...
}
```

**Protocol Handling**:
```javascript
const onData = (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);

    // Parse Header: First 8 bytes = message length
    if (expectedLength === 0 && buffer.length >= 8) {
        const header = buffer.toString('utf8', 0, 8);
        expectedLength = parseInt(header.trim());
    }

    // Full Message Received
    if (expectedLength !== 0 && buffer.length >= 8 + expectedLength) {
        const response = buffer.toString('utf8', 8, 8 + expectedLength);
        cleanup();
        resolve(response);
        
        // Process next request in queue
        this.isProcessing = false;
        this.processQueue();
    }
};
```

**Command Format**:
- `POST <storageName> <base64Content>` - Create/update file
- `GET <storageName>` - Retrieve file
- `DELETE <storageName>` - Delete file

**Response Format**:
```
<8-byte length header><status code> <message>
```

Example: `00000011200 Success` (11 bytes: "200 Success")

---

## Error Handling

### Controller-Level Error Handling

**Pattern**:
```javascript
exports.someFunction = async (req, res) => {
    try {
        // Business logic
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
```

### Common Error Responses

| Status Code | Scenario | Example Message |
|-------------|----------|-----------------|
| `400 Bad Request` | Missing required fields | `"Missing required fields"` |
| `401 Unauthorized` | Invalid/missing auth token | `"Unauthorized"` |
| `403 Forbidden` | Insufficient permissions | `"Forbidden"` |
| `404 Not Found` | Resource doesn't exist | `"File not found"` |
| `409 Conflict` | Duplicate resource | `"409 Conflict"` |
| `500 Internal Server Error` | Server/database error | `"Internal Server Error"` |

### Rollback Mechanisms

**File Creation Rollback**:
```javascript
try {
    const newFile = await FileInfo.create(...);
    await Permission.create(...);
} catch (dbError) {
    // Rollback: Delete file from C++ storage
    await WebClient.send('DELETE ' + storageNameOfFile);
    throw dbError;
}
```

---

## Performance Considerations

### Request Queue (WebClient)
- **Problem**: Concurrent TCP requests could mix responses
- **Solution**: Sequential queue processing ensures correct response pairing

### Database Queries
- **Problem**: Multiple sequential queries in loops
- **Solution**: Consider using aggregation pipeline or `Promise.all()` for parallel queries

**Example Optimization**:
```javascript
// Before (sequential)
for (const file of files) {
    const userPerm = await Permission.getUserPermission(file.FID, userID);
}

// After (parallel)
const permissionPromises = files.map(file => 
    Permission.getUserPermission(file.FID, userID)
);
const permissions = await Promise.all(permissionPromises);
```

### Connection Pooling
- MongoDB uses connection pooling by default
- TCP socket to C++ server is persistent (reused across requests)

---

**Last Updated**: January 2026  
**Database**: MongoDB 6.x  
**ODM**: Mongoose 6.0+  
**Architecture**: MVC Pattern with Service Layer
