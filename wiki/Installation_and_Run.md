# Installation and Run Guide

This guide provides step-by-step instructions for building and running the complete Google Drive Clone system using Docker Compose. The system includes a C++ storage server, Node.js web server, MongoDB database, React web interface, and React Native mobile application.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Building the System](#building-the-system)
4. [Running the Application](#running-the-application)
5. [Verification Steps](#verification-steps)
6. [Mobile Application Setup](#mobile-application-setup)
7. [Troubleshooting](#troubleshooting)
8. [Stopping and Cleanup](#stopping-and-cleanup)

---

## Prerequisites

Before setting up the system, ensure you have the following installed on your machine:

### Required Software

- **Docker** (version 20.10 or higher)
- **Docker Compose** (version 2.0 or higher)
- **Git** for cloning the repository
- **Node.js** (version 18+ for mobile development)
- **Expo CLI** (for React Native mobile app)

### For Mobile Development (Optional)
- **Android Studio** or **Xcode** (for running mobile app on emulators)
- **Expo Go App** (for running on physical devices)

### Verify Installation

Open a terminal and run the following commands:

```bash
# Check Docker version
docker --version

# Check Docker Compose version
docker-compose --version

# Verify Docker is running
docker info

# Check Node.js version (for mobile development)
node --version

# Check npm version
npm --version
```

**Expected Output:**
```
Docker version 24.0.0, build abc1234
Docker Compose version v2.20.0
Server Version: 24.0.0
...
v18.17.0
9.8.1
```

---

## Environment Setup

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd AdvancedSystemProgramming
```

### Step 2: Project Structure Overview

```
AdvancedSystemProgramming/
├── docker-compose.yml          # Main orchestration file
├── Dockerfile                  # C++ server build
├── CMakeLists.txt              # C++ build configuration
├── src/                        # C++ source code
├── webServer/                  # Node.js backend
│   ├── Dockerfile.server
│   ├── package.json
│   ├── app.js
│   ├── models/
│   ├── controllers/
│   └── routes/
├── react-client/               # React web application
│   ├── Dockerfile.react
│   ├── package.json
│   ├── src/
│   └── public/
├── react-native-client/        # React Native mobile app
│   ├── App.js
│   ├── package.json
│   └── src/
└── wiki/                       # Documentation
```

### Step 3: Environment Configuration (Optional)

The system uses default configurations that work with Docker Compose. If you need to customize settings:

#### Web Server Configuration

Create a `.env` file in the `webServer/` directory (optional):

```bash
cd webServer
cat > .env << EOF
JWT_SECRET=your_jwt_secret_key_here
DATABASE_URL="mongodb://mongo:27017/asp_project"
PORT=3000
EOF
cd ..
```

**Note**: The default configuration is already set up in `docker-compose.yml` and works out of the box.

---

## Building the System

### Step 1: Build All Docker Images

From the project root directory, run:

```bash
docker-compose build
```

This command will:
- Build the C++ storage server image (`drive-app`)
- Build the Node.js web server image (`drive-web-server`)
- Build the React frontend image (`drive-frontend`)
- Pull the MongoDB image from Docker Hub

**Expected Output:**
```
[+] Building 120.5s (45/45) FINISHED
 => [server internal] load build definition from Dockerfile
 => [web-server internal] load build definition from Dockerfile.server
 => [frontend internal] load build definition from Dockerfile.react
 ...
 => => naming to docker.io/library/drive-app
 => => naming to docker.io/library/drive-web-server
 => => naming to docker.io/library/drive-frontend
```

**Build Time**: First build typically takes 2-5 minutes depending on your machine and internet connection.

**[SCREENSHOT REQUIRED: Docker Compose build output showing successful image creation]**

### Step 2: Verify Images

Check that all images were created successfully:

```bash
docker images | grep drive
```

**Expected Output:**
```
drive-frontend       latest    abc123def456   2 minutes ago   450MB
drive-web-server     latest    def456ghi789   3 minutes ago   320MB
drive-app            latest    ghi789jkl012   5 minutes ago   280MB
```

---

## Running the Application

### Start All Services

From the project root directory, run:

```bash
docker-compose up
```

**For detached mode (runs in background):**
```bash
docker-compose up -d
```

### Service Startup Order

Docker Compose automatically manages dependencies and starts services in this order:

1. **MongoDB** (Port 27017) - Database initialization
2. **C++ Storage Server** (Port 8080) - File storage backend
3. **Web Server** (Port 3000) - API backend
4. **React Frontend** (Port 3001) - Web interface

**Expected Output:**
```
[+] Running 4/4
 ✔ Container drive_mongo_container         Started   1.2s
 ✔ Container drive_server_container        Started   2.3s
 ✔ Container drive_web_server_container    Started   3.4s
 ✔ Container drive_frontend_container      Started   4.5s
```

**[SCREENSHOT REQUIRED: Docker Compose up output showing all services running]**

### Check Service Health

In a new terminal, verify all containers are running:

```bash
docker-compose ps
```

**Expected Output:**
```
NAME                        IMAGE               STATUS          PORTS
drive_frontend_container    drive-frontend      Up 30 seconds   0.0.0.0:3001->3001/tcp
drive_mongo_container       mongo:latest        Up 45 seconds   0.0.0.0:27017->27017/tcp
drive_server_container      drive-app           Up 40 seconds   0.0.0.0:8080->8080/tcp
drive_web_server_container  drive-web-server    Up 35 seconds   0.0.0.0:3000->3000/tcp
```

All containers should show `STATUS: Up`.

---

## Verification Steps

### 1. Verify C++ Storage Server

Test the TCP storage server:

```bash
# From host machine
telnet localhost 8080

# Or check container logs
docker logs drive_server_container
```

**Expected Logs:**
```
Server running on port 8080
ThreadPool initialized with 10 workers
Waiting for client connections...
```

**[SCREENSHOT REQUIRED: C++ server logs showing successful initialization]**

### 2. Verify Web Server API

Test the API endpoints:

```bash
# Health check (if implemented)
curl http://localhost:3000/api/users

# Expected: Should return empty array or 401 Unauthorized
```

**Expected Response:**
```json
{"message": "Unauthorized"}
```

**[SCREENSHOT REQUIRED: Browser showing API response at localhost:3000]**

### 3. Verify MongoDB Connection

Check MongoDB is accessible:

```bash
# Connect to MongoDB container
docker exec -it drive_mongo_container mongosh

# Inside MongoDB shell
show dbs
use asp_project
show collections
exit
```

**Expected Collections** (after first user registration):
```
asp_project> show collections
fileinfos
permissions
users
```

**[SCREENSHOT REQUIRED: MongoDB shell showing collections]**

### 4. Verify React Web Application

Open your web browser and navigate to:

```
http://localhost:3001
```

**You should see**:
- Login page with email and password fields
- "Register" link at the bottom
- Clean, Google Drive-inspired interface

**[SCREENSHOT REQUIRED: Login page of web application]**

### 5. Test User Registration

1. Click "Register" on the login page
2. Fill in the registration form:
   - **Name**: John Doe
   - **Email**: john@example.com
   - **Password**: password123 (minimum 8 characters, letters and numbers only)
   - **Profile Image**: (Optional) Upload an image
3. Click "Register"
4. You should be redirected to login page

**[SCREENSHOT REQUIRED: Registration form filled out]**

### 6. Test User Login

1. Enter registered credentials:
   - **Email**: john@example.com
   - **Password**: password123
2. Click "Login"
3. You should see the main dashboard with:
   - Top navigation bar with search
   - Left sidebar with "Home", "My Drive", "Shared with me", etc.
   - Main content area showing "My Drive" (initially empty)

**[SCREENSHOT REQUIRED: Main dashboard after successful login]**

### 7. Test File Upload

1. Click the "+ New" button in the sidebar
2. Select "File Upload"
3. Choose a text file or PDF
4. Click "Upload"
5. File should appear in the file list

**[SCREENSHOT REQUIRED: File list showing uploaded file]**

### 8. Test File Operations

Try the following operations:

- **Create Folder**: Click "+ New" → "Folder", enter name
- **Rename**: Right-click file → "Rename"
- **Delete**: Right-click file → "Delete" (moves to trash)
- **Star**: Click star icon next to file name
- **View File**: Double-click text file to open viewer

**[SCREENSHOT REQUIRED: Context menu showing available file operations]**

---

## Mobile Application Setup

The mobile application runs separately using Expo CLI (not included in docker-compose).

### Step 1: Install Dependencies

```bash
cd react-native-client
npm install
```

### Step 2: Configure API Endpoint

Edit `react-native-client/src/config.js`:

```javascript
export const API_BASE_URL = 'http://<YOUR_LOCAL_IP>:3000/api';
// Replace <YOUR_LOCAL_IP> with your machine's local IP (e.g., 192.168.1.100)
// Do NOT use 'localhost' - mobile device needs network-accessible IP
```

**Find your local IP**:

```bash
# Windows
ipconfig | findstr IPv4

# macOS/Linux
ifconfig | grep inet
```

### Step 3: Start Expo Development Server

```bash
cd react-native-client
npx expo start
```

**Expected Output:**
```
Metro waiting on exp://192.168.1.100:8081
› Press a │ open Android
› Press i │ open iOS simulator
› Press w │ open web

› Press r │ reload app
```

**[SCREENSHOT REQUIRED: Expo CLI output with QR code]**

### Step 4: Run on Device/Emulator

**Option A: Physical Device**
1. Install "Expo Go" from App Store (iOS) or Play Store (Android)
2. Scan the QR code from Expo CLI
3. App will load on your device

**Option B: Android Emulator**
1. Open Android Studio and start an emulator
2. Press `a` in Expo CLI to open Android

**Option C: iOS Simulator (macOS only)**
1. Press `i` in Expo CLI to open iOS Simulator

**[SCREENSHOT REQUIRED: Mobile app login screen on device/emulator]**

### Step 5: Test Mobile App

1. Register/Login with same credentials used on web
2. Navigate using bottom tabs:
   - **Home**: Shows recent files
   - **My Drive**: Browse all files with folder navigation
   - **Shared**: Files shared with you
   - **Starred**: Favorite files
3. Long-press a file to open action sheet
4. Test file operations (rename, delete, share, etc.)

**[SCREENSHOT REQUIRED: Mobile app home screen showing files]**

---

## Troubleshooting

### Issue: Containers Fail to Start

**Symptom**: `docker-compose up` shows error messages

**Solution 1: Check port availability**
```bash
# Check if ports are already in use
netstat -an | findstr "3000 3001 8080 27017"

# Kill processes using these ports (Windows PowerShell)
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

**Solution 2: Reset Docker**
```bash
docker-compose down -v  # Remove containers and volumes
docker system prune -a  # Clean up Docker
docker-compose up --build
```

### Issue: Web App Shows "Cannot Connect to Server"

**Symptom**: React app loads but API calls fail

**Diagnosis**:
```bash
# Check web server logs
docker logs drive_web_server_container

# Check if web server is listening
docker exec drive_web_server_container netstat -tuln | grep 3000
```

**Solution**: Restart web server container
```bash
docker-compose restart web-server
```

### Issue: C++ Server Connection Refused

**Symptom**: Web server logs show "ECONNREFUSED" to port 8080

**Diagnosis**:
```bash
# Check C++ server logs
docker logs drive_server_container

# Check if server is listening
docker exec drive_server_container netstat -tuln | grep 8080
```

**Solution**: C++ server might have crashed - check logs for segfaults or exceptions
```bash
docker-compose restart server
```

### Issue: MongoDB Connection Failed

**Symptom**: Web server logs show "MongoNetworkError"

**Solution**:
```bash
# Restart MongoDB
docker-compose restart mongo

# Check MongoDB logs
docker logs drive_mongo_container
```

### Issue: Mobile App Cannot Connect to API

**Symptom**: Mobile app shows "Network request failed"

**Checklist**:
1. ✅ Is `API_BASE_URL` in `config.js` using your LOCAL IP (not localhost)?
2. ✅ Is your mobile device on the same WiFi network as your computer?
3. ✅ Is Windows Firewall blocking port 3000?

**Solution**: Add firewall rule (Windows)
```powershell
New-NetFirewallRule -DisplayName "Node.js Port 3000" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
```

### Issue: File Upload Fails

**Symptom**: "Error storing file in WebClient" message

**Diagnosis**:
```bash
# Check storage volume
docker volume inspect advancedsystemprogramming_realStorage

# Check C++ server logs
docker logs drive_server_container --tail 50
```

**Solution**: Verify C++ server can write to volume
```bash
# Enter server container
docker exec -it drive_server_container bash
cd /usr/src/file_storage
ls -la
touch test.txt  # Test write permissions
```

### Issue: Build Errors During docker-compose build

**Symptom**: C++ compilation errors or npm install failures

**Solution 1: Clear build cache**
```bash
docker-compose build --no-cache
```

**Solution 2: Ensure sufficient disk space**
```bash
docker system df  # Check Docker disk usage
```

---

## Stopping and Cleanup

### Stop All Services

**Graceful shutdown**:
```bash
docker-compose down
```

**Stop and remove volumes** (deletes all data):
```bash
docker-compose down -v
```

### Remove All Images

```bash
docker rmi drive-app drive-web-server drive-frontend
```

### Complete Cleanup

```bash
# Stop all containers
docker-compose down -v

# Remove images
docker rmi $(docker images 'drive-*' -q)

# Clean Docker system
docker system prune -a --volumes

# Confirm cleanup
docker ps -a
docker images
docker volume ls
```

---

## Running Tests

The project includes a test suite for C++ components.

### Run Tests via Docker Compose

```bash
docker-compose run tests
```

**Expected Output:**
```
[==========] Running 25 tests from 8 test suites.
[----------] Global test environment set-up.
[----------] 4 tests from ThreadPoolTest
[ RUN      ] ThreadPoolTest.ExecuteTask
[       OK ] ThreadPoolTest.ExecuteTask (5 ms)
...
[==========] 25 tests from 8 test suites ran. (450 ms total)
[  PASSED  ] 25 tests.
```

**[SCREENSHOT REQUIRED: Test execution output showing all tests passing]**

---

## Next Steps

Now that your system is running:

1. **Read the [User Guide](User_Guide.md)** to learn all features
2. **Explore [API Routes](API_Routes.md)** for integration development
3. **Review [Server Internals](Server_Internals.md)** to understand backend architecture
4. **Study [Mobile Architecture](Mobile_Architecture.md)** for mobile app customization
5. **Understand [Storage Protocol](Storage_Protocol.md)** for low-level communication details

---

**Last Updated**: January 2026  
**Tested On**: Docker 24.0, Windows 11, macOS Ventura, Ubuntu 22.04
