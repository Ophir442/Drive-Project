# Storage Protocol - TCP Communication

Documentation of the custom TCP protocol used for communication between the Node.js web server and the C++ storage server.

---

## Protocol Overview

| Property | Value |
|----------|-------|
| **Transport** | TCP (Transmission Control Protocol) |
| **Port** | 8080 |
| **Connection Type** | Persistent (reused across requests) |
| **Message Format** | Text-based with Base64 for binary content |
| **Character Encoding** | UTF-8 |
| **Command Delimiter** | Newline (`\n`) |
| **Header Size** | 8 bytes (fixed) |

### Design Principles
1. **Simplicity**: Text-based commands for easy debugging
2. **Binary Support**: Base64 encoding handles any file type
3. **Reliability**: TCP ensures ordered, error-checked delivery
4. **Stateless**: Each request is independent
5. **Thread-Safe**: ThreadPool handles concurrent connections

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      Node.js Web Server                          │
│                        (Port 3000)                               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  WebClient (models/webClient.js)                         │   │
│  │  - TCP Socket Client                                     │   │
│  │  - Request Queue (sequential processing)                 │   │
│  │  - Persistent Connection                                 │   │
│  └───────────────────────┬──────────────────────────────────┘   │
└──────────────────────────┼───────────────────────────────────────┘
                           │ TCP Socket (Port 8080)
┌──────────────────────────▼───────────────────────────────────────┐
│                      C++ Storage Server                          │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  Server.cpp - TCP Socket Listener                       │    │
│  └────────────┬────────────────────────────────────────────┘    │
│               ▼                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  ThreadPool Executor                                    │    │
│  │  - Worker Threads (N=10)                                │    │
│  │  - SafeQueue (thread-safe job queue)                    │    │
│  └────────────┬────────────────────────────────────────────┘    │
│               ▼                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  App.cpp (Command Processor)                            │    │
│  │  - Command Parser + Dispatcher                          │    │
│  │  - CSIO (Client Socket I/O)                             │    │
│  └────────────┬────────────────────────────────────────────┘    │
│               ▼                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  FolderManager                                          │    │
│  │  - Thread-Safe (shared_mutex)                           │    │
│  │  - Logical ↔ Physical name mapping                      │    │
│  └────────────┬────────────────────────────────────────────┘    │
│               ▼                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  Physical File Storage: /usr/src/file_storage/          │    │
│  └─────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
```

### Connection Lifecycle

1. **Server Startup**: Create TCP socket → Bind to port 8080 → Listen → Initialize ThreadPool
2. **Client Connection**: WebClient connects, connection persists across requests
3. **Request Processing**: Command sent → ThreadPool assigns worker → Execute → Send response
4. **Termination**: Socket closed when server shuts down or connection lost

---

## Message Format

### Request Format
```
<COMMAND> <ARGUMENT1> <ARGUMENT2>\n
```

- Commands are **space-delimited**
- Newline (`\n`) marks end of request
- Commands are **case-insensitive**
- Minimum: command + at least one argument

### Response Format
```
<8-BYTE HEADER><BODY>
```

**Header**: Body length in bytes, right-padded with spaces to 8 characters
**Body**: Status code and message (variable length)

**Example**: `11      201 Created`
- Header: `"11      "` (11 = body length)
- Body: `"201 Created"` (11 bytes)

---

## Commands

### POST - Create/Update File

**Syntax**: `POST <storageFileName> <base64Content>\n`

**Parameters**:
- `storageFileName`: Unique identifier (e.g., `{userID}_{timestamp}_{name}`)
- `base64Content`: Base64-encoded file content

**Processing Flow**:
1. Receive command
2. Decode Base64 content
3. Apply RLE compression (optional)
4. Write to physical storage via FolderManager
5. Return response

**Responses**: `201 Created` | `400 File Already Exists`

### GET - Retrieve File

**Syntax**: `GET <storageFileName>\n`

**Processing Flow**:
1. Receive command
2. FolderManager reads file from disk
3. Decompress (if RLE-compressed)
4. Encode content to Base64
5. Return with content

**Success Response**:
```
<LENGTH> 200 Success
<base64Content>
```

**Error Response**: `404 File Not Found`

### DELETE - Remove File

**Syntax**: `DELETE <storageFileName>\n`

**Processing Flow**:
1. Receive command
2. FolderManager deletes physical file
3. Remove from logical name mapping
4. Return response

**Responses**: `200 Deleted` | `404 File Not Found`

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success / Deleted |
| 201 | Created |
| 400 | Bad Request (invalid format) |
| 404 | File Not Found |
| 409 | Conflict (file already exists) |
| 500 | Internal Server Error |

---

## C++ Server Components

### Server.cpp
- Creates TCP socket using POSIX sockets (`AF_INET`, `SOCK_STREAM`)
- Binds to `0.0.0.0:8080` (all interfaces)
- Listens with `SOMAXCONN` backlog
- Accepts clients in infinite loop, dispatches to ThreadPool

### ThreadPool
- Manages pool of worker threads (default: 10)
- Uses SafeQueue for thread-safe job distribution
- Each client connection runs in separate thread
- Workers loop: pop job → execute → delete → repeat

### App.cpp (Command Processor)
- Parses incoming commands (split by space)
- Maps command name to handler (post→AddCommand, get→GetCommand, delete→DeleteCommand)
- Formats and sends response via CSIO

### CSIO (Client Socket I/O)
- Reads commands from socket until newline
- Writes responses with 8-byte length header
- Handles chunked sending for large responses

### FolderManager
- Thread-safe file operations using `shared_mutex`
  - **Read operations**: Shared lock (multiple readers allowed)
  - **Write operations**: Unique lock (exclusive access)
- Maps logical filenames to physical names
- Storage directory: `/usr/src/file_storage/`

---

## Node.js Client (WebClient)

### Request Queue Pattern

**Problem**: Concurrent TCP requests could mix up responses

**Solution**: Sequential queue processing
1. Request added to queue with Promise
2. If not already processing, start processing
3. Send command via TCP socket
4. Wait for response (parse header → read body)
5. Resolve Promise with response
6. Process next request in queue

**Benefits**:
- Prevents response mixing
- Maintains request-response pairing
- Handles connection errors gracefully

### Connection Management
- Persistent connection (reused across requests)
- Auto-reconnect on connection loss
- Error handling with Promise rejection

---

## Concurrency

### ThreadPool
Multiple worker threads handle concurrent client connections. Each connection gets its own `App` instance.

### FolderManager Thread Safety
- **Shared Lock**: Multiple threads can read simultaneously
- **Unique Lock**: Only one thread can write at a time
- Prevents race conditions and data corruption

---

## Performance

**Optimizations**:
- Persistent connection avoids TCP handshake overhead
- ThreadPool amortizes thread creation cost
- Reader-writer lock allows concurrent file reads
- Binary content as Base64 avoids encoding issues

**Bottlenecks**:
| Component | Limitation | Mitigation |
|-----------|-----------|------------|
| Disk I/O | File read/write speed | Use SSD |
| Base64 | 33% size overhead | Acceptable for typical files |
| Request Queue | Sequential per connection | Multiple connections if needed |
| ThreadPool | Limited workers | Increase pool size |

---

## Security Notes

This implementation is for development/educational purposes:
- No TLS encryption (data in plaintext)
- No authentication at storage layer
- Relies on web server for access control

**Production recommendations**: Add TLS, validate filenames, implement authentication tokens.

---

**Last Updated**: January 2026
**Protocol Version**: 1.0
**C++ Standard**: C++11
