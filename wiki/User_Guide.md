# User Guide - Google Drive Clone

Complete guide for using the Google Drive Clone application on both **Web** and **Mobile** platforms.

---

## Getting Started

| Platform | Access |
|----------|--------|
| **Web Application** | http://localhost:3001 |
| **Mobile Application** | iOS/Android via Expo Go |

**Supported Browsers**: Chrome, Firefox, Safari, Edge (latest versions)
**Mobile Requirements**: iOS 12+ / Android 8.0+

---

## User Registration

### Requirements

| Field | Rules |
|-------|-------|
| Name | Full name (any characters) |
| Email | Valid email format, must be unique |
| Password | Minimum 8 characters, letters and numbers only |
| Profile Image | Optional |

**Valid passwords**: `password123`, `MyPass2024`
**Invalid**: `pass12` (too short), `pass@123` (special char)

### Web Registration

![Web Registration](screenshots/web-registration.png)
*Screenshot: Web registration form*

1. Click "Don't have an account? Register"
2. Fill in all fields
3. Click "Register"
4. Redirected to login on success

### Mobile Registration

![Mobile Registration](screenshots/mobile-registration.png)
*Screenshot: Mobile registration screen*

1. Tap "Register" on login screen
2. Fill in form (email keyboard auto-enabled)
3. Tap profile area to select image (gallery/camera)
4. Tap "Register"

---

## Login

### Web Login

![Web Login](screenshots/web-login-page.png)
*Screenshot: Web login page*

1. Enter email and password
2. Click "Login"
3. Dashboard appears on success

### Mobile Login

![Mobile Login](screenshots/mobile-login-page.png)
*Screenshot: Mobile login page*

1. Enter credentials
2. Tap "Login"
3. Home tab appears

**Note**: Mobile app stays logged in after restart.

---

## Interface Overview

### Web Layout

![Web Dashboard](screenshots/web-dashboard-overview.png)
*Screenshot: Web dashboard with components labeled*

```
┌─────────────────────────────────────────────────────────────────┐
│  [Logo]  [Search Bar]                    [Theme] [Profile] [⋮]  │
├─────────────────────────────────────────────────────────────────┤
│  ┌────────────┐   ┌──────────────────────────────────────────┐  │
│  │ + New      │   │  My Drive > Folder1                      │  │
│  │            │   ├──────────────────────────────────────────┤  │
│  │ Home       │   │  Name         Owner      Size   Modified │  │
│  │ My Drive   │   │  📁 Project   You        -      Jan 28   │  │
│  │ Shared     │   │  📄 Doc.txt   You        2 KB   Jan 27   │  │
│  │ Recent     │   │  🖼️ Image.png  You       500 KB  Jan 26   │  │
│  │ Starred    │   │                                          │  │
│  │ Trash      │   │                                          │  │
│  └────────────┘   └──────────────────────────────────────────┘  │
│     Sidebar                   Main Content                      │
└─────────────────────────────────────────────────────────────────┘
```

**Components**:
- **Header**: Search, theme toggle, profile menu
- **Sidebar**: "+ New" button, navigation links
- **Main Content**: Breadcrumb, view toggle, file list
- **Details Panel**: Selected file info (Ctrl+I to toggle)

### Mobile Layout

![Mobile Layout](screenshots/mobile-layout-overview.png)
*Screenshot: Mobile home screen with drawer open*

**Components**:
- **Header**: Hamburger menu (☰), search icon (🔍), options (⋮)
- **Drawer** (swipe from left): User profile, navigation, theme toggle, logout
- **Bottom Tabs**: Home, My Drive, Shared, Starred
- **Action Sheet**: Long-press file for actions

---

## File Operations

### Creating Files and Folders

| Action | Web | Mobile |
|--------|-----|--------|
| New Folder | "+ New" → "Folder" | FAB (+) → "New Folder" |
| New File | "+ New" → "New File" | FAB (+) → "New File" |
| Upload | "+ New" → "Upload" or drag & drop | FAB (+) → "Upload" |

