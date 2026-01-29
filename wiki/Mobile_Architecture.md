# Mobile Architecture - React Native Frontend

Documentation of the React Native mobile application architecture, covering navigation patterns, component structure, state management, and platform-specific adaptations.

---

## Technology Stack

| Package | Purpose |
|---------|---------|
| **react-native** | Cross-platform mobile framework |
| **expo** | Development toolchain and runtime |
| **@react-navigation/native** | Navigation framework |
| **@react-navigation/native-stack** | Stack navigator |
| **@react-navigation/drawer** | Drawer navigator |
| **@react-navigation/bottom-tabs** | Tab navigator |
| **expo-image-picker** | Camera and gallery access |
| **@react-native-async-storage** | Persistent storage |

---

## Project Structure

```
react-native-client/
├── App.js                      # Root component with navigation setup
├── index.js                    # Entry point
├── app.json                    # Expo configuration
├── src/
│   ├── config.js               # API base URL configuration
│   │
│   ├── components/             # Reusable UI components
│   │   ├── DrawerContent.js    # Custom drawer menu
│   │   ├── FileActionSheet.js  # Bottom sheet for file actions
│   │   ├── FileItem.js         # Single file/folder item
│   │   ├── FileList.js         # FlatList wrapper for files
│   │   └── modals/
│   │       ├── NewItemModal.js
│   │       ├── RenameModal.js
│   │       ├── MoveModal.js
│   │       ├── ShareModal.js
│   │       └── FileViewerModal.js
│   │
│   ├── contexts/               # React Context providers
│   │   ├── AuthContext.js      # Authentication state
│   │   └── ThemeContext.js     # Theme state (dark/light)
│   │
│   ├── screens/                # Screen components
│   │   ├── LoginScreen.js
│   │   ├── RegisterScreen.js
│   │   ├── HomeScreen.js
│   │   └── SearchScreen.js
│   │
│   └── services/
│       └── api.js              # HTTP client with fetch wrapper
```

---

## Navigation Architecture

The mobile app uses a **hybrid navigation pattern** combining Stack, Drawer, and Bottom Tabs.

### Navigation Hierarchy

```
App
 │
 ├─ AuthProvider (Context)
 ├─ ThemeProvider (Context)
 │
 └─ NavigationContainer
     │
     ├─ AuthStack (Not Authenticated)
     │   ├─ LoginScreen
     │   └─ RegisterScreen
     │
     └─ Drawer Navigator (Authenticated)
         │
         └─ Bottom Tab Navigator
             ├─ Home Tab → HomeScreen (viewType='home')
             ├─ My Drive Tab → HomeScreen (viewType='my-drive-owned')
             ├─ Shared Tab → HomeScreen (viewType='shared')
             └─ Starred Tab → HomeScreen (viewType='starred')
```

### Navigation Pattern Details

**Auth Stack**: Simple stack for Login ↔ Register, no header (custom UI)

**Bottom Tabs**: Main navigation with 4 tabs
- Uses Material Icons for each tab
- Safe area insets for notches/home indicator
- Dynamic theming from context

**Drawer Navigator**: Side menu with custom content
- User profile (avatar, name, email)
- Additional navigation links (Recent, Trash)
- Theme toggle switch
- Logout button

---

## State Management

The app uses **React Context API** for global state, avoiding prop drilling.

### AuthContext

**Purpose**: Manage authentication state and user session

**State Managed**:
- `user`: User profile object (name, gmail, image, ID)
- `token`: Authentication token (user ID)
- `loading`: Initial load state
- `isAuthenticated`: Boolean computed from token

**Methods Provided**:
- `login(email, password)`: Authenticate and store credentials
- `register(userData)`: Create account and auto-login
- `logout()`: Clear session and storage
- `updateUser()`: Refresh user data

**Persistence**: Token and user info stored in AsyncStorage for auto-login on app restart.

### ThemeContext

**Purpose**: Manage dark/light theme state

**State Managed**:
- `isDark`: Boolean dark mode status
- `theme`: Current theme color object

**Colors**:
| Property | Light | Dark |
|----------|-------|------|
| primary | #1A73E8 | #8AB4F8 |
| background | #FFFFFF | #202124 |
| text | #202124 | #E8EAED |
| border | #DADCE0 | #3C4043 |

**Persistence**: Theme preference stored in AsyncStorage.

---

## Component Architecture

### Screen Components

**HomeScreen**: Main file browsing screen with dynamic view types

Handles:
- File listing for different views (home, my-drive, shared, starred, trash)
- Folder navigation with breadcrumb trail
- View mode toggling (list/grid)
- File actions via action sheet
- Pull-to-refresh

