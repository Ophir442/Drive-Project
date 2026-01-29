# Server Internals - Backend Architecture

Technical documentation of the Node.js web server backend, covering database schema design, controller logic, validation rules, and request-response flow.

---

## Technology Stack

| Package | Purpose |
|---------|---------|
| **express** | Web application framework |
| **mongoose** | MongoDB ODM (Object Data Modeling) |
| **cors** | Cross-Origin Resource Sharing middleware |
| **net** | TCP socket communication with C++ server |

**Server Configuration**:
- **Port**: 3000 (listens on all interfaces: `0.0.0.0`)
- **Body Limit**: 50MB (supports large file uploads via base64)
- **Database**: `googleDrive` on MongoDB container

---

## Server Architecture

The backend follows a **three-layer architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                      │
│  routes/router.js - Route definitions, middleware           │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                      BUSINESS LOGIC LAYER                    │
│  controllers/                                                │
│  ├── FolderController.js  - File CRUD, upload, download     │
│  ├── userController.js    - User registration, login        │
│  ├── PermissionController.js - Sharing and access control   │
│  └── SearchController.js  - File search logic               │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                       DATA ACCESS LAYER                      │
│  models/                                                     │
│  ├── user.js        - User schema and methods               │
│  ├── FileInfo.js    - File metadata schema                  │
│  ├── Permission.js  - Permission schema                     │
│  └── webClient.js   - TCP client for C++ storage server     │
└───────────────────────┬─────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
   MongoDB         C++ Server      File System
   (Port 27017)    (TCP:8080)     (Docker Volume)
```

---

## Database Schema

### Collections Overview

| Collection | Purpose |
|------------|---------|
| **users** | User accounts and credentials |
| **fileinfos** | File and folder metadata |
| **permissions** | Access control records |

### User Schema

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| name | String | Required | User's full name |
| gmail | String | Required, Unique | Email for login |
| password | String | Required | Password (≥8 chars) |
| image | String | Required | Base64 profile image |

**Methods**:
- `verifyPassword(input)`: Compare password
- `findByGmail(email)`: Find user by email
- `createUser(data)`: Create new user

### FileInfo Schema

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| name | String | Required | Display name |
| storageNameOfFile | String | Required | Unique storage identifier |
| ownerID | ObjectId | Required | Reference to owner User |
| isDir | Boolean | false | True for folders |
| parentID | String | `/` | Parent folder ID |
| starredBy | Array | [] | User IDs who starred this |
| trashed | Boolean | false | Soft delete flag |
| trashedAt | Date | null | When trashed |
| lastAccessed | Date | Now | Last access time |
| createdAt | Date | Now | Creation time |
| modifiedAt | Date | Now | Last modification |
| mimeType | String | null | File MIME type |
| size | Number | 0 | Size in bytes |

**Virtual Fields**: `FID` - String representation of `_id`

**Instance Methods**:
- `updateLastAccessed()`: Update access timestamp
- `moveToTrash()` / `restore()`: Soft delete operations
- `isStarredBy(userID)` / `toggleStar(userID)`: Star management

**Design Patterns**:
- **Soft Delete**: Files retain `trashed: true` instead of permanent deletion
- **Hierarchical Folders**: `parentID` creates folder tree (`/` = root)
- **Multi-user Starring**: `starredBy` array supports many users

### Permission Schema

| Field | Type | Description |
|-------|------|-------------|
| fileID | ObjectId | Reference to file |
| userID | ObjectId | Reference to user |
| role | String | `view` or `edit` |

**Role Capabilities**:

| Role | View | Edit | Delete | Share |
|------|------|------|--------|-------|
| view | ✅ | ❌ | ❌ | ❌ |
| edit | ✅ | ✅ | ✅ | ✅ |

**Access Control Logic**:
- **Owner**: User who created file (implicit edit, no permission record needed)
- **Shared Users**: Explicit permission records with view/edit role

---

## Request Flow: File Upload

```
1. CLIENT REQUEST
   POST /api/files with auth header and file data

2. EXPRESS ROUTER
   Route match: router.post('/files', FolderController.createFile)

3. AUTHORIZATION MIDDLEWARE
   Extract userId from Authorization header
   Validate user exists → attach req.userId → next()

4. FOLDER CONTROLLER
   a. Extract: nameOfFile, content, parentID, mimeType
   b. Sanitize filename (remove special chars, limit length)
   c. Generate storage name: {ownerID}_{timestamp}_{name}
   d. Encode content to Base64
   e. Calculate file size

5. WEB CLIENT (TCP to C++ Server)
   a. Send: "POST <storageName> <base64Content>\n"
   b. Wait for response from C++ server

6. C++ STORAGE SERVER
   ThreadPool → FolderManager → Write to disk
   Returns: "201 Created"

7. BACK TO CONTROLLER
   a. Verify C++ response contains "201"
   b. Create FileInfo record in MongoDB
   c. Create Permission record for owner
   d. Return file metadata as JSON

8. CLIENT RECEIVES RESPONSE
   Status 201 with new file data
```

**Transaction Safety**: If MongoDB save fails, the file is deleted from C++ storage (rollback).

---

## Controller Logic

### FolderController

**Responsibilities**:
- File and folder CRUD operations
- File content retrieval and updates
- Special view filters (shared, starred, recent, trash)
- Coordinate between MongoDB metadata and C++ storage

**Key Functions**:
- `createFile()`: Create with storage coordination
- `updateFile()`: Update content and/or metadata
- `getAllFiles()`: Filter by access (owned + shared)
- `getSharedFiles()`, `getStarredFiles()`, `getRecentFiles()`: Special views

### UserController

**Responsibilities**:
- User registration with validation
- Login and authentication
- Profile retrieval

**Validation**:
- All fields required for registration
- Password minimum 8 characters
- Email must be unique (409 Conflict on duplicate)

### PermissionController

**Responsibilities**:
- Create/update/delete file permissions
- Validate ownership before sharing

**Rules**:
- Only file owner can share
- Role must be `view` or `edit`
- Prevents duplicate permissions (updates existing)

---

## Authorization Middleware

Applied to all protected routes after public routes (register, login).

**Flow**:
1. Extract token from `Authorization` header
2. If missing → return 401 Unauthorized
3. Verify user exists in database
4. If not found → return 401 Unauthorized
5. Attach `req.userId` for downstream use
6. Call `next()` to continue

---

## C++ Storage Integration

The **WebClient** model handles TCP communication with the C++ storage server.

**Request Queue Pattern**: Processes requests sequentially to prevent response mixing when multiple concurrent requests arrive.

**Commands**:
- `POST <storageName> <base64Content>` - Create/update file
- `GET <storageName>` - Retrieve file content
- `DELETE <storageName>` - Delete file

**Response Format**: 8-byte length header + body

---

## Error Handling

| Status | Scenario |
|--------|----------|
| 400 | Missing required fields, invalid input |
| 401 | Invalid/missing auth token |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Duplicate resource |
| 500 | Server/database error |

All errors return JSON: `{ "message": "Error description" }`

---

**Last Updated**: January 2026
**Database**: MongoDB 6.x | **ODM**: Mongoose 6.0+
