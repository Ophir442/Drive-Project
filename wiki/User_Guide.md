# User Guide - Google Drive Clone

This comprehensive guide explains how to use all features of the Google Drive Clone application, covering both the **Web Interface** and **Mobile Application**. Each section provides step-by-step instructions with side-by-side comparisons where the interfaces differ.

---

## Table of Contents

1. [Getting Started](#getting-started)
2. [User Registration](#user-registration)
3. [Login and Authentication](#login-and-authentication)
4. [Interface Overview](#interface-overview)
5. [File and Folder Operations](#file-and-folder-operations)
6. [Sharing and Permissions](#sharing-and-permissions)
7. [Search Functionality](#search-functionality)
8. [Trash Management](#trash-management)
9. [Theme and Settings](#theme-and-settings)
10. [Keyboard Shortcuts (Web Only)](#keyboard-shortcuts-web-only)

---

## Getting Started

### Access Points

**Web Application**:
- URL: `http://localhost:3001`
- Supported Browsers: Chrome, Firefox, Safari, Edge (latest versions)
- Minimum Resolution: 1024x768

**Mobile Application**:
- Platform: iOS and Android via Expo
- Requires: Internet connection to API server
- Minimum OS: iOS 12+ / Android 8.0+

---

## User Registration

### Registration Requirements

All users must register before accessing the system. The registration form requires:

| Field | Requirements | Example |
|-------|-------------|---------|
| **Name** | Full name (any characters) | John Doe |
| **Email** | Valid email format | john@example.com |
| **Password** | ≥ 8 characters, only letters and numbers | password123 |
| **Profile Image** | Optional, Base64 encoded | Upload JPG/PNG |

**Password Validation Rules**:
- ✅ Minimum 8 characters
- ✅ Only letters (a-z, A-Z) and numbers (0-9)
- ❌ No special characters (!@#$%^&*)
- ❌ No spaces

**Examples**:
- ✅ Valid: `password123`, `MyPass2024`, `SecureLogin99`
- ❌ Invalid: `pass12` (too short), `pass@123` (special char), `pass 123` (space)

### Web UI Registration

**[SCREENSHOT REQUIRED: Web registration form with all fields]**

**Steps**:
1. Navigate to `http://localhost:3001`
2. Click **"Don't have an account? Register"** link at bottom of login page
3. Fill in the registration form:
   - **Name**: Enter your full name
   - **Email**: Enter valid email address
   - **Password**: Enter password (validated on blur)
   - **Confirm Password**: Re-enter password (must match)
   - **Profile Image**: Click "Choose File" and select image (optional)
4. Click **"Register"** button
5. On success: Redirected to login page with success message
6. On error: Red error message appears above form

**Error Messages**:
- `"Password must be at least 8 characters long"` - Password too short
- `"Email already registered"` - User already exists (409 Conflict)
- `"Passwords do not match"` - Confirm password mismatch

### Mobile UI Registration

**[SCREENSHOT REQUIRED: Mobile registration screen on smartphone]**

**Steps**:
1. Launch mobile app
2. Tap **"Register"** link on login screen
3. Fill in form using native keyboard:
   - **Name**: Text input
   - **Email**: Email keyboard layout auto-enabled
   - **Password**: Secure text entry (dots)
   - **Profile Image**: Tap to open image picker
4. Tap **"Register"** button
5. On success: Navigate back to login screen
6. On error: Alert dialog shows error message

**Mobile-Specific Features**:
- Auto-capitalization for Name field
- Email keyboard with @ and . shortcuts
- Secure password entry (hidden text)
- Native image picker (Gallery/Camera)

**Comparison: Web vs Mobile Registration**

| Feature | Web UI | Mobile UI |
|---------|--------|-----------|
| Form Layout | Vertical centered card | Full-screen form |
| Image Upload | File browser | Native picker (Gallery/Camera) |
| Password Confirmation | Inline validation | Real-time matching |
| Error Display | Inline text below field | Alert dialog popup |
| Keyboard | Standard desktop | Context-aware (email, secure) |

---

## Login and Authentication

### Login Process

**Credentials**: Use email and password created during registration

**Authentication Flow**:
1. User enters email and password
2. Frontend sends credentials to `/api/tokens` endpoint
3. Backend validates credentials against MongoDB
4. On success: Returns user ID (used as JWT token)
5. Frontend stores token and redirects to dashboard

### Web UI Login

**[SCREENSHOT REQUIRED: Web login page]**

**Steps**:
1. Navigate to `http://localhost:3001`
2. Enter **Email** and **Password**
3. Click **"Login"** button
4. On success: Redirected to Home dashboard
5. On failure: Error message "Invalid email or password" appears

**Remember Me**: Not implemented (session-based only)

### Mobile UI Login

**[SCREENSHOT REQUIRED: Mobile login screen]**

**Steps**:
1. Launch mobile app
2. Enter **Email** (email keyboard)
3. Enter **Password** (secure entry)
4. Tap **"Login"** button
5. On success: Navigate to Home tab
6. On failure: Alert dialog with error

**Auto-Login**: Token persists in AsyncStorage (stays logged in after app restart)

**Comparison: Web vs Mobile Login**

| Feature | Web UI | Mobile UI |
|---------|--------|-----------|
| Persistence | Session storage (clears on close) | AsyncStorage (persistent) |
| Error Display | Inline text | Alert dialog |
| Loading State | Button text changes to "Logging in..." | Loading spinner overlay |
| Keyboard | Standard | Email + Secure keyboard |

---

## Interface Overview

### Web UI Layout

**[SCREENSHOT REQUIRED: Web dashboard with all UI components labeled]**

The web interface follows a classic desktop file manager layout:

```
┌─────────────────────────────────────────────────────────────────┐
│  [Google Drive Logo]  [Search Bar]      [Theme] [Profile] [⋮]  │ ← Header
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────┐   ┌──────────────────────────────────────────┐  │
│  │ + New      │   │  My Drive > Folder1 > Folder2            │  │
│  │            │   ├──────────────────────────────────────────┤  │
│  │ Home       │   │  Name    Owner    Size    Modified       │  │
│  │ My Drive   │   │  ───────────────────────────────────────  │  │
│  │ Shared     │   │  📁 Project      100 KB   Jan 28, 2026   │  │
│  │ Recent     │   │  📄 Document.txt 2 KB     Jan 27, 2026   │  │
│  │ Starred    │   │  🖼️  Image.png   500 KB   Jan 26, 2026   │  │
│  │ Trash      │   │                                          │  │
│  │            │   └──────────────────────────────────────────┘  │
│  └────────────┘                                                 │
│     Sidebar                   Main Content Area                 │
└─────────────────────────────────────────────────────────────────┘
```

**Components**:
1. **Header Bar** (Top):
   - Logo and app name
   - Search input (press Enter to search)
   - Theme toggle (sun/moon icon)
   - User profile photo (click for dropdown)
   - Settings menu (⋮)

2. **Sidebar** (Left):
   - `+ New` button (create file/folder/upload)
   - Navigation links (Home, My Drive, Shared, Recent, Starred, Trash)
   - Storage usage indicator (if implemented)

3. **Main Content Area** (Center):
   - Breadcrumb navigation (shows current folder path)
   - View toggle (List/Grid)
   - File/folder list with sortable columns
   - Right-click context menu on items

4. **Details Panel** (Right, optional):
   - Selected file information
   - Preview thumbnail
   - Owner, size, dates
   - Activity log

### Mobile UI Layout

**[SCREENSHOT REQUIRED: Mobile home screen with drawer open]**

The mobile interface uses platform-native navigation patterns:

```
┌─────────────────────────────┐
│ ☰  Google Drive        🔍 ⋮ │ ← Header (in-app)
├─────────────────────────────┤
│                             │
│   My Drive > Folder1        │ ← Breadcrumb
│                             │
│   📁 Project                │
│   Owner: You | 100 KB       │
│   ─────────────────────────  │
│   📄 Document.txt           │
│   Owner: You | 2 KB         │
│   ─────────────────────────  │
│   🖼️  Image.png             │
│   Owner: You | 500 KB       │
│                             │
└─────────────────────────────┘
│  🏠 Home | 💾 My Drive     │ ← Bottom Tabs
│  👥 Shared | ⭐ Starred   │
└─────────────────────────────┘
```

**Components**:
1. **Header Bar** (Top):
   - Hamburger menu (☰) - opens drawer
   - Screen title
   - Search icon (🔍) - opens search screen
   - More options (⋮) - opens action menu

2. **Drawer Menu** (Swipe from left):
   - User profile info
   - Home, My Drive, Shared, Recent, Starred, Trash
   - Settings
   - Logout

3. **Bottom Tab Navigation**:
   - Home tab (🏠)
   - My Drive tab (💾)
   - Shared tab (👥)
   - Starred tab (⭐)

4. **Action Sheet** (Long press on file):
   - Opens from bottom with available actions
   - Rename, Move, Share, Delete, etc.

**Comparison: Web vs Mobile Layout**

| Element | Web UI | Mobile UI |
|---------|--------|-----------|
| Primary Navigation | Left sidebar (always visible) | Drawer (swipe) + Bottom tabs |
| File Actions | Right-click context menu | Long press → Action sheet |
| Search | Header input (always visible) | Dedicated search screen |
| New File/Folder | Dropdown from "+ New" button | FAB (Floating Action Button) |
| File Details | Right panel (toggle) | Tap file → Detail screen |
| Multi-select | Checkboxes + Ctrl/Shift | Swipe gestures + select mode |

---

## File and Folder Operations

### Creating New Items

#### Web UI: Create Folder

**[SCREENSHOT REQUIRED: "New Folder" modal on web]**

**Steps**:
1. Click **"+ New"** button in sidebar
2. Select **"Folder"** from dropdown
3. Enter folder name in modal
4. Click **"Create"**
5. Folder appears in current directory

#### Mobile UI: Create Folder

**[SCREENSHOT REQUIRED: "New Folder" modal on mobile]**

**Steps**:
1. Tap **"+"** FAB (Floating Action Button) at bottom-right
2. Select **"New Folder"** from action sheet
3. Enter folder name in modal dialog
4. Tap **"Create"**
5. Folder appears in list

#### Web UI: Create New File

**Steps**:
1. Click **"+ New"** → **"New File"**
2. Enter file name with extension (e.g., `notes.txt`)
3. Select file type (Text, Empty)
4. Click **"Create"**
5. File opens in editor (for text files)

#### Mobile UI: Create New File

**Steps**:
1. Tap **"+"** FAB
2. Select **"New File"**
3. Enter file name and content
4. Tap **"Save"**
5. File appears in list

### Uploading Files

#### Web UI: Upload

**[SCREENSHOT REQUIRED: File upload modal on web]**

**Steps**:
1. Click **"+ New"** → **"File Upload"**
2. Browser file picker opens
3. Select one or more files
4. Click **"Open"**
5. Files upload with progress indicator
6. Files appear in current folder

**Supported Types**: Text (.txt), Images (.jpg, .png), PDFs (.pdf)

#### Mobile UI: Upload

**[SCREENSHOT REQUIRED: Image picker on mobile]**

**Steps**:
1. Tap **"+"** FAB
2. Select **"Upload File"**
3. Choose source:
   - **Camera**: Take new photo
   - **Gallery**: Select existing image/document
4. Tap **"Confirm"**
5. File uploads to current folder

**Mobile-Specific**: Direct camera access for instant photo uploads

**Comparison: Upload Process**

| Feature | Web UI | Mobile UI |
|---------|--------|-----------|
| File Picker | OS file browser | Native picker + Camera |
| Multi-file | Yes (Ctrl+Click) | No (one at a time) |
| Progress | Progress bar | Spinner |
| File Types | All (txt, pdf, images) | Primarily images/photos |
| Drag & Drop | Yes (onto file list) | No (not applicable) |

### Viewing Files

#### Web UI: File Viewer

**[SCREENSHOT REQUIRED: File viewer modal showing text file]**

**Steps to View**:
1. **Double-click** file name, OR
2. **Right-click** → **"Open"**, OR
3. **Select file** → Press **Enter**

**Viewer Features**:
- **Text Files** (.txt): Editable text area with save button
- **Images**: Full-size image display with zoom
- **PDFs**: Inline PDF viewer (browser-dependent)
- **Folders**: Navigates into folder (changes directory)

**Editing Text Files**:
1. Open text file in viewer
2. Edit content in text area
3. Click **"Save"**
4. Changes persist to storage

#### Mobile UI: File Viewer

**[SCREENSHOT REQUIRED: File viewer on mobile]**

**Steps to View**:
1. **Tap** file name
2. File opens in modal or native viewer

**Viewer Features**:
- **Text Files**: Read-only view (edit via "Edit" action in action sheet)
- **Images**: Pinch-to-zoom, swipe gestures
- **PDFs**: Native PDF viewer

### Renaming Files

#### Web UI: Rename

**[SCREENSHOT REQUIRED: Rename modal on web]**

**Steps**:
1. **Right-click** file → **"Rename"**, OR
2. **Select file** → Press **F2**
3. Enter new name in modal
4. Click **"Rename"**
5. File name updates immediately

#### Mobile UI: Rename

**[SCREENSHOT REQUIRED: Rename modal on mobile]**

**Steps**:
1. **Long press** file → **"Rename"**
2. Enter new name in modal
3. Tap **"Rename"**
4. File name updates

**Comparison: Rename**

| Feature | Web UI | Mobile UI |
|---------|--------|-----------|
| Trigger | Right-click or F2 | Long press |
| Input | Text input in modal | Native text input |
| Validation | Inline error messages | Alert on invalid name |

### Moving Files

#### Web UI: Move

**[SCREENSHOT REQUIRED: Move modal showing folder tree]**

**Steps**:
1. **Right-click** file → **"Move"**
2. Modal shows folder tree
3. Select destination folder
4. Click **"Move"**
5. File disappears from current folder, appears in destination

**Drag & Drop Alternative**:
1. Click and hold file
2. Drag to target folder in sidebar or file list
3. Release to drop
4. File moves automatically

#### Mobile UI: Move

**[SCREENSHOT REQUIRED: Move modal on mobile]**

**Steps**:
1. **Long press** file → **"Move"**
2. Modal shows flat list of folders
3. Tap destination folder
4. Tap **"Move"**
5. File moves to new location

**No Drag & Drop**: Mobile doesn't support drag-and-drop (uses modal instead)

### Deleting Files (Move to Trash)

#### Web UI: Delete

**Steps**:
1. **Right-click** file → **"Delete"**, OR
2. **Select file** → Press **Delete** key
3. Confirmation dialog appears: "Move to trash?"
4. Click **"Delete"**
5. File moves to Trash (soft delete)

#### Mobile UI: Delete

**Steps**:
1. **Long press** file → **"Delete"**
2. Alert dialog: "Move to trash?"
3. Tap **"Delete"**
4. File moves to Trash

**Soft Delete**: Files in Trash can be restored (not permanently deleted)

### Copying Files

#### Web UI: Copy

**Steps**:
1. **Right-click** file → **"Copy"**
2. Duplicate created with " - Copy" suffix
3. Copy appears in same folder

Example: `Document.txt` → `Document - Copy.txt`

#### Mobile UI: Copy

**Steps**:
1. **Long press** file → **"Copy"**
2. Duplicate created
3. Copy appears in same folder

**Comparison: File Operations**

| Operation | Web UI | Mobile UI |
|-----------|--------|-----------|
| Create Folder | + New → Folder | FAB → New Folder |
| Create File | + New → New File | FAB → New File |
| Upload | + New → Upload (drag & drop) | FAB → Upload (camera/gallery) |
| View | Double-click | Tap |
| Edit | In viewer modal | Separate edit screen |
| Rename | Right-click → Rename (F2) | Long press → Rename |
| Move | Right-click → Move (drag & drop) | Long press → Move |
| Delete | Right-click → Delete (Del key) | Long press → Delete |
| Copy | Right-click → Copy | Long press → Copy |

---

## Sharing and Permissions

### Sharing Files

The system supports granular permission management for collaborative workflows.

#### Permission Types

| Permission | Can View | Can Edit | Can Delete | Can Share |
|------------|----------|----------|------------|-----------|
| **View** | ✅ | ❌ | ❌ | ❌ |
| **Edit** | ✅ | ✅ | ✅ | ✅ |

**Owner**: User who created the file (has full control, cannot be removed)

#### Web UI: Share File

**[SCREENSHOT REQUIRED: Share modal showing user search and permission dropdown]**

**Steps**:
1. **Right-click** file → **"Share"**
2. Share modal opens
3. Enter recipient's **email address**
4. Select permission level (**View** or **Edit**)
5. Click **"Add"**
6. Recipient appears in list with assigned permission
7. Click **"Done"** to close modal

**Managing Existing Permissions**:
1. Open share modal
2. See list of users with access
3. Change permission level using dropdown
4. Click **"Remove"** to revoke access
5. Click **"Update"** to save changes

#### Mobile UI: Share File

**[SCREENSHOT REQUIRED: Share modal on mobile]**

**Steps**:
1. **Long press** file → **"Share"**
2. Share modal opens
3. Enter recipient's **email** in text input
4. Tap permission dropdown (**View**/**Edit**)
5. Tap **"Share"**
6. User added to access list

**Managing Permissions**:
1. Open share modal
2. Swipe left on user → **"Remove"** button
3. Tap user → Change permission dropdown

**Shared With Me**:
- Files shared by others appear in **"Shared with me"** section
- Badge shows permission level (View/Edit)

**Comparison: Sharing**

| Feature | Web UI | Mobile UI |
|---------|--------|-----------|
| Share Button | Right-click menu | Long press action sheet |
| User Search | Inline search field | Native text input |
| Permission List | Table with columns | List with icons |
| Remove Access | "Remove" button | Swipe left to delete |
| Batch Sharing | Share with multiple users at once | One user at a time |

---

## Search Functionality

### Web UI: Search

**[SCREENSHOT REQUIRED: Search results on web]**

**Steps**:
1. Click search bar in header
2. Type search query (e.g., "project")
3. Press **Enter**
4. Results appear in main content area
5. Click result to open/view file

**Search Scope**: Searches file names and metadata (not content)

**Filters**: None (basic name matching)

### Mobile UI: Search

**[SCREENSHOT REQUIRED: Search screen on mobile]**

**Steps**:
1. Tap **🔍** icon in header
2. Search screen opens
3. Type query in search input
4. Results appear below as you type (real-time)
5. Tap result to view file

**Real-Time Search**: Results update on every keystroke

**Comparison: Search**

| Feature | Web UI | Mobile UI |
|---------|--------|-----------|
| Location | Header bar (persistent) | Dedicated screen |
| Trigger | Type + Enter | Type (real-time) |
| Results Display | Replaces file list | Scrollable list |
| Return to Files | Navigate back | Back button |

---

## Trash Management

### Viewing Trash

#### Web UI

**Steps**:
1. Click **"Trash"** in sidebar
2. Deleted files appear in main area
3. Files show deletion date

#### Mobile UI

**Steps**:
1. Open drawer → Tap **"Trash"**
2. Trash screen shows deleted files
3. Swipe to refresh

### Restoring Files

#### Web UI: Restore

**[SCREENSHOT REQUIRED: Restore option in context menu]**

**Steps**:
1. Navigate to **Trash**
2. **Right-click** file → **"Restore"**
3. Confirmation: "Restore file to original location?"
4. Click **"Restore"**
5. File returns to original folder

#### Mobile UI: Restore

**Steps**:
1. Navigate to **Trash**
2. **Long press** file → **"Restore"**
3. Alert: "Restore file?"
4. Tap **"Restore"**
5. File restored

### Permanent Delete

**Warning**: This action is **irreversible** - file is permanently removed from storage.

#### Web UI: Permanent Delete

**Steps**:
1. Navigate to **Trash**
2. **Right-click** file → **"Delete Forever"**
3. Confirmation: "Permanently delete? This cannot be undone."
4. Click **"Delete Forever"**
5. File removed from system

#### Mobile UI: Permanent Delete

**Steps**:
1. Navigate to **Trash**
2. **Long press** file → **"Delete Forever"**
3. Alert: "Permanently delete?"
4. Tap **"Delete Forever"**
5. File removed

### Empty Trash

**Deletes ALL files in trash permanently**.

#### Web UI

**Steps**:
1. Navigate to **Trash**
2. Click **"Empty Trash"** button (top-right)
3. Confirmation: "Delete all files in trash? This cannot be undone."
4. Click **"Empty Trash"**
5. All trashed files deleted

#### Mobile UI

**Steps**:
1. Navigate to **Trash**
2. Tap **⋮** → **"Empty Trash"**
3. Alert: "Delete all files?"
4. Tap **"Confirm"**
5. All trashed files deleted

---

## Theme and Settings

### Dark/Light Theme

#### Web UI

**Steps**:
1. Click **theme icon** (sun/moon) in header
2. Theme toggles immediately
3. Preference saved in localStorage

**Themes**:
- **Light**: White background, dark text
- **Dark**: Dark grey background, light text

#### Mobile UI

**Steps**:
1. Open drawer
2. Toggle **"Dark Mode"** switch
3. Theme changes immediately
4. Preference saved in AsyncStorage

**[SCREENSHOT REQUIRED: Dark theme on mobile]**

### Logout

#### Web UI

**Steps**:
1. Click **profile photo** in header
2. Click **"Logout"** in dropdown
3. Redirected to login page
4. Session cleared

#### Mobile UI

**Steps**:
1. Open drawer
2. Scroll to bottom
3. Tap **"Logout"** button
4. Alert: "Are you sure?"
5. Tap **"Logout"**
6. Navigate to login screen
7. Token cleared from AsyncStorage

---

## Keyboard Shortcuts (Web Only)

The web interface supports keyboard shortcuts for power users:

| Shortcut | Action |
|----------|--------|
| **Arrow Keys** (↑↓) | Navigate file list |
| **Enter** | Open selected file/folder |
| **Delete** | Move selected file to trash |
| **F2** | Rename selected file |
| **Ctrl + I** | Toggle details panel |
| **Escape** | Close modals/deselect |
| **Ctrl + F** | Focus search bar |

**Note**: Mobile app uses touch gestures instead of keyboard shortcuts.

---

## Tips and Best Practices

### File Organization
✅ Use folders to organize files by project/category  
✅ Use descriptive file names (e.g., `Project_Report_2026.txt`)  
✅ Star frequently accessed files for quick access  
✅ Regularly empty trash to free up storage  

### Collaboration
✅ Grant **View** permission for read-only sharing  
✅ Grant **Edit** permission for collaborators who need to modify  
✅ Check "Shared with me" regularly for new files  
✅ Remove access when collaboration ends  

### Mobile Usage
✅ Use pull-to-refresh to sync latest changes  
✅ Long-press for file actions (don't just tap)  
✅ Upload photos directly from camera for quick capture  
✅ Enable dark mode for battery saving (OLED screens)  

---

**Last Updated**: January 2026  
**Covers**: Web UI v5.0, Mobile v5.0
