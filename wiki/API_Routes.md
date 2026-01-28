# API Routes Reference

This document provides comprehensive documentation for all REST API endpoints available in the Google Drive Clone web server backend. All endpoints follow RESTful conventions and return JSON responses.

---

## Base URL

All API routes are prefixed with `/api/`

**Development Server**: `http://localhost:3000/api/`  
**Docker Container**: `http://web-server:3000/api/` (internal network)

---

## Authentication

Most routes require authentication using a token obtained from the login endpoint.

### Authentication Header

```
Authorization: <user_id>
```

**Example**:
```
Authorization: 507f1f77bcf86cd799439011
```

### Token Format

The system uses a simplified JWT-like approach where the `user_id` (MongoDB ObjectId) acts as the authentication token. This token must be included in the `Authorization` header for all protected routes.

### Public Routes (No Authentication Required)
- `POST /api/users` (Register)
- `POST /api/tokens` (Login)

### Protected Routes (Authentication Required)
All other routes require the `Authorization` header with a valid user ID.

---

## API Endpoints Overview

| Category | Endpoint Count | Description |
|----------|----------------|-------------|
| **Users** | 3 | User registration, login, profile retrieval |
| **Files** | 15 | File/folder CRUD, retrieval, special views |
| **Permissions** | 4 | Share management and access control |
| **Search** | 1 | File and content search |

**Total Endpoints**: 23

---

## Users API

### Register User

**Endpoint**: `POST /api/users`  
**Authentication**: ❌ Not required  
**Description**: Register a new user account

**Request Body**:
```json
{
  "name": "John Doe",
  "gmail": "john@example.com",
  "password": "password123",
  "image": "data:image/png;base64,iVBORw0KGgoAAAANS..."
}
```

**Validation Rules**:
- `name`: Required, string
- `gmail`: Required, string, unique, valid email format
- `password`: Required, string, minimum 8 characters
- `image`: Required, string, base64 encoded image

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `201 Created` | `{"message": "201 Created"}` | User created successfully |
| `400 Bad Request` | `{"error": "400 Bad Request"}` | Missing required fields |
| `400 Bad Request` | `{"error": "Password must be at least 8 characters long"}` | Password too short |
| `409 Conflict` | `{"error": "409 Conflict"}` | Email already registered |
| `500 Internal Server Error` | `{"error": "Internal Server Error"}` | Server error |

**Example Request**:
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "gmail": "john@example.com",
    "password": "password123",
    "image": "data:image/png;base64,iVBORw..."
  }'
```

---

### Login (Create Token)

**Endpoint**: `POST /api/tokens`  
**Authentication**: ❌ Not required  
**Description**: Authenticate user and retrieve user ID token

**Request Body**:
```json
{
  "gmail": "john@example.com",
  "password": "password123"
}
```

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | `507f1f77bcf86cd799439011` | User ID (use as auth token) |
| `400 Bad Request` | `{"error": "400 Bad Request"}` | Missing email or password |
| `404 Not Found` | `{"error": "404 Not Found"}` | Invalid credentials |
| `500 Internal Server Error` | `{"error": "Internal Server Error"}` | Server error |

**Example Request**:
```bash
curl -X POST http://localhost:3000/api/tokens \
  -H "Content-Type: application/json" \
  -d '{
    "gmail": "john@example.com",
    "password": "password123"
  }'
```

**Example Response**:
```
507f1f77bcf86cd799439011
```

**Usage**: Store returned user ID and include in `Authorization` header for subsequent requests.

---

### Get User Info

**Endpoint**: `GET /api/users/:id`  
**Authentication**: ✅ Required  
**Description**: Retrieve user information by user ID

**URL Parameters**:
- `id` - User's MongoDB ObjectId

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | User object (see below) | User data retrieved |
| `404 Not Found` | `{"error": "404 Not Found"}` | User not found |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"error": "Internal Server Error"}` | Server error |

**Success Response Body**:
```json
{
  "name": "John Doe",
  "ID": "507f1f77bcf86cd799439011",
  "gmail": "john@example.com",
  "image": "data:image/png;base64,iVBORw..."
}
```

**Example Request**:
```bash
curl -X GET http://localhost:3000/api/users/507f1f77bcf86cd799439011 \
  -H "Authorization: 507f1f77bcf86cd799439011"
```

---

## Files API

### Get All Files

