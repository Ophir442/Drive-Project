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

![Web Registration](web_Images/registration_with_profile_picture.png)
*Create account form with email, name, password fields and profile picture upload*

1. Click "Create account" link on login page
2. Fill in email, name, and password (confirm password)
3. Optionally upload a profile picture
4. Click "Create" button
5. Redirected to login on success

### Mobile Registration

![Mobile Registration](react_Native_Images/mobile_registration.png)
*Mobile registration screen*

1. Tap "Register" on login screen
2. Fill in form (email keyboard auto-enabled)
3. Tap profile area to select image (gallery/camera)
4. Tap "Register"

---

## Login

### Web Login

![Web Login](web_Images/login_page_empty.png)
*Sign in page with Google-style layout*

![Web Login Filled](web_Images/login_page_filled.png)
*Login form with credentials entered*

1. Enter email and password
2. Optionally check "Show password" to verify input
3. Click "Sign in"
4. Dashboard appears on success

**Returning User**: If you've logged in before, the system remembers your profile picture.

![Returning User Login](web_Images/login_returning_user.png)
*Welcome back screen for returning users*

### Mobile Login

![Mobile Login](react_Native_Images/mobile_login.png)
*Mobile login screen*

1. Enter credentials
2. Tap "Login"
3. Home tab appears

**Note**: Mobile app stays logged in after restart.

---

## Interface Overview

### Web Layout

![Web Dashboard](web_Images/home_with_files.png)
*Home dashboard showing files with sidebar navigation*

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
- **Sidebar**: "+ New" button, navigation links (Home, My Drive, Shared, Starred, Recent, Trash)
- **Main Content**: Breadcrumb, view toggle (list/grid), file list
- **Details Panel**: Selected file info (click "Details" in context menu)

### View Modes

**List View** (default):
![List View](web_Images/dark_mode_list_view.png)
*Files displayed in list format with columns*

**Grid View**:
![Grid View](web_Images/dark_mode_grid_view.png)
*Files displayed as thumbnail cards*

Toggle between views using the icons in the top-right corner.

### Mobile Layout

![Mobile Layout](react_Native_Images/mobile_layout.png)
*Mobile home screen with drawer*

**Components**:
- **Header**: Hamburger menu (☰), search icon (🔍), options (⋮)
- **Drawer** (swipe from left): User profile, navigation, theme toggle, logout
- **Bottom Tabs**: Home, My Drive, Shared, Starred
- **Action Sheet**: Long-press file for actions

---

## File Operations

### Creating Files and Folders

**New Menu**:
![New Menu](web_Images/new_menu_dropdown.png)
*Click "+ New" to see options*

| Action | Web | Mobile |
|--------|-----|--------|
| New Folder | "+ New" → "New folder" | FAB (+) → "New Folder" |
| New File | "+ New" → "New file" | FAB (+) → "New File" |
| Upload | "+ New" → "New file" → "Upload file" | FAB (+) → "Upload" |

**Create Folder**:
![Create Folder](web_Images/new_folder_modal.png)
*Enter folder name and click Create*

**Create/Upload File**:
![New File Modal](web_Images/new_file_modal.png)
*Choose to create empty file or upload*

![Upload File](web_Images/upload_file_modal.png)
*Drag and drop or click to select file*

![File Selected](web_Images/upload_file_selected.png)
*Selected file ready to upload*

### Viewing Files

| Web | Mobile |
|-----|--------|
| Double-click file | Tap file |

**Text files**: Opens in editor (editable on web)

![Text Editor](web_Images/text_editor.png)
*Built-in text editor with Save/Cancel buttons*

![File Saved](web_Images/file_saved_alert.png)
*Confirmation after saving changes*

**Images**: Full display with download option

![Image Viewer](web_Images/view_image_file.png)
*Image preview with download button*

**PDFs**: Built-in PDF viewer with navigation

![PDF Viewer](web_Images/view_pdf_file.png)
*PDF viewer with page controls*

**Folders**: Navigate inside (breadcrumb shows path)

![Folder Contents](web_Images/folder_contents.png)
*Inside a folder showing breadcrumb navigation*

### Context Menu Actions

Right-click any file to see available actions:

![Context Menu](web_Images/context_menu.png)
*Right-click context menu with all file actions*

| Action | Description |
|--------|-------------|
| Open | View/edit the file |
| Star/Unstar | Add to or remove from Starred |
| Details | Show file information panel |
| Make a copy | Duplicate the file |
| Share | Share with other users |
| Rename | Change file name |
| Move | Move to different folder |
| Trash | Move to trash |

