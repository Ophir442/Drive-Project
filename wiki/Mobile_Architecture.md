# Mobile Architecture - React Native Frontend

This document provides comprehensive documentation of the React Native mobile application architecture, covering navigation patterns, component structure, state management, and platform-specific adaptations for iOS and Android.

---

## Table of Contents

1. [Technology Stack](#technology-stack)
2. [Project Structure](#project-structure)
3. [Navigation Architecture](#navigation-architecture)
4. [State Management](#state-management)
5. [Component Architecture](#component-architecture)
6. [API Integration](#api-integration)
7. [Theme System](#theme-system)
8. [Platform Adaptations](#platform-adaptations)
9. [Performance Optimizations](#performance-optimizations)

---

## Technology Stack

### Core Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| **react** | ^18.2.0 | UI library |
| **react-native** | ^0.72.0 | Cross-platform mobile framework |
| **expo** | ~49.0.0 | Development toolchain and runtime |
| **@react-navigation/native** | ^6.1.0 | Navigation framework |
| **@react-navigation/native-stack** | ^6.9.0 | Stack navigator |
| **@react-navigation/drawer** | ^6.6.0 | Drawer navigator |
| **@react-navigation/bottom-tabs** | ^6.5.0 | Tab navigator |
| **expo-image-picker** | ~14.3.0 | Camera and gallery access |
| **@react-native-async-storage/async-storage** | ^1.19.0 | Persistent storage |

### Development Tools

| Tool | Purpose |
|------|---------|
| **Expo CLI** | Development server and build tools |
| **Metro Bundler** | JavaScript bundler |
| **React Native Debugger** | Debugging tool |

### Configuration Files

**package.json**:
```json
{
  "name": "react-native-client",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  }
}
```

**app.json**:
```json
{
  "expo": {
    "name": "Google Drive Clone",
    "slug": "google-drive-clone",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "platforms": ["ios", "android"]
  }
}
```

---

## Project Structure

```
react-native-client/
├── App.js                      # Root component with navigation setup
├── index.js                    # Entry point
├── app.json                    # Expo configuration
├── babel.config.js             # Babel configuration
├── package.json                # Dependencies
│
├── assets/                     # Static assets
│   ├── icon.png
│   ├── splash.png
│   └── adaptive-icon.png
│
└── src/
    ├── config.js               # API base URL configuration
    │
    ├── components/             # Reusable UI components
    │   ├── DrawerContent.js    # Custom drawer menu
    │   ├── FileActionSheet.js  # Bottom sheet for file actions
    │   ├── FileItem.js         # Single file/folder item component
    │   ├── FileList.js         # FlatList wrapper for files
    │   └── modals/
    │       ├── NewItemModal.js
    │       ├── RenameModal.js
    │       ├── MoveModal.js
    │       ├── ShareModal.js
    │       └── FileViewerModal.js
    │
    ├── contexts/               # React Context providers
    │   ├── AuthContext.js      # Authentication state
    │   └── ThemeContext.js     # Theme state (dark/light mode)
    │
    ├── screens/                # Screen components
    │   ├── LoginScreen.js
    │   ├── RegisterScreen.js
    │   ├── HomeScreen.js
    │   └── SearchScreen.js
    │
    ├── services/               # API service layer
    │   └── api.js              # HTTP client with fetch wrapper
    │
    └── utils/                  # Utility functions
        └── formatters.js       # Date/size formatters
```

---

## Navigation Architecture

The mobile app uses a **hybrid navigation pattern** combining three navigation types: Stack, Drawer, and Bottom Tabs.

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
             │
             ├─ Home Tab
             │   └─ Stack Navigator
             │       ├─ HomeMain (HomeScreen with viewType='home')
             │       └─ Search (SearchScreen)
             │
             ├─ Starred Tab
             │   └─ Stack Navigator
             │       ├─ StarredMain (HomeScreen with viewType='starred')
             │       └─ Search
             │
             ├─ Shared Tab
             │   └─ Stack Navigator
             │       ├─ SharedMain (HomeScreen with viewType='shared')
             │       └─ Search
             │
             └─ My Drive Tab
                 └─ Stack Navigator
                     ├─ MyDriveMain (HomeScreen with viewType='my-drive-owned')
                     └─ Search
```

### Implementation Details

#### Root Component (App.js)

```javascript
export default function App() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <AuthProvider>
                <ThemeProvider>
                    <NavigationWrapper />
                </ThemeProvider>
            </AuthProvider>
        </GestureHandlerRootView>
    );
}

const NavigationWrapper = () => {
    const { isAuthenticated, loading } = useAuth();
    const { theme } = useTheme();

    if (loading) {
        return <SplashScreen />;
    }

    return (
        <NavigationContainer theme={theme}>
            {isAuthenticated ? <AppDrawer /> : <AuthStack />}
        </NavigationContainer>
    );
};
```

**Pattern**: Conditional rendering based on authentication state

#### AuthStack (Login/Register)

```javascript
const AuthStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
);
```

**Characteristics**:
- No header (custom UI in screens)
- Simple stack: Login ⇄ Register

#### Bottom Tab Navigator

```javascript
const BottomTabs = () => {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: theme.background,
                    borderTopColor: theme.border,
                    borderTopWidth: 1,
                    height: 56 + insets.bottom,
                    paddingBottom: insets.bottom,
                    paddingTop: 8,
                },
                tabBarActiveTintColor: theme.primary,
                tabBarInactiveTintColor: theme.textSecondary,
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '500',
                },
                tabBarIcon: ({ focused, color }) => {
                    let iconName;
                    if (route.name === 'Home') iconName = 'home';
                    else if (route.name === 'MyDrive') iconName = 'folder';
                    else if (route.name === 'Shared') iconName = 'people';
                    else if (route.name === 'Starred') iconName = 'star';

                    return <MaterialIcons name={iconName} size={24} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Home" component={HomeTabScreen} />
            <Tab.Screen name="MyDrive" component={MyDriveTabScreen} />
            <Tab.Screen name="Shared" component={SharedTabScreen} />
            <Tab.Screen name="Starred" component={StarredTabScreen} />
        </Tab.Navigator>
    );
};
```

**Features**:
- **Safe Area Insets**: Respects device notches/home indicator
- **Dynamic Theming**: Uses theme context colors
- **Icon Mapping**: Material Icons for each tab
- **Active State**: Highlights current tab

#### Drawer Navigator

```javascript
const AppDrawer = () => (
    <Drawer.Navigator
        drawerContent={(props) => <DrawerContent {...props} />}
        screenOptions={{
            headerShown: false,
            drawerStyle: {
                width: 280,
            },
        }}
    >
        <Drawer.Screen name="MainTabs" component={BottomTabs} />
    </Drawer.Navigator>
);
```

**Custom Drawer Content**:
```javascript
// DrawerContent.js
const DrawerContent = (props) => {
    const { user, logout } = useAuth();
    const { theme, isDark, toggleTheme } = useTheme();

    return (
        <DrawerContentScrollView {...props}>
            {/* User Profile */}
            <View style={styles.userSection}>
                <Image source={{ uri: user.image }} style={styles.avatar} />
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userEmail}>{user.gmail}</Text>
            </View>

            {/* Navigation Items */}
            <DrawerItemList {...props} />

            {/* Theme Toggle */}
            <DrawerItem
                label="Dark Mode"
                icon={({ color }) => (
                    <MaterialIcons name={isDark ? 'dark-mode' : 'light-mode'} size={24} color={color} />
                )}
                onPress={toggleTheme}
            />

            {/* Logout Button */}
            <DrawerItem
                label="Logout"
                icon={({ color }) => <MaterialIcons name="logout" size={24} color={color} />}
                onPress={logout}
            />
        </DrawerContentScrollView>
    );
};
```

**Drawer Items**:
- User profile (avatar, name, email)
- Navigation links (Home, My Drive, Shared, Recent, Starred, Trash)
- Theme toggle switch
- Logout button

---

## State Management

### Context API Pattern

The app uses **React Context API** for global state management, avoiding prop drilling.

#### AuthContext

**File**: `src/contexts/AuthContext.js`

**Purpose**: Manage authentication state and user session

**State**:
```javascript
const [user, setUser] = useState(null);      // User profile object
const [token, setToken] = useState(null);    // Authentication token (user ID)
const [loading, setLoading] = useState(true); // Initial load state
```

**Methods**:

```javascript
// Load stored auth from AsyncStorage on app start
const loadStoredAuth = async () => {
    const storedToken = await AsyncStorage.getItem('token');
    const storedUser = await AsyncStorage.getItem('user');

    if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
    }
    setLoading(false);
};

// Login user and store credentials
const login = async (email, password) => {
    const newToken = await api.login(email, password);
    await AsyncStorage.setItem('token', newToken);
    setToken(newToken);

    const userInfo = await api.getUser(newToken);
    await AsyncStorage.setItem('user', JSON.stringify(userInfo));
    setUser(userInfo);

    return userInfo;
};

// Register new user and auto-login
const register = async (userData) => {
    await api.register(userData);
    return login(userData.gmail, userData.password);
};

// Logout and clear storage
const logout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    setToken(null);
    setUser(null);
};
```

**Context Value**:
```javascript
{
    user,                          // User object { name, gmail, image, ID }
    token,                         // Auth token (user ID)
    loading,                       // Boolean: initial auth check
    isAuthenticated: !!token,      // Boolean: is user logged in
    login,                         // Function: (email, password) => Promise
    register,                      // Function: (userData) => Promise
    logout,                        // Function: () => Promise
    updateUser                     // Function: refresh user data
}
```

**Usage in Components**:
```javascript
import { useAuth } from '../contexts/AuthContext';

const MyComponent = () => {
    const { user, token, isAuthenticated, login, logout } = useAuth();

    // Use auth state and methods
};
```

#### ThemeContext

**File**: `src/contexts/ThemeContext.js`

**Purpose**: Manage dark/light theme state

**State**:
```javascript
const [isDark, setIsDark] = useState(false);
```

**Theme Objects**:
```javascript
const lightTheme = {
    dark: false,
    colors: {
        primary: '#1A73E8',
        background: '#FFFFFF',
        card: '#F8F9FA',
        text: '#202124',
        textSecondary: '#5F6368',
        border: '#DADCE0',
        notification: '#34A853',
    },
};

const darkTheme = {
    dark: true,
    colors: {
        primary: '#8AB4F8',
        background: '#202124',
        card: '#292A2D',
        text: '#E8EAED',
        textSecondary: '#9AA0A6',
        border: '#3C4043',
        notification: '#81C995',
    },
};
```

**Methods**:
```javascript
const toggleTheme = async () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    await AsyncStorage.setItem('theme', JSON.stringify(newTheme));
};
```

**Context Value**:
```javascript
{
    theme: isDark ? darkTheme : lightTheme,
    isDark,
    toggleTheme
}
```

---

## Component Architecture

### Screen Components

#### HomeScreen

**File**: `src/screens/HomeScreen.js`

**Purpose**: Main file browsing screen with dynamic view types

**Props from Route**:
```javascript
const viewType = route.params?.viewType || 'my-drive';
// Options: 'home', 'my-drive', 'my-drive-owned', 'shared', 'starred', 'recent', 'trash'
```

**State Management**:
```javascript
const [files, setFiles] = useState([]);              // Current view files
const [allFiles, setAllFiles] = useState([]);        // All files (for filtering)
const [loading, setLoading] = useState(true);
const [refreshing, setRefreshing] = useState(false);
const [viewMode, setViewMode] = useState('list');    // 'list' or 'grid'
const [currentFolder, setCurrentFolder] = useState(null);
const [folderPath, setFolderPath] = useState([]);    // Breadcrumb trail