**Endpoint**: `GET /api/files`  
**Authentication**: ✅ Required  
**Description**: Retrieve all files and folders accessible to the authenticated user (owned or shared)

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | Array of file objects | Files retrieved successfully |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Success Response Body**:
```json
[
  {
    "FID": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "Project Report.txt",
    "isDir": false,
    "ownerID": "507f1f77bcf86cd799439011",
    "ownerName": "John Doe",
    "parentID": "/",
    "starred": false,
    "trashed": false,
    "mimeType": "text/plain",
    "size": 2048,
    "createdAt": "2026-01-28T10:00:00.000Z",
    "modifiedAt": "2026-01-28T10:30:00.000Z",
    "lastAccessed": "2026-01-28T11:00:00.000Z",
    "permission": "edit"
  },
  {
    "FID": "65a1b2c3d4e5f6g7h8i9j0k2",
    "name": "Documents",
    "isDir": true,
    "ownerID": "507f1f77bcf86cd799439011",
    "ownerName": "John Doe",
    "parentID": "/",
    "starred": false,
    "trashed": false,
    "mimeType": null,
    "size": 0,
    "createdAt": "2026-01-27T09:00:00.000Z",
    "modifiedAt": "2026-01-27T09:00:00.000Z",
    "lastAccessed": "2026-01-28T11:00:00.000Z",
    "permission": "edit"
  }
]
```

**Field Descriptions**:
- `FID`: File unique identifier (MongoDB ObjectId)
- `name`: File or folder name
- `isDir`: Boolean indicating if item is a directory
- `ownerID`: User ID of the file owner
- `ownerName`: Display name of the owner
- `parentID`: Parent folder ID (`/` for root)
- `starred`: Boolean indicating if user starred this file
- `trashed`: Boolean indicating if file is in trash
- `mimeType`: MIME type (`text/plain`, `image/png`, `application/pdf`, etc.)
- `size`: File size in bytes
- `createdAt`: ISO 8601 timestamp of creation
- `modifiedAt`: ISO 8601 timestamp of last modification
- `lastAccessed`: ISO 8601 timestamp of last access
- `permission`: User's permission level (`view` or `edit`)

---

### Create File or Folder

**Endpoint**: `POST /api/files`  
**Authentication**: ✅ Required  
**Description**: Create a new file or folder

**Request Body**:
```json
{
  "nameOfFile": "New Document.txt",
  "isDir": false,
  "content": "Hello, World!",
  "parentID": "/",
  "mimeType": "text/plain"
}
```

**Field Descriptions**:
- `nameOfFile`: Required, string - Name of the file or folder
- `isDir`: Optional, boolean, default `false` - Set to `true` for folders
- `content`: Optional, string - File content (for text files)
- `parentID`: Optional, string, default `/` - Parent folder ID
- `mimeType`: Optional, string - MIME type of the file

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `201 Created` | File object (see below) | File created successfully |
| `400 Bad Request` | `{"message": "Missing required fields"}` | Missing `nameOfFile` |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Error storing file in WebClient"}` | C++ server error |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Success Response Body**:
```json
{
  "FID": "65a1b2c3d4e5f6g7h8i9j0k3",
  "name": "New Document.txt",
  "isDir": false,
  "ownerID": "507f1f77bcf86cd799439011",
  "mimeType": "text/plain",
  "size": 13,
  "createdAt": "2026-01-28T12:00:00.000Z"
}
```

---

### Get File Content by ID

**Endpoint**: `GET /api/files/:id`  
**Authentication**: ✅ Required  
**Description**: Retrieve file metadata and content

**URL Parameters**:
- `id` - File ID (MongoDB ObjectId)

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | File object with content | File retrieved successfully |
| `403 Forbidden` | `{"message": "Forbidden"}` | User lacks permission |
| `404 Not Found` | `{"message": "File not found"}` | File doesn't exist |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Success Response Body**:
```json
{
  "FID": "65a1b2c3d4e5f6g7h8i9j0k1",
  "name": "Project Report.txt",
  "content": "Hello, World!",
  "isDir": false,
  "ownerID": "507f1f77bcf86cd799439011",
  "size": 13,
  "mimeType": "text/plain",
  "modifiedAt": "2026-01-28T10:30:00.000Z"
}
```

**Note**: `content` field is populated from the C++ storage server.

---

### Update File

**Endpoint**: `PATCH /api/files/:id`  
**Authentication**: ✅ Required  
**Description**: Update file name, content, or parent folder (requires `edit` permission)

**URL Parameters**:
- `id` - File ID