**LoginScreen / RegisterScreen**: Form-based screens with local state, validation, and Context API integration for auth.

**SearchScreen**: Real-time search with results updating on keystroke.

### Reusable Components

**FileList**: FlatList wrapper for displaying files
- Loading state with spinner
- Empty state with icon and message
- Pull-to-refresh support
- Grid/List view modes

**FileItem**: Single file/folder row
- Icon based on file type (folder, image, PDF, text)
- Owner name and size display
- Star indicator
- Touch handlers for tap and long-press

**FileActionSheet**: Bottom modal with file actions
- Actions: View, Rename, Move, Share, Star, Copy, Delete
- Destructive actions highlighted in red

**DrawerContent**: Custom drawer menu content
- User profile section
- Navigation items
- Theme toggle
- Logout button

---

## API Integration

The `api.js` service provides a centralized HTTP client.

### Features
- Automatic token injection from AsyncStorage
- Consistent error handling
- JSON response parsing

### API Methods

| Category | Methods |
|----------|---------|
| **Auth** | `login()`, `register()`, `getUser()` |
| **Files** | `getFiles()`, `createFile()`, `updateFile()`, `deleteFile()` |
| **Views** | `getSharedFiles()`, `getStarredFiles()`, `getRecentFiles()`, `getTrashedFiles()` |
| **Operations** | `toggleStar()`, `copyFile()`, `restoreFile()` |
| **Permissions** | `shareFile()`, `getPermissions()` |
| **Search** | `searchFiles()` |

---

## Platform Adaptations

### iOS vs Android Differences

| Feature | iOS | Android |
|---------|-----|---------|
| Status Bar | Transparent, overlays content | Standard, separate |
| Safe Area | Notch/Dynamic Island | System UI bars |
| Navigation | Swipe from edge | Hardware back button |
| Shadows | shadow* properties | elevation property |

### Safe Area Handling

Components use `useSafeAreaInsets()` to respect device notches and home indicators on both platforms.

---

## Screenshots

Mobile screenshots are located in the `mobile_Images/` folder.

### Authentication Screens

| Screenshot | Description |
|------------|-------------|
| ![Login](mobile_Images/login_screen.png) | Login screen with email and password |
| ![Register](mobile_Images/register_screen.png) | Registration form |
| ![Profile Options](mobile_Images/register_profile_picture_options.png) | Profile picture selection |

### Navigation

| Screenshot | Description |
|------------|-------------|
| ![Drawer Light](mobile_Images/drawer_menu_light.png) | Drawer menu (light mode) |
| ![Drawer Dark](mobile_Images/drawer_menu_dark.png) | Drawer menu (dark mode) |

### File Views

| Screenshot | Description |
|------------|-------------|
| ![My Drive](mobile_Images/my_drive_with_files.png) | My Drive with files (list view) |
| ![Grid View](mobile_Images/my_drive_grid_view.png) | My Drive (grid view) |
| ![Recent](mobile_Images/recent_files_with_items.png) | Recent files |
| ![Starred](mobile_Images/starred_with_file.png) | Starred files |

### File Operations

| Screenshot | Description |
|------------|-------------|
| ![Create Menu](mobile_Images/create_new_menu.png) | FAB create menu |
| ![Create File](mobile_Images/create_file_with_content.png) | Creating new file |
| ![Action Sheet](mobile_Images/file_action_sheet_owner.png) | File action sheet |
| ![View File](mobile_Images/view_text_file.png) | Viewing text file |
| ![Edit File](mobile_Images/edit_text_file.png) | Editing text file |
| ![Move Modal](mobile_Images/move_file_modal.png) | Move file dialog |

### Sharing

| Screenshot | Description |
|------------|-------------|
| ![Share Modal](mobile_Images/share_modal_add_editor.png) | Share dialog |
| ![User Added](mobile_Images/share_modal_user_added.png) | User added with permissions |
| ![Shared View](mobile_Images/shared_file_recipient_view.png) | Recipient viewing shared file |

### Search

| Screenshot | Description |
|------------|-------------|
| ![Search Name](mobile_Images/search_by_name.png) | Search by file name |
| ![Search Content](mobile_Images/search_by_content.png) | Search by file content |

### Trash

| Screenshot | Description |
|------------|-------------|
| ![Trash Files](mobile_Images/trash_with_file.png) | Trash with deleted files |
| ![Trash Options](mobile_Images/trash_file_options.png) | Restore/Delete options |

---

**Last Updated**: January 2026
**React Native**: 0.72 | **Expo SDK**: 49 | **React Navigation**: 6