// Modal states
const [selectedFile, setSelectedFile] = useState(null);
const [actionSheetVisible, setActionSheetVisible] = useState(false);
const [newItemVisible, setNewItemVisible] = useState(false);
// ... more modal states
```

**Data Fetching Logic**:
```javascript
const fetchFiles = useCallback(async () => {
    try {
        let fetchedFiles;
        switch (viewType) {
            case 'home':
                const recentFilesData = await api.getRecentFiles();
                setRecentFiles(recentFilesData || []);
                break;
            case 'shared':
                fetchedFiles = await api.getSharedFiles();
                setAllFiles(fetchedFiles);
                setFiles(fetchedFiles);
                break;
            case 'starred':
                fetchedFiles = await api.getStarredFiles();
                setAllFiles(fetchedFiles);
                setFiles(fetchedFiles);
                break;
            case 'trash':
                fetchedFiles = await api.getTrashedFiles();
                setAllFiles(fetchedFiles);
                setFiles(fetchedFiles);
                break;
            case 'my-drive-owned':
                fetchedFiles = await api.getFiles();
                setAllFiles(fetchedFiles);
                filterFilesForCurrentFolder(fetchedFiles);
                break;
        }
    } catch (error) {
        Alert.alert('Error', 'Failed to load files');
    } finally {
        setLoading(false);
        setRefreshing(false);
    }
}, [viewType, currentFolder]);
```

**Folder Navigation**:
```javascript
const handleFilePress = (file) => {
    if (file.isDir) {
        // Navigate into folder
        setCurrentFolder(file.FID);
        setFolderPath([...folderPath, { id: file.FID, name: file.name }]);
        filterFilesForCurrentFolder(allFiles, file.FID);
    } else {
        // Open file viewer
        openFileViewer(file);
    }
};