**Request Body** (all fields optional):
```json
{
  "newNameOfFile": "Renamed Document.txt",
  "newContent": "Updated content here",
  "newParentID": "65a1b2c3d4e5f6g7h8i9j0k2"
}
```

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | Updated file object | File updated successfully |
| `403 Forbidden` | `{"message": "Forbidden"}` | User lacks `edit` permission |
| `404 Not Found` | `{"message": "File not found"}` | File doesn't exist |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Success Response Body**:
```json
{
  "FID": "65a1b2c3d4e5f6g7h8i9j0k1",
  "name": "Renamed Document.txt",
  "isDir": false,
  "ownerID": "507f1f77bcf86cd799439011",
  "size": 20,
  "modifiedAt": "2026-01-28T13:00:00.000Z"
}
```

---

### Delete File (Move to Trash)

**Endpoint**: `DELETE /api/files/:id`  
**Authentication**: ✅ Required  
**Description**: Soft delete - move file to trash (requires `edit` permission)

**URL Parameters**:
- `id` - File ID

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `204 No Content` | (empty) | File moved to trash successfully |
| `403 Forbidden` | `{"message": "Forbidden"}` | User lacks `edit` permission |
| `404 Not Found` | `{"message": "File not found"}` | File doesn't exist |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Note**: This is a soft delete. File remains in database with `trashed: true`. Use "Restore" or "Permanent Delete" endpoints to recover or permanently remove.

---

### Get Shared Files

**Endpoint**: `GET /api/files/shared`  
**Authentication**: ✅ Required  
**Description**: Retrieve all files shared with the authenticated user by other users

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | Array of file objects | Shared files retrieved |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Success Response Body**: Array of file objects (same structure as "Get All Files")

---

### Get Starred Files

**Endpoint**: `GET /api/files/starred`  
**Authentication**: ✅ Required  
**Description**: Retrieve all files starred (favorited) by the authenticated user

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | Array of file objects | Starred files retrieved |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

---

### Get Recent Files

**Endpoint**: `GET /api/files/recent`  
**Authentication**: ✅ Required  
**Description**: Retrieve recently accessed files (sorted by `lastAccessed`)

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | Array of file objects | Recent files retrieved (sorted by last accessed, descending) |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

---

### Get Trashed Files

**Endpoint**: `GET /api/files/trash`  
**Authentication**: ✅ Required  
**Description**: Retrieve all files in trash (soft deleted)

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | Array of file objects | Trashed files retrieved |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Note**: Response includes `trashedAt` timestamp field.

---

### Empty Trash

**Endpoint**: `DELETE /api/files/trash`  
**Authentication**: ✅ Required  
**Description**: Permanently delete all files in trash for the authenticated user

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | `{"message": "Trash emptied", "deletedCount": 5}` | All trash files permanently deleted |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Warning**: This operation is irreversible. All files in trash are permanently deleted from both database and storage.

---

### Toggle Star

**Endpoint**: `POST /api/files/:id/star`  
**Authentication**: ✅ Required  
**Description**: Star or unstar a file (toggle favorite status)

**URL Parameters**:
- `id` - File ID

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | `{"message": "File starred", "isStarred": true}` | File starred |
| `200 OK` | `{"message": "File unstarred", "isStarred": false}` | File unstarred |
| `403 Forbidden` | `{"message": "Forbidden"}` | User lacks access |
| `404 Not Found` | `{"message": "File not found"}` | File doesn't exist |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Note**: This is a toggle operation. If file is already starred, it will be unstarred, and vice versa.

---

### Restore File

**Endpoint**: `POST /api/files/:id/restore`  
**Authentication**: ✅ Required  
**Description**: Restore a file from trash (requires `edit` permission)

**URL Parameters**:
- `id` - File ID

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | `{"message": "File restored"}` | File restored to original location |
| `403 Forbidden` | `{"message": "Forbidden"}` | User lacks `edit` permission |
| `404 Not Found` | `{"message": "File not found"}` | File doesn't exist |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

---

### Copy File

**Endpoint**: `POST /api/files/:id/copy`  
**Authentication**: ✅ Required  
**Description**: Create a duplicate of a file in the same folder

**URL Parameters**:
- `id` - File ID

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `201 Created` | Copy file object | File copied successfully |
| `403 Forbidden` | `{"message": "Forbidden"}` | User lacks access |
| `404 Not Found` | `{"message": "File not found"}` | File doesn't exist |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Success Response Body**:
```json
{
  "FID": "65a1b2c3d4e5f6g7h8i9j0k5",
  "name": "Project Report - Copy.txt",
  "isDir": false,
  "ownerID": "507f1f77bcf86cd799439011",
  "mimeType": "text/plain",
  "size": 2048,
  "createdAt": "2026-01-28T14:00:00.000Z"
}
```

