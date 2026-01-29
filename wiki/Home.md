# Google Drive Clone - Project Documentation

## Project Abstract

A **full-stack cloud storage system** inspired by Google Drive. The system enables file upload, download, sharing, search, and collaborative access control across web and mobile interfaces.

Built as part of an Advanced System Programming course (Exercise 5), combining low-level C++ performance optimization with high-level web technologies.

### Key Capabilities

- **Multi-User File Management**: Create, upload, edit, delete, and organize files with folder hierarchies
- **Collaboration**: Share files with granular permissions (view/edit)
- **Cross-Platform**: React web application and React Native mobile client
- **Advanced Search**: Real-time file search with metadata filtering
- **Smart Storage**: C++ backend with RLE compression and thread pool for concurrent operations
- **RESTful API**: Stateless design with JWT authentication

---

## System Architecture

The system follows a **three-tier architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT TIER                                  │
├─────────────────────────────┬───────────────────────────────────────┤
│   Web Application           │   Mobile Application                  │
│   (React - Port 3001)       │   (React Native - Expo)               │
│   - Sidebar Navigation      │   - Drawer Navigation                 │
│   - Grid/List Views         │   - Bottom Tab Navigation             │
│   - Context Menus           │   - Touch Gestures                    │
│   - Drag & Drop             │   - Action Sheets                     │
└──────────────┬──────────────┴───────────────┬───────────────────────┘
               │                              │
               │         HTTPS/REST           │
               └──────────────┬───────────────┘
                              │
┌─────────────────────────────▼─────────────────────────────┐
│                    APPLICATION TIER                        │
│              Web Server (Node.js/Express)                  │
│                   Port 3000                                │
├────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐  │
│  │   Router     │→ │ Controllers  │→ │  Middleware     │  │
│  │  (Express)   │  │ - Folder     │  │  - JWT Auth     │  │
│  │              │  │ - User       │  │  - Authorizer   │  │
│  │              │  │ - Permission │  │                 │  │
│  │              │  │ - Search     │  │                 │  │
│  └──────────────┘  └──────┬───────┘  └─────────────────┘  │
│                           │                                │
│                  ┌────────▼────────┐                       │
│                  │  Models/Schema  │                       │
│                  │  - User         │                       │
│                  │  - FileInfo     │                       │
│                  │  - Permission   │                       │
│                  │  - WebClient    │                       │
│                  └────────┬────────┘                       │
└───────────────────────────┼────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        │ MongoDB           │ TCP Socket        │
┌───────▼──────────┐  ┌─────▼──────────────────────────────┐
│   DATA TIER      │  │     STORAGE TIER                   │
│   (Port 27017)   │  │  C++ File Server (Port 8080)       │
├──────────────────┤  ├────────────────────────────────────┤
│ Collections:     │  │  ┌──────────────────────────────┐  │
│  - users         │  │  │  Server.cpp                  │  │
│  - fileinfos     │  │  │  - TCP Socket Listener       │  │
│  - permissions   │  │  │  - Client Connection Handler │  │
│                  │  │  └──────────┬───────────────────┘  │
│ Stores:          │  │             │                      │
│  - User creds    │  │  ┌──────────▼───────────────────┐  │
│  - File metadata │  │  │  ThreadPool Executor         │  │
│  - Permissions   │  │  │  - Concurrent Request Queue  │  │
│  - Relationships │  │  │  - Worker Threads (N=10)     │  │
│                  │  │  └──────────┬───────────────────┘  │
│                  │  │             │                      │
│                  │  │  ┌──────────▼───────────────────┐  │
│                  │  │  │  FolderManager               │  │
│                  │  │  │  - POST: Create/Update File  │  │
│                  │  │  │  - GET: Retrieve File        │  │
│                  │  │  │  - DELETE: Remove File       │  │
│                  │  │  │  - RLE Compression           │  │
│                  │  │  └──────────┬───────────────────┘  │
│                  │  │             │                      │
│                  │  │  ┌──────────▼───────────────────┐  │
│                  │  │  │  Physical File Storage       │  │
│                  │  │  │  /usr/src/file_storage/      │  │
│                  │  │  │  (Docker Volume: realStorage)│  │
│                  │  │  └──────────────────────────────┘  │
└──────────────────┘  └─────────────────────────────────────┘
```

![Architecture Diagram](screenshots/architecture-diagram.png)
*Add visual system architecture diagram*

### Data Flow: File Upload

1. **Client** → User uploads file via React/React Native UI
2. **Web Server** → Receives data, validates JWT token
3. **Controller** → Sanitizes filename, base64 encodes content
4. **WebClient** → TCP connection to C++ server, sends `POST <filename> <content>`
5. **C++ Server** → ThreadPool assigns worker, FolderManager writes to disk with RLE compression
6. **Response** → C++ returns `201 Created`, Web Server saves metadata to MongoDB
7. **Client** → UI updates with new file entry

---

## Technology Stack

### Frontend
| Platform | Technologies |
|----------|-------------|
| **Web** | React 18, React Router v6, CSS3, Material Icons |
| **Mobile** | React Native, Expo SDK, React Navigation v6 |

### Backend
| Component | Technologies |
|-----------|-------------|
| **Web Server** | Node.js 18+, Express.js 4.x, MongoDB 6.x, Mongoose, JWT |
| **Storage Server** | C++11, POSIX Sockets, Custom ThreadPool, RLE Compression |

### Infrastructure
- **Docker**: Multi-stage builds for optimized images
- **Docker Compose**: Orchestrates 5 services (web-server, frontend, server, mongo, tests)
- **CMake**: C++ build configuration with GoogleTest integration

---

## Project Evolution

| Exercise | Features Added |
|----------|---------------|
| **Exercise 3** | Node.js Web Server, MongoDB, JWT auth, RESTful API |
| **Exercise 4** | React frontend, Google Drive UI, client-side routing |
| **Exercise 5** | React Native mobile, C++ storage server, ThreadPool, RLE compression, Docker |

---

## Documentation Index

| Document | Description |
|----------|-------------|
| [Installation Guide](Installation_and_Run.md) | Setup instructions and verification |
| [User Guide](User_Guide.md) | End-user manual for web and mobile |
| [API Reference](API_Routes.md) | REST endpoint documentation |
| [Server Internals](Server_Internals.md) | Backend architecture and database schema |
| [Mobile Architecture](Mobile_Architecture.md) | React Native app structure |
| [Storage Protocol](Storage_Protocol.md) | TCP protocol with C++ server |

---

## Key Achievements

- Full-Stack Integration: C++, Node.js, React, React Native
- Production-Ready: Dockerized deployment with scalable architecture
- Multi-Platform: Unified backend serving web and mobile clients
- Performance Optimized: Thread pool and compression
- Secure: JWT authentication with role-based access control

---

**Last Updated**: January 2026
**Version**: 5.0 (Exercise 5 - Multi-Platform Release)