![Create Folder](screenshots/create-folder.png)
*Screenshot: Create folder modal*

### Viewing Files

| Web | Mobile |
|-----|--------|
| Double-click file | Tap file |

- **Text files**: Opens in editor (editable on web)
- **Images**: Full display with zoom
- **Folders**: Navigate inside

![File Viewer](screenshots/file-viewer.png)
*Screenshot: File viewer showing text file*

### Rename, Move, Delete, Copy

| Action | Web | Mobile |
|--------|-----|--------|
| Rename | Right-click → "Rename" or F2 | Long-press → "Rename" |
| Move | Right-click → "Move" or drag & drop | Long-press → "Move" |
| Delete | Right-click → "Delete" or Del key | Long-press → "Delete" |
| Copy | Right-click → "Copy" | Long-press → "Copy" |

![Context Menu](screenshots/context-menu.png)
*Screenshot: Right-click context menu (web)*

![Action Sheet](screenshots/action-sheet.png)
*Screenshot: Long-press action sheet (mobile)*

**Note**: Delete moves to trash (soft delete). Restore from Trash section.

---

## Sharing and Permissions

### Permission Types

| Permission | View | Edit | Delete | Share |
|------------|------|------|--------|-------|
| **View** | ✅ | ❌ | ❌ | ❌ |
| **Edit** | ✅ | ✅ | ✅ | ✅ |

### Sharing a File

![Share Modal](screenshots/share-modal.png)
*Screenshot: Share modal with permission selector*

**Web**: Right-click → "Share"
**Mobile**: Long-press → "Share"

1. Enter recipient's email
2. Select permission (View/Edit)
3. Click/Tap "Add"

### Managing Permissions

- Change permission level via dropdown
- Remove access with "Remove" button
- View all shared users in the modal

### Accessing Shared Files

Files shared with you appear in **"Shared with me"** section (sidebar on web, tab on mobile).

---

## Search

### Web
1. Type in search bar (header)
2. Press Enter
3. Results appear in main area

### Mobile
1. Tap search icon (🔍)
2. Type query (real-time results)
3. Tap result to view

![Search Results](screenshots/search-results.png)
*Screenshot: Search results*

---

## Trash Management

### View Trash
**Web**: Click "Trash" in sidebar
**Mobile**: Drawer → "Trash"

### Restore File
Right-click/Long-press → "Restore"

### Permanent Delete
Right-click/Long-press → "Delete Forever"
**Warning**: Cannot be undone!

### Empty Trash
**Web**: "Empty Trash" button
**Mobile**: Options (⋮) → "Empty Trash"

---

## Theme Settings

Toggle dark/light mode:
- **Web**: Click sun/moon icon in header
- **Mobile**: Drawer → "Dark Mode" switch

![Dark Theme](screenshots/dark-theme.png)
*Screenshot: Application in dark mode*

---

## Logout

- **Web**: Click profile → "Logout"
- **Mobile**: Drawer → "Logout"

---

## Keyboard Shortcuts (Web Only)

| Shortcut | Action |
|----------|--------|
| ↑↓ | Navigate file list |
| Enter | Open selected file/folder |
| Delete | Move to trash |
| F2 | Rename selected |
| Ctrl+I | Toggle details panel |
| Escape | Close modal / Deselect |
| Ctrl+F | Focus search bar |

---

## Tips

**Organization**:
- Use folders to organize by project
- Star frequently accessed files
- Regularly empty trash

**Collaboration**:
- Grant "View" for read-only access
- Grant "Edit" for full collaboration
- Remove access when no longer needed

**Mobile**:
- Pull-to-refresh to sync
- Long-press (not just tap) for actions
- Enable dark mode for battery saving

---

**Last Updated**: January 2026
**Covers**: Web v5.0, Mobile v5.0
