# API Routes Reference

Complete REST API documentation for the Google Drive Clone backend.

**Base URL**: `http://localhost:3000/api/`

---

## Authentication

Most routes require authentication via the `Authorization` header containing the user ID obtained from login.

**Public Routes** (No auth required):
- `POST /api/users` - Register
- `POST /api/tokens` - Login

**Protected Routes**: All other endpoints require the `Authorization` header with a valid user ID.

---

## Endpoints Overview

| Category | Count | Description |
|----------|-------|-------------|
| **Users** | 3 | Registration, login, profile retrieval |
| **Files** | 15 | File/folder CRUD, retrieval, special views |
| **Permissions** | 4 | Share management and access control |
| **Search** | 1 | File and content search |

**Total Endpoints**: 23

---

## Users API

### Register User
`POST /api/users` - No auth required

**Request Body**:
| Field | Type | Requirements |
|-------|------|-------------|
| name | string | Required |
| gmail | string | Required, unique, valid email |
| password | string | Required, min 8 characters |
| image | string | Required, base64 encoded |

**Responses**: `201 Created` | `400 Bad Request` | `409 Conflict`

---

### Login (Create Token)
`POST /api/tokens` - No auth required

**Request Body**:
| Field | Type | Description |
|-------|------|-------------|
| gmail | string | Registered email |
| password | string | Account password |

**Success Response**: Returns user ID as plain text (use as auth token)

**Responses**: `200 OK` | `400 Bad Request` | `404 Not Found`

---

### Get User Info
`GET /api/users/:id` - Auth required

Returns user profile information: name, ID, gmail, image (base64).

**Responses**: `200 OK` | `401 Unauthorized` | `404 Not Found`

---

## Files API

### Get All Files
`GET /api/files` - Auth required

Returns all files and folders accessible to the user (owned or shared), excluding trashed items.

**Response Fields**:
| Field | Description |
|-------|-------------|
| FID | File unique identifier |
| name | File or folder name |
| isDir | Boolean - true for folders |
| ownerID / ownerName | Owner information |
| parentID | Parent folder ID (`/` for root) |
| starred | Boolean - user's star status |
| trashed | Boolean - soft delete status |
| mimeType | MIME type (text/plain, image/png, etc.) |
| size | File size in bytes |
| createdAt / modifiedAt / lastAccessed | Timestamps |
| permission | User's permission level (view/edit) |

---

### Create File or Folder
`POST /api/files` - Auth required

**Request Body**:
| Field | Required | Default | Description |
|-------|----------|---------|-------------|
| nameOfFile | Yes | - | Name of file/folder |
| isDir | No | false | Set true for folders |
| content | No | - | File content (for text files) |
| parentID | No | `/` | Parent folder ID |
| mimeType | No | - | MIME type |

**Responses**: `201 Created` | `400 Bad Request` | `500 Server Error`

---

### Get File Content
`GET /api/files/:id` - Auth required

Returns file metadata and content (retrieved from C++ storage server).

**Responses**: `200 OK` | `403 Forbidden` | `404 Not Found`

---

### Update File
`PATCH /api/files/:id` - Auth required (edit permission)

**Optional Fields**: `newNameOfFile`, `newContent`, `newParentID`

Updates file name, content, or moves to different folder.

**Responses**: `200 OK` | `403 Forbidden` | `404 Not Found`

---

### Delete File (Soft Delete)
`DELETE /api/files/:id` - Auth required (edit permission)

Moves file to trash (soft delete). File can be restored later.

**Responses**: `204 No Content` | `403 Forbidden` | `404 Not Found`

---

### Special View Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/files/shared` | Files shared with user by others |
| `GET /api/files/starred` | Files starred by user |
| `GET /api/files/recent` | Recently accessed files (sorted by lastAccessed) |
| `GET /api/files/trash` | Trashed files (soft deleted) |

All require authentication and return arrays of file objects.

---

### File Operation Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/files/:id/star` | POST | Toggle star/unstar |
| `/api/files/:id/restore` | POST | Restore from trash |
| `/api/files/:id/copy` | POST | Create duplicate (" - Copy" suffix) |
| `/api/files/:id/permanent` | DELETE | Permanently delete (irreversible) |
| `/api/files/:id/access` | DELETE | Remove own access to shared file |
| `/api/files/trash` | DELETE | Empty all trash (irreversible) |

---

## Permissions API

### Get Permissions
`GET /api/files/:id/permissions` - Auth required

Returns list of users with access to the file and their roles.

**Response Fields**: `pid`, `fileID`, `PuserID`, `role` (view/edit)

---

### Create Permission (Share File)
`POST /api/files/:id/permissions` - Auth required (owner only)

**Request Body**:
| Field | Description |
|-------|-------------|
| email | Recipient's email address |
| privilege | Permission level: `view` or `edit` |

**Responses**: `201 Created` | `200 OK` (if updating existing) | `403 Forbidden` | `404 Not Found`

---

### Update Permission
`PATCH /api/files/:id/permissions/:pid` - Auth required (owner only)

**Request Body**: `{ "role": "view" }` or `{ "role": "edit" }`

---

### Delete Permission (Revoke Access)
`DELETE /api/files/:id/permissions/:pid` - Auth required (owner only)

Removes user's access to the file.

---

## Search API

### Search Files
`GET /api/search/:query` - Auth required

Searches for files by name and content (text files only).

**Search Scope**:
- File names (exact and partial matches)
- File content (text files, decoded from base64)
- Excludes: trashed files, folder contents, binary files

**Response**: Array of matching file objects

---

## Error Response Format

All errors return JSON with `message` and optional `error` fields.

| Status Code | Meaning |
|-------------|---------|
| 400 | Invalid request or missing required fields |
| 401 | Missing or invalid authentication token |
| 403 | User lacks permission for this action |
| 404 | Requested resource doesn't exist |
| 409 | Resource already exists (duplicate) |
| 500 | Server-side error |

---

## CORS Configuration

The server allows CORS requests from:
- `http://localhost:3001` (React web app)
- All origins with valid authentication

---

**Last Updated**: January 2026
**Total Endpoints**: 23