**Note**: Copy name has " - Copy" suffix appended.

---

### Permanently Delete File

**Endpoint**: `DELETE /api/files/:id/permanent`  
**Authentication**: ✅ Required  
**Description**: Permanently delete a file from trash (requires `edit` permission)

**URL Parameters**:
- `id` - File ID

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `204 No Content` | (empty) | File permanently deleted |
| `403 Forbidden` | `{"message": "Forbidden"}` | User lacks `edit` permission |
| `404 Not Found` | `{"message": "File not found"}` | File doesn't exist or not in trash |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Warning**: This operation is irreversible. File is removed from database and physical storage.

---

### Remove Access (Unshare)

**Endpoint**: `DELETE /api/files/:id/access`  
**Authentication**: ✅ Required  
**Description**: Remove own access to a shared file (leave shared file)

**URL Parameters**:
- `id` - File ID

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | `{"message": "Access removed"}` | Permission deleted successfully |
| `403 Forbidden` | `{"message": "Cannot remove owner"}` | Owners cannot remove themselves |
| `404 Not Found` | `{"message": "File not found"}` | File doesn't exist |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Note**: Owners cannot use this endpoint to leave their own files. Use regular delete instead.

---

## Permissions API

### Get Permissions

**Endpoint**: `GET /api/files/:id/permissions`  
**Authentication**: ✅ Required  
**Description**: Retrieve all permissions (shared users) for a specific file

**URL Parameters**:
- `id` - File ID

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | Array of permission objects | Permissions retrieved |
| `404 Not Found` | `{"message": "File not found"}` | File doesn't exist |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Server Error"}` | Server error |

**Success Response Body**:
```json
[
  {
    "pid": "65a1b2c3d4e5f6g7h8i9j0k6",
    "fileID": "65a1b2c3d4e5f6g7h8i9j0k1",
    "PuserID": "507f1f77bcf86cd799439012",
    "role": "edit"
  },
  {
    "pid": "65a1b2c3d4e5f6g7h8i9j0k7",
    "fileID": "65a1b2c3d4e5f6g7h8i9j0k1",
    "PuserID": "507f1f77bcf86cd799439013",
    "role": "view"
  }
]
```

**Field Descriptions**:
- `pid`: Permission ID (MongoDB ObjectId)
- `fileID`: Associated file ID
- `PuserID`: User ID who has permission
- `role`: Permission level (`view` or `edit`)

---

### Create Permission (Share File)

**Endpoint**: `POST /api/files/:id/permissions`  
**Authentication**: ✅ Required  
**Description**: Share a file with another user (only owner can share)

**URL Parameters**:
- `id` - File ID

**Request Body** (Option 1 - Using Email):
```json
{
  "email": "jane@example.com",
  "privilege": "edit"
}
```

**Request Body** (Option 2 - Using User ID):
```json
{
  "PuserID": "507f1f77bcf86cd799439012",
  "role": "view"
}
```

**Field Descriptions**:
- `email`: Email of user to share with (will be resolved to user ID)
- `privilege`: Permission level (`view` or `edit`)
- `PuserID`: Direct user ID (alternative to email)
- `role`: Permission level (`view` or `edit`)

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `201 Created` | Permission object | Permission created |
| `200 OK` | Permission object | Permission updated (if already exists) |
| `400 Bad Request` | `{"message": "Bad Request: Missing fields"}` | Missing required fields |
| `400 Bad Request` | `{"message": "Bad Request: Invalid role"}` | Role must be `view` or `edit` |
| `403 Forbidden` | `{"message": "Access Denied: You are not the owner"}` | Only owner can share |
| `404 Not Found` | `{"message": "File Not Found"}` | File doesn't exist |
| `404 Not Found` | `{"message": "User not found"}` | Target user doesn't exist |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Success Response Body**:
```json
{
  "pid": "65a1b2c3d4e5f6g7h8i9j0k8",
  "fileID": "65a1b2c3d4e5f6g7h8i9j0k1",
  "PuserID": "507f1f77bcf86cd799439012",
  "role": "edit"
}
```

---

### Update Permission

**Endpoint**: `PATCH /api/files/:id/permissions/:pid`  
**Authentication**: ✅ Required  
**Description**: Change permission level for a shared user (only owner can update)

**URL Parameters**:
- `id` - File ID
- `pid` - Permission ID

