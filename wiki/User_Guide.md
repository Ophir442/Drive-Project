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

![Mobile Registration](mobile_images/register_screen.png)
*Mobile registration screen with name, email, password fields and profile picture option*

![Profile Picture Options](mobile_images/register_profile_picture_options.png)
*Select profile picture from camera or photo library*

1. Tap "Sign Up" on login screen
2. Fill in Full Name, Email, Password, and Confirm Password
3. Tap the profile area to select an image (Take Photo or Choose from Library)
4. Tap "Create Account"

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

![Mobile Login](mobile_images/login_screen.png)
*Mobile sign in screen with email and password fields*

1. Enter email and password
2. Tap "Sign In"
3. Home screen appears with recent files

**Note**: Mobile app stays logged in after restart.

### Mobile Sign Out

![Sign Out Confirmation](mobile_images/sign_out_confirmation.png)
*Confirmation dialog before signing out*

1. Open drawer menu (hamburger icon or swipe from left)
2. Tap "Sign Out" at the bottom
3. Confirm in the dialog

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

![Mobile Drawer Light](mobile_images/drawer_menu_light.png)
*Drawer menu in light mode showing navigation options*

![Mobile Drawer Dark](mobile_images/drawer_menu_dark.png)
*Drawer menu in dark mode*

**Components**:
- **Header**: Hamburger menu (☰), search bar, grid/list toggle, profile picture
- **Drawer** (swipe from left): User profile, navigation (Home, Starred, Shared with me, My Drive, Recent, Trash), storage indicator, theme toggle
- **Bottom Tabs**: Home, Starred, Shared, My Drive
- **FAB** (+): Floating action button for creating new files/folders
- **Action Sheet**: Long-press file for actions

### Mobile Views

![My Drive Empty](mobile_images/my_drive_empty.png)
*Empty My Drive view*

![Starred Empty](mobile_images/starred_empty.png)
*Empty Starred view*

![Shared Empty](mobile_images/shared_with_me_empty.png)
*Empty Shared with me view*

![Recent Empty](mobile_images/recent_files_empty.png)
*Empty Recent files view*

---

## File Operations

### Creating Files and Folders

**New Menu**:
![New Menu](web_Images/new_menu_dropdown.png)
*Click "+ New" to see options*

| Action | Web | Mobile |
|--------|-----|--------|
| New Folder | "+ New" → "New folder" | FAB (+) → "Folder" |
| New File | "+ New" → "New file" | FAB (+) → "Text File" |
| Upload | "+ New" → "New file" → "Upload file" | FAB (+) → "Upload" |

**Mobile Create Menu**:
![Create New Menu](mobile_images/create_new_menu.png)
*Tap the (+) FAB button to see create options: Folder, Upload, Text File*

**Mobile Create File with Content**:
![Create File](mobile_images/create_file_with_content.png)
*Creating a new text file with name and content*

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

**Text files**: Opens in editor (editable on web and mobile)

![Text Editor](web_Images/text_editor.png)
*Built-in text editor with Save/Cancel buttons*

![File Saved](web_Images/file_saved_alert.png)
*Confirmation after saving changes*

**Mobile Text Editor**:

![View Text File](mobile_images/view_text_file.png)
*Viewing a text file on mobile - tap pencil icon to edit*

![Edit Text File](mobile_images/edit_text_file.png)
*Editing a text file with undo/redo and save options*

![Text File Saved](mobile_images/view_text_file_saved.png)
*File after saving changes*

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

**Mobile Action Sheet** (long-press a file):

![Owner Action Sheet](mobile_images/file_action_sheet_owner.png)
*Action sheet for your own files with all options including Share and Move to Trash*

![Shared File Action Sheet](mobile_images/file_action_sheet_shared.png)
*Action sheet for shared files (limited options - no Share or Trash)*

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

**Mobile Rename**:

![Mobile File Renamed](mobile_images/file_renamed.png)
*File renamed on mobile - "Hemi renamed!!" shown in file list*

### Move File

![Move Modal](web_Images/move_file_modal.png)
*Select destination folder*

**Mobile Move**:

![Mobile Move Modal](mobile_images/move_file_modal.png)
*Select destination folder on mobile*

![After Move](mobile_images/folder_contents_after_move.png)
*File moved inside folder*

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

**Mobile Sharing**:

![Create File for Sharing](mobile_images/create_file_for_sharing.png)
*Creating a file to share with another user*

![Mobile Share Add Editor](mobile_images/share_modal_add_editor.png)
*Adding a user with Edit permission on mobile*

![Mobile Share User Added](mobile_images/share_modal_user_added.png)
*User added as Editor - can view and modify the file*

### Managing Shared Users

- **Change permission**: Use the dropdown next to the user's name
- **Remove access**: Click the X button next to the user
- **View all users**: All users with access are listed in "People with access"

### Accessing Shared Files

Files shared with you appear in **"Shared with me"** section (sidebar on web, tab on mobile).

![Shared With Me](web_Images/shared_with_me_view.png)
*Files shared by others appear in "Shared with me"*

**Mobile Shared Files**:

![Mobile Shared File](mobile_images/shared_file_recipient_view.png)
*Recipient's home screen showing shared file from Tzvi*

![Mobile Shared File Content](mobile_images/shared_file_edited_content.png)
*Editor viewing and editing shared file content*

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

**Mobile Starred**:

![Mobile Starred](mobile_images/starred_with_file.png)
*Starred files on mobile with yellow star indicator*

### Recent Files

![Recent View](web_Images/recent_view.png)
*Recently accessed files sorted by "Opened" date*

**Mobile Recent**:

![Mobile Recent](mobile_images/recent_files_with_items.png)
*Recent files on mobile showing recently accessed items*

### Folders with Files

![Home with Folders](web_Images/home_with_folder.png)
*Dashboard showing folders and files separately*

**Mobile My Drive with Files**:

![Mobile My Drive](mobile_images/my_drive_with_files.png)
*My Drive on mobile showing files and folders in list view*

![Mobile Grid View](mobile_images/my_drive_grid_view.png)
*My Drive in grid view - toggle with the icon in header*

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
1. Tap search bar at the top
2. Type query (real-time results)
3. Tap result to view

![Mobile Search by Name](mobile_images/search_by_name.png)
*Search results matching file name "S" - shows 2 results*

![Mobile Search by Content](mobile_images/search_by_content.png)
*Search by content - finds files containing "Q" in their content*

---

## Trash Management

### View Trash

![Trash View](web_Images/trash_view.png)
*Trash showing deleted files with "Empty trash" button*

**Web**: Click "Trash" in sidebar
**Mobile**: Drawer → "Trash"

Items in trash will be deleted after 30 days.

**Mobile Trash**:

![Mobile Trash Empty Light](mobile_images/trash_empty_light.png)
*Empty trash in light mode*

![Mobile Trash with File](mobile_images/trash_with_file.png)
*Trash with deleted file - "Empty trash" button in header*

### Restore File
Right-click/Long-press → "Restore"

**Mobile Restore/Delete Options**:

![Mobile Trash Options](mobile_images/trash_file_options.png)
*Long-press file in trash to see Restore or Delete forever options*

### Empty Trash

![Empty Trash Confirmation](web_Images/empty_trash_confirmation.png)
*Confirm before permanently deleting all items*

![Empty Trash](web_Images/trash_empty.png)
*Trash after emptying*

**Mobile Empty Trash**:

![Mobile Trash Empty Dark](mobile_images/trash_empty_dark.png)
*Empty trash in dark mode*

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