### Details Panel

![Details Panel](web_Images/details_panel.png)
*File details showing type, size, owner, location, dates*

Shows: Type, Size, Owner, Location, Starred status, Created date, Modified date

### Copy File

![File Copied](web_Images/file_copied_alert.png)
*Confirmation when file is copied*

![After Copy](web_Images/file_after_copy.png)
*"Copy of" prefix added to duplicated file*

### Rename File

![Renamed File](web_Images/file_renamed.png)
*File renamed successfully*

### Move File

![Move Modal](web_Images/move_file_modal.png)
*Select destination folder*

### Delete File

![Delete Confirmation](web_Images/delete_confirmation.png)
*Confirm before moving to trash*

**Note**: Delete moves to trash (soft delete). Restore from Trash section.

---

## Sharing and Permissions

### Permission Types

| Permission | View | Edit | Delete | Share |
|------------|------|------|--------|-------|
| **View** | Yes | No | No | No |
| **Edit** | Yes | Yes | Yes | Yes |

### Sharing a File

**Web**: Right-click → "Share"
**Mobile**: Long-press → "Share"

![Share Modal](web_Images/share_modal_empty.png)
*Share dialog showing owner and "Add people" section*

**Steps to share:**
1. Enter recipient's email address
2. Select permission level from dropdown (Viewer or Editor)
3. Click "Add" button

![Share with Viewer](web_Images/share_modal_with_viewer.png)
*File shared with another user as Viewer - can view but not edit*

![Share with Editor](web_Images/share_modal_with_editor.png)
*File shared with Editor permission - can view and edit*

### Managing Shared Users

- **Change permission**: Use the dropdown next to the user's name
- **Remove access**: Click the X button next to the user
- **View all users**: All users with access are listed in "People with access"

### Accessing Shared Files

Files shared with you appear in **"Shared with me"** section (sidebar on web, tab on mobile).

![Shared With Me](web_Images/shared_with_me_view.png)
*Files shared by others appear in "Shared with me"*

### Viewing Shared Files

**As Viewer (read-only)**:

![View as Viewer](web_Images/view_shared_file_readonly.png)
*Viewers can only read file content - no edit option*

**As Editor**:

![View as Editor](web_Images/view_shared_file_edit_button.png)
*Editors see an "Edit" button to modify the file*

![Editing Shared File](web_Images/text_editor_shared_editing.png)
*Editors can modify and save changes to shared files*

---

## Special Views

### Starred Files

![Starred View](web_Images/starred_view.png)
*Files you've starred for quick access*

Click the star icon on any file to add/remove from starred.

![Files with Stars](web_Images/files_starred.png)
*Yellow star indicates starred files*

### Recent Files

![Recent View](web_Images/recent_view.png)
*Recently accessed files sorted by "Opened" date*

### Folders with Files

![Home with Folders](web_Images/home_with_folder.png)
*Dashboard showing folders and files separately*

---

## Search

### Web
1. Type in search bar (header)
2. Press Enter
3. Results appear in main area

![Search by Name](web_Images/search_results.png)
*Search results matching file name*

![Search by Content](web_Images/search_content_results.png)
*Search also finds content within text files*

### Mobile
1. Tap search icon (🔍)
2. Type query (real-time results)
3. Tap result to view

---

## Trash Management

### View Trash

![Trash View](web_Images/trash_view.png)
*Trash showing deleted files with "Empty trash" button*

**Web**: Click "Trash" in sidebar
**Mobile**: Drawer → "Trash"

Items in trash will be deleted after 30 days.

### Restore File
Right-click/Long-press → "Restore"

### Empty Trash

![Empty Trash Confirmation](web_Images/empty_trash_confirmation.png)
*Confirm before permanently deleting all items*

![Empty Trash](web_Images/trash_empty.png)
*Trash after emptying*

**Warning**: Permanent deletion cannot be undone!

---

## Theme Settings

Toggle dark/light mode:
- **Web**: Click sun/moon icon in header
- **Mobile**: Drawer → "Dark Mode" switch

![Dark Mode List](web_Images/dark_mode_list_view.png)
*Application in dark mode (list view)*

![Dark Mode Grid](web_Images/dark_mode_grid_view.png)
*Application in dark mode (grid view)*

---

## Profile and Logout

Click your profile picture in the header to see options:

![Profile Dropdown](web_Images/profile_dropdown.png)
*Profile menu showing user info and Sign out option*

- **Web**: Click profile → "Sign out"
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
