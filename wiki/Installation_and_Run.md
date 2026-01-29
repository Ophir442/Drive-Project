# Installation and Run Guide

Step-by-step instructions for building and running the complete Google Drive Clone system using Docker Compose.

---

## Prerequisites

### Required Software
- **Docker** (version 20.10 or higher)
- **Docker Compose** (version 2.0 or higher)
- **Git** for cloning the repository
- **Node.js** (version 18+ for mobile development)
- **Expo CLI** (for React Native mobile app)

### For Mobile Development (Optional)
- **Android Studio** or **Xcode** (for running on emulators)
- **Expo Go App** (for running on physical devices)

---

## Project Structure

```
AdvancedSystemProgramming/
├── docker-compose.yml          # Main orchestration file
├── Dockerfile                  # C++ server build
├── CMakeLists.txt              # C++ build configuration
├── src/                        # C++ source code
├── webServer/                  # Node.js backend
│   ├── Dockerfile.server
│   ├── app.js
│   ├── models/
│   ├── controllers/
│   └── routes/
├── react-client/               # React web application
│   ├── Dockerfile.react
│   └── src/
├── react-native-client/        # React Native mobile app
│   └── src/
└── wiki/                       # Documentation
```

---

## Building the System

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd AdvancedSystemProgramming
```

### Step 2: Build All Docker Images

```bash
docker-compose build
```

This builds:
- C++ storage server image (`drive-app`)
- Node.js web server image (`drive-web-server`)
- React frontend image (`drive-frontend`)
- Pulls MongoDB image from Docker Hub

![Docker Build Output](screenshots/docker-build.png)
*Screenshot: Docker Compose build output showing successful image creation*

---

## Running the Application

### Start All Services

```bash
docker-compose up
```

For background mode: `docker-compose up -d`

### Service Startup Order

Docker Compose manages dependencies automatically:

1. **MongoDB** (Port 27017) - Database initialization
2. **C++ Storage Server** (Port 8080) - File storage backend
3. **Web Server** (Port 3000) - API backend
4. **React Frontend** (Port 3001) - Web interface

![Docker Services Running](screenshots/docker-running.png)
*Screenshot: Docker Compose up output showing all services running*

### Check Service Health

```bash
docker-compose ps
```

All containers should show `STATUS: Up`.

---

## Verification Steps

### 1. Verify C++ Storage Server

Check container logs:
```bash
docker logs drive_server_container
```

Expected: "Server running on port 8080", "ThreadPool initialized with 10 workers"

![C++ Server Logs](screenshots/cpp-server-logs.png)
*Screenshot: C++ server logs showing successful initialization*

### 2. Verify Web Server API

Open browser or use curl to test:
```bash
curl http://localhost:3000/api/users
```

Expected: `{"message": "Unauthorized"}` (no auth token provided)

### 3. Verify MongoDB Connection

```bash
docker exec -it drive_mongo_container mongosh
```

Inside shell: `show dbs` should list databases.

### 4. Verify React Web Application

Open browser: `http://localhost:3001`

You should see the login page.

![Web Login Page](screenshots/web-login.png)
*Screenshot: Web application login page*

### 5. Test User Registration & Login

1. Click "Register" and create an account
2. Login with your credentials
3. Main dashboard should appear

![Web Dashboard](screenshots/web-dashboard.png)
*Screenshot: Main dashboard after successful login*

### 6. Test File Operations

- Create a folder using "+ New" → "Folder"
- Upload a file using "+ New" → "File Upload"
- Right-click a file to see context menu options

![File Operations](screenshots/web-file-operations.png)
*Screenshot: Context menu showing available file operations*

---

## Mobile Application Setup

The mobile application runs separately using Expo CLI (not in docker-compose).

### Step 1: Install Dependencies

```bash
cd react-native-client
npm install
```

### Step 2: Configure API Endpoint

Edit `src/config.js` and set your machine's local IP:
- **Windows**: Use `ipconfig | findstr IPv4`
- **macOS/Linux**: Use `ifconfig | grep inet`

**Important**: Use your local IP (e.g., `192.168.1.100`), NOT `localhost`

### Step 3: Start Expo Development Server

```bash
npx expo start
```

![Expo CLI Output](screenshots/expo-start.png)
*Screenshot: Expo CLI output with QR code*

### Step 4: Run on Device/Emulator

| Option | Instructions |
|--------|-------------|
| **Physical Device** | Install Expo Go app, scan QR code |
| **Android Emulator** | Press `a` in Expo CLI |
| **iOS Simulator** | Press `i` in Expo CLI (macOS only) |

![Mobile App Login](screenshots/mobile-login.png)
*Screenshot: Mobile app login screen*

### Step 5: Test Mobile App

1. Login with same credentials as web
2. Navigate using bottom tabs (Home, My Drive, Shared, Starred)
3. Long-press a file to open action sheet

![Mobile Home Screen](screenshots/mobile-home.png)
*Screenshot: Mobile app home screen showing files*

---

## Troubleshooting

### Containers Fail to Start
- **Check port availability**: Ensure ports 3000, 3001, 8080, 27017 are free
- **Reset Docker**: `docker-compose down -v` then `docker-compose up --build`

### Web App Shows "Cannot Connect to Server"
- Check web server logs: `docker logs drive_web_server_container`
- Restart: `docker-compose restart web-server`

### C++ Server Connection Refused
- Check logs for errors: `docker logs drive_server_container`
- Restart: `docker-compose restart server`

### MongoDB Connection Failed
- Restart MongoDB: `docker-compose restart mongo`

### Mobile App Cannot Connect to API
- Verify `API_BASE_URL` uses local IP (not localhost)
- Ensure mobile device is on same WiFi network
- Check firewall allows port 3000

### File Upload Fails
- Check C++ server logs for errors
- Verify storage volume permissions

---

## Stopping and Cleanup

### Stop All Services
```bash
docker-compose down
```

### Stop and Remove All Data
```bash
docker-compose down -v
```

### Remove Images
```bash
docker rmi drive-app drive-web-server drive-frontend
```

---

## Running Tests

```bash
docker-compose run tests
```

![Test Results](screenshots/test-results.png)
*Screenshot: Test execution output showing all tests passing*

---

**Last Updated**: January 2026
**Tested On**: Docker 24.0, Windows 11, macOS Ventura, Ubuntu 22.04