**Request Body**:
```json
{
  "role": "view"
}
```

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | Updated permission object | Permission updated |
| `400 Bad Request` | `{"message": "Bad Request"}` | Invalid role |
| `403 Forbidden` | `{"message": "Access Denied"}` | Only owner can update |
| `404 Not Found` | `{"message": "File not found"}` | File doesn't exist |
| `404 Not Found` | `{"message": "Permission not found"}` | Permission doesn't exist |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Server Error"}` | Server error |

---

### Delete Permission (Revoke Access)

**Endpoint**: `DELETE /api/files/:id/permissions/:pid`  
**Authentication**: ✅ Required  
**Description**: Revoke a user's access to a file (only owner can delete)

**URL Parameters**:
- `id` - File ID
- `pid` - Permission ID

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | `{"message": "Permission deleted"}` | Permission removed |
| `403 Forbidden` | `{"message": "Access Denied"}` | Only owner can delete |
| `404 Not Found` | `{"message": "File Not Found"}` | File doesn't exist |
| `404 Not Found` | `{"message": "Permission Not Found"}` | Permission doesn't exist |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Server Error"}` | Server error |

---

## Search API

### Search Files

**Endpoint**: `GET /api/search/:query`  
**Authentication**: ✅ Required  
**Description**: Search for files by name and content (only searches files user has access to)

**URL Parameters**:
- `query` - Search query string (case-insensitive)

**Search Scope**:
- ✅ File names (exact and partial matches)
- ✅ File content (text files only, decoded from base64)
- ❌ Folder content not searched
- ❌ Binary files (images, PDFs) not searched
- ❌ Trashed files excluded from results

**Response**:

| Status Code | Body | Description |
|-------------|------|-------------|
| `200 OK` | Array of file objects | Search results |
| `400 Bad Request` | `{"message": "Missing search query"}` | Query parameter missing |
| `401 Unauthorized` | `{"message": "Unauthorized"}` | Missing/invalid auth token |
| `500 Internal Server Error` | `{"message": "Internal Server Error"}` | Server error |

**Success Response Body**:
```json
[
  {
    "FID": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "Project Report.txt",
    "isDir": false,
    "ownerID": "507f1f77bcf86cd799439011",
    "ownerName": "John Doe",
    "parentID": "/",
    "starred": false,
    "mimeType": "text/plain",
    "size": 2048,
    "createdAt": "2026-01-28T10:00:00.000Z",
    "modifiedAt": "2026-01-28T10:30:00.000Z",
    "lastAccessed": "2026-01-28T11:00:00.000Z"
  }
]
```

**Example Requests**:
```bash
# Search by filename
curl -X GET http://localhost:3000/api/search/report \
  -H "Authorization: 507f1f77bcf86cd799439011"

# Search by content (searches inside text files)
curl -X GET http://localhost:3000/api/search/hello \
  -H "Authorization: 507f1f77bcf86cd799439011"
```

---

## Error Response Format

All error responses follow a consistent format:

```json
{
  "message": "Error description",
  "error": "Error code or detailed message"
}
```

### Common Error Codes

| Status Code | Meaning |
|-------------|---------|
| `400 Bad Request` | Invalid request parameters or missing required fields |
| `401 Unauthorized` | Missing or invalid authentication token |
| `403 Forbidden` | User lacks permission to perform action |
| `404 Not Found` | Requested resource doesn't exist |
| `409 Conflict` | Resource already exists (e.g., duplicate email) |
| `500 Internal Server Error` | Server-side error (check logs) |

---

## Rate Limiting

**Status**: Not implemented

The API currently does not enforce rate limiting. In production, consider implementing rate limiting to prevent abuse.

---

## CORS Configuration

**Status**: Configured for development

The server allows CORS requests from:
- `http://localhost:3001` (React web app)
- Any origin with valid authentication token

**Headers**:
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PATCH, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
```

---

## Testing the API

### Using cURL

```bash
# Register
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","gmail":"test@test.com","password":"test1234","image":"data:image/png;base64,abc"}'

# Login
TOKEN=$(curl -X POST http://localhost:3000/api/tokens \
  -H "Content-Type: application/json" \
  -d '{"gmail":"test@test.com","password":"test1234"}')

# Get Files
curl -X GET http://localhost:3000/api/files \
  -H "Authorization: $TOKEN"
```

### Using Postman

1. Import collection with base URL: `http://localhost:3000/api`
2. Set environment variable `token` after login
3. Add `Authorization: {{token}}` to headers for protected routes

---

## Versioning

**Current Version**: 5.0 (Exercise 5)

**API Versioning**: Not implemented (single version)

Future versions may use URL prefix versioning: `/api/v2/`

---

**Last Updated**: January 2026  
**Total Endpoints**: 23  
**Base Path**: `/api/`