const handleBackButton = () => {
    if (folderPath.length > 0) {
        const newPath = [...folderPath];
        newPath.pop();
        setFolderPath(newPath);
        const parentID = newPath.length > 0 ? newPath[newPath.length - 1].id : null;
        setCurrentFolder(parentID);
        filterFilesForCurrentFolder(allFiles, parentID);
    }
};
```

**File Actions**:
```javascript
const handleFileLongPress = (file) => {
    setSelectedFile(file);
    setActionSheetVisible(true); // Open action sheet
};
```

#### LoginScreen & RegisterScreen

**Pattern**: Form-based screens with local state

```javascript
const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const { theme } = useTheme();

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            await login(email, password);
            // Navigation handled by AuthContext (conditional rendering)
        } catch (error) {
            Alert.alert('Error', 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <TextInput
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
            />
            <TextInput
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />
            <TouchableOpacity onPress={handleLogin} disabled={loading}>
                <Text>{loading ? 'Logging in...' : 'Login'}</Text>
            </TouchableOpacity>
        </View>
    );
};
```

### Component Hierarchy

#### FileList Component

**File**: `src/components/FileList.js`

**Purpose**: Reusable FlatList wrapper for displaying files

**Props**:
```javascript
{
    files,              // Array of file objects
    onFilePress,        // Function: (file) => void
    onFileLongPress,    // Function: (file) => void
    selectedFile,       // Selected file object
    viewMode,           // 'list' or 'grid'
    loading,            // Boolean: show loading spinner
    refreshing,         // Boolean: pull-to-refresh state
    onRefresh,          // Function: refresh handler
    emptyMessage,       // String: empty state message
    emptyIcon,          // String: Material Icon name
    theme               // Theme object
}
```

**Implementation**:
```javascript
const FileList = ({
    files,
    onFilePress,
    onFileLongPress,
    viewMode = 'list',
    loading = false,
    refreshing = false,
    onRefresh,
    theme
}) => {
    if (loading && !refreshing) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text>Loading files...</Text>
            </View>
        );
    }

    if (!files || files.length === 0) {
        return (
            <View style={styles.centerContainer}>
                <MaterialIcons name="folder-open" size={80} color={theme.border} />
                <Text>No files found</Text>
            </View>
        );
    }

    return (
        <FlatList
            data={files}
            renderItem={({ item }) => (
                <FileItem
                    file={item}
                    onPress={onFilePress}
                    onLongPress={onFileLongPress}
                    isSelected={selectedFile?.FID === item.FID}
                    viewMode={viewMode}
                    theme={theme}
                />
            )}
            keyExtractor={(item) => item.FID?.toString()}
            numColumns={viewMode === 'grid' ? 2 : 1}
            key={viewMode}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    colors={[theme.primary]}
                />
            }
        />
    );
};
```

**Features**:
- Loading state with spinner
- Empty state with icon and message
- Pull-to-refresh
- Grid/List view modes
- Keyboard extraction via `keyExtractor`

#### FileItem Component

**File**: `src/components/FileItem.js`

**Purpose**: Single file/folder row or grid item

**Props**:
```javascript
{
    file,           // File object { FID, name, isDir, ownerName, size, ... }
    onPress,        // Function: (file) => void
    onLongPress,    // Function: (file) => void
    isSelected,     // Boolean: highlight selection
    viewMode,       // 'list' or 'grid'
    theme           // Theme object
}
```

**Implementation**:
```javascript
const FileItem = ({ file, onPress, onLongPress, isSelected, viewMode, theme }) => {
    const getIcon = () => {
        if (file.isDir) return 'folder';
        if (file.mimeType?.startsWith('image/')) return 'image';
        if (file.mimeType === 'application/pdf') return 'picture-as-pdf';
        return 'insert-drive-file';
    };

    return (
        <TouchableOpacity
            onPress={() => onPress(file)}
            onLongPress={() => onLongPress(file)}
            style={[
                styles.container,
                viewMode === 'grid' && styles.gridContainer,
                isSelected && { backgroundColor: theme.card }
            ]}
        >
            <MaterialIcons name={getIcon()} size={40} color={theme.primary} />
            <View style={styles.textContainer}>
                <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
                    {file.name}
                </Text>
                <Text style={[styles.meta, { color: theme.textSecondary }]} numberOfLines={1}>
                    {file.ownerName} • {formatSize(file.size)}
                </Text>
            </View>
            {file.starred && (
                <MaterialIcons name="star" size={20} color="#FFC107" />
            )}
        </TouchableOpacity>
    );
};
```

**Icon Mapping Logic**:
- Folders → `folder` icon
- Images → `image` icon
- PDFs → `picture-as-pdf` icon
- Other files → `insert-drive-file` icon

#### FileActionSheet Component

**File**: `src/components/FileActionSheet.js`

**Purpose**: Bottom sheet with file action options

**Props**:
```javascript
{
    visible,        // Boolean: show/hide
    file,           // Selected file object
    onClose,        // Function: close handler
    onAction,       // Function: (action, file) => void
    theme           // Theme object
}
```

**Actions**:
```javascript
const actions = [
    { id: 'view', label: 'View', icon: 'visibility' },
    { id: 'rename', label: 'Rename', icon: 'edit' },
    { id: 'move', label: 'Move', icon: 'drive-file-move' },
    { id: 'share', label: 'Share', icon: 'share' },
    { id: 'star', label: file.starred ? 'Unstar' : 'Star', icon: 'star' },
    { id: 'copy', label: 'Make a copy', icon: 'content-copy' },
    { id: 'delete', label: 'Delete', icon: 'delete', destructive: true },
];
```

**Implementation**:
```javascript
<Modal visible={visible} transparent animationType="slide">
    <Pressable style={styles.overlay} onPress={onClose}>
        <View style={[styles.sheet, { backgroundColor: theme.background }]}>
            <Text style={styles.fileName}>{file?.name}</Text>
            {actions.map((action) => (
                <TouchableOpacity
                    key={action.id}
                    style={styles.actionButton}
                    onPress={() => {
                        onAction(action.id, file);
                        onClose();
                    }}
                >
                    <MaterialIcons name={action.icon} size={24} color={action.destructive ? 'red' : theme.text} />
                    <Text style={[styles.actionText, action.destructive && { color: 'red' }]}>
                        {action.label}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    </Pressable>
</Modal>
```

---

## API Integration

### API Service

**File**: `src/services/api.js`

**Purpose**: Centralized HTTP client with authentication

**Configuration**:
```javascript
import { API_BASE_URL } from '../config';

const BASE_URL = API_BASE_URL; // e.g., 'http://192.168.1.100:3000/api'
```

**Helper Function**:
```javascript
const fetchWithAuth = async (endpoint, options = {}) => {
    const token = await AsyncStorage.getItem('token');
    
    const config = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token,
            ...options.headers,
        },
    };

    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    
    if (!response.ok) {
        const error = await response.text();
        throw new Error(error);
    }

    return response.json();
};
```

**API Methods**:

```javascript
export const api = {
    // Auth
    login: async (email, password) => {
        const response = await fetch(`${BASE_URL}/tokens`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ gmail: email, password }),
        });
        return response.text(); // Returns user ID as token
    },

    register: async (userData) => {
        const response = await fetch(`${BASE_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
        });
        return response.json();
    },

    getUser: async (userId) => {
        return fetchWithAuth(`/users/${userId}`);
    },

    // Files
    getFiles: async () => {
        return fetchWithAuth('/files');
    },

    getSharedFiles: async () => {
        return fetchWithAuth('/files/shared');
    },

    getStarredFiles: async () => {
        return fetchWithAuth('/files/starred');
    },

    getRecentFiles: async () => {
        return fetchWithAuth('/files/recent');
    },

    getTrashedFiles: async () => {
        return fetchWithAuth('/files/trash');
    },

    createFile: async (fileData) => {
        return fetchWithAuth('/files', {
            method: 'POST',
            body: JSON.stringify(fileData),
        });
    },

    updateFile: async (fileId, updates) => {
        return fetchWithAuth(`/files/${fileId}`, {
            method: 'PATCH',
            body: JSON.stringify(updates),
        });
    },

    deleteFile: async (fileId) => {
        return fetchWithAuth(`/files/${fileId}`, {
            method: 'DELETE',
        });
    },

    toggleStar: async (fileId) => {
        return fetchWithAuth(`/files/${fileId}/star`, {
            method: 'POST',
        });
    },

    // Search
    searchFiles: async (query) => {
        return fetchWithAuth(`/search/${encodeURIComponent(query)}`);
    },

    // Permissions
    shareFile: async (fileId, email, role) => {
        return fetchWithAuth(`/files/${fileId}/permissions`, {
            method: 'POST',
            body: JSON.stringify({ email, privilege: role }),
        });
    },
};
```

---

## Theme System

### Color Palette

**Light Theme**:
```javascript
{
    primary: '#1A73E8',        // Google Blue
    background: '#FFFFFF',     // White
    card: '#F8F9FA',           // Light Gray
    text: '#202124',           // Dark Gray
    textSecondary: '#5F6368',  // Medium Gray
    border: '#DADCE0',         // Light Border
    notification: '#34A853',   // Green
}
```

**Dark Theme**:
```javascript
{
    primary: '#8AB4F8',        // Light Blue
    background: '#202124',     // Dark Gray
    card: '#292A2D',           // Darker Gray
    text: '#E8EAED',           // Light Text
    textSecondary: '#9AA0A6',  // Medium Light Text
    border: '#3C4043',         // Dark Border
    notification: '#81C995',   // Light Green
}
```

### Usage in Components

```javascript
const MyComponent = () => {
    const { theme } = useTheme();

    return (
        <View style={{ backgroundColor: theme.background }}>
            <Text style={{ color: theme.text }}>Title</Text>
            <Text style={{ color: theme.textSecondary }}>Subtitle</Text>
        </View>
    );
};
```

---

## Platform Adaptations

### iOS vs Android Differences

| Feature | iOS | Android |
|---------|-----|---------|
| **Status Bar** | Transparent, overlays content | Standard, separate from content |
| **Safe Area** | Notch/Dynamic Island respected | System UI bars respected |
| **Navigation Gestures** | Swipe from edge to go back | Hardware back button + swipe |
| **Keyboard** | Different appearance, behavior | Material Design keyboard |
| **Date Picker** | Native iOS picker | Native Android picker |
| **Image Picker** | iOS-style action sheet | Android-style bottom sheet |

### Platform-Specific Code

```javascript
import { Platform } from 'react-native';

const styles = StyleSheet.create({
    header: {
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
            },
            android: {
                elevation: 4,
            },
        }),
    },
});
```

### Safe Area Handling

```javascript
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MyScreen = () => {
    const insets = useSafeAreaInsets();

    return (
        <View style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
            {/* Content */}
        </View>
    );
};
```

---

## Performance Optimizations

### 1. FlatList Optimization

```javascript
<FlatList
    data={files}
    renderItem={renderItem}
    keyExtractor={(item) => item.FID?.toString()}
    getItemLayout={(data, index) => ({
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index,
        index,
    })}
    initialNumToRender={10}
    maxToRenderPerBatch={10}
    windowSize={5}
    removeClippedSubviews={true}
/>
```

### 2. useCallback for Event Handlers

```javascript
const handleFilePress = useCallback((file) => {
    if (file.isDir) {
        navigateToFolder(file);
    } else {
        openFileViewer(file);
    }
}, [navigateToFolder, openFileViewer]);
```

### 3. useMemo for Computed Values

```javascript
const sortedFiles = useMemo(() => {
    return files.sort((a, b) => {
        if (a.isDir && !b.isDir) return -1;
        if (!a.isDir && b.isDir) return 1;
        return a.name.localeCompare(b.name);
    });
}, [files]);
```

### 4. Image Caching

**Expo Image** with caching:
```javascript
import { Image } from 'expo-image';

<Image
    source={{ uri: user.image }}
    style={styles.avatar}
    cachePolicy="memory-disk"
/>
```

---

**Last Updated**: January 2026  
**React Native Version**: 0.72  
**Expo SDK**: 49  
**Navigation**: React Navigation 6
