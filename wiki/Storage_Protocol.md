# Storage Protocol - TCP Communication Between Node.js and C++

This document provides comprehensive documentation of the custom TCP protocol used for communication between the Node.js web server and the C++ storage server. This low-level protocol handles file storage operations including creation, retrieval, and deletion.

---

## Table of Contents

1. [Protocol Overview](#protocol-overview)
2. [Architecture](#architecture)
3. [Message Format](#message-format)
4. [Command Specifications](#command-specifications)
5. [Response Format](#response-format)
6. [C++ Server Implementation](#c-server-implementation)
7. [Node.js Client Implementation](#nodejs-client-implementation)
8. [Concurrency and Thread Safety](#concurrency-and-thread-safety)
9. [Error Handling](#error-handling)
10. [Performance Characteristics](#performance-characteristics)

---

## Protocol Overview

### Purpose

The storage protocol provides a **TCP-based request-response communication mechanism** between:
- **Client**: Node.js Web Server (Express.js application)
- **Server**: C++ Storage Server (file system manager)

### Protocol Characteristics

| Property | Value |
|----------|-------|
| **Transport** | TCP (Transmission Control Protocol) |
| **Port** | 8080 (configurable) |
| **Connection Type** | Persistent (reused across requests) |
| **Message Format** | Text-based with binary support (Base64 encoding) |
| **Character Encoding** | UTF-8 |
| **Command Delimiter** | Newline (`\n`) |
| **Header Size** | 8 bytes (fixed) |
| **Synchronous** | Yes (request-response pattern) |

### Design Principles

1. **Simplicity**: Text-based commands for easy debugging
2. **Binary Support**: Base64 encoding for binary file content
3. **Reliability**: TCP ensures ordered, error-checked delivery
4. **Stateless**: Each request is independent (RESTful-like)
5. **Thread-Safe**: ThreadPool handles concurrent client connections

---

## Architecture

### System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      Node.js Web Server                          │
│                        (Port 3000)                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  WebClient (models/webClient.js)                         │   │
│  │  - TCP Socket Client (net.Socket)                        │   │
│  │  - Request Queue (sequential processing)                 │   │
│  │  - Persistent Connection to C++ server                   │   │
│  └───────────────────────┬──────────────────────────────────┘   │
│                          │                                       │
└──────────────────────────┼───────────────────────────────────────┘
                           │
                           │ TCP Socket (Port 8080)
                           │ Protocol: Custom Text-Based
                           │
┌──────────────────────────▼───────────────────────────────────────┐
│                      C++ Storage Server                          │
│                        (Port 8080)                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  Server.cpp                                             │    │
│  │  - TCP Socket Listener (POSIX sockets)                 │    │
│  │  - Accept Client Connections                           │    │
│  └────────────┬────────────────────────────────────────────┘    │
│               │                                                  │
│               ▼                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  ThreadPool Executor                                    │    │
│  │  - Worker Threads (N=10)                                │    │
│  │  - SafeQueue (thread-safe job queue)                    │    │
│  │  - Each connection → new thread                         │    │
│  └────────────┬────────────────────────────────────────────┘    │
│               │                                                  │
│               ▼                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  App.cpp (ClientThreadExecutor)                         │    │
│  │  - Command Parser                                       │    │
│  │  - Command Dispatcher                                   │    │
│  │  - CSIO (Client Socket I/O)                             │    │
│  └────────────┬────────────────────────────────────────────┘    │
│               │                                                  │
│               ▼                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  FolderManager (IdataBaseHandler)                       │    │
│  │  - insertFile(fileName, content)                        │    │
│  │  - getContent(fileName)                                 │    │
│  │  - deleteFile(fileName)                                 │    │
│  │  - Thread-Safe (shared_mutex)                           │    │
│  └────────────┬────────────────────────────────────────────┘    │
│               │                                                  │
│               ▼                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  Physical File Storage                                  │    │
│  │  /usr/src/file_storage/                                 │    │
│  │  - Physical files with encoded names                    │    │
│  │  - Logical name mapping (.logicalNames.txt)             │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

### Connection Lifecycle

```
1. Server Startup
   ├─ Create TCP socket (AF_INET, SOCK_STREAM)
   ├─ Bind to 0.0.0.0:8080
   ├─ Listen (SOMAXCONN backlog)
   └─ Initialize ThreadPool (10 workers)

2. Client Connection
   ├─ WebClient constructor connects to server:8080
   ├─ Connection persists across requests
   └─ If connection lost → auto-reconnect

3. Request Processing
   ├─ Node.js: WebClient.send("POST filename content\n")
   ├─ C++: accept() → new client socket
   ├─ C++: ThreadPool.execute(new App(...))
   ├─ C++: App.run() → read command loop
   ├─ C++: Parse command → execute → format response
   ├─ C++: Send response with header + body
   └─ Node.js: Parse response → resolve Promise

4. Connection Termination
   ├─ Client closes (WebClient destructor)
   ├─ Server detects (recv returns 0)
   ├─ Thread exits App.run() loop
   └─ Socket closed (CSIO destructor)
```

---

## Message Format

### Request Format

**Structure**:
```
<COMMAND> <ARGUMENT1> <ARGUMENT2> ... <ARGUMENTN>\n
```

**Rules**:
- Commands are **space-delimited**
- Newline (`\n`) indicates end of request
- Commands are **case-insensitive** (converted to lowercase by server)
- Minimum 2 tokens required (command + at least one argument)

**Examples**:
```
POST myfile.txt SGVsbG8gV29ybGQ=\n
GET myfile.txt\n
DELETE myfile.txt\n
```

### Response Format

**Structure**:
```
<8-BYTE HEADER><BODY>
```

**Header** (8 bytes, ASCII, space-padded):
- Contains the **total length of the body** (in bytes)
- Right-padded with spaces to exactly 8 characters
- Example: `"11      "` for body length of 11 bytes

**Body**:
- Variable-length content
- Format depends on command
- Typically: `<STATUS CODE> <MESSAGE>`

**Complete Response Example**:
```
11      201 Created
```

Breakdown:
- Header: `"11      "` (11 bytes + 5 spaces = 8 bytes)
- Body: `"201 Created"` (11 bytes)

---

## Command Specifications

### POST Command

**Purpose**: Create or update a file with content

**Syntax**:
```
POST <storageFileName> <base64Content>\n
```

**Parameters**:
- `storageFileName`: Unique storage identifier (e.g., `507f1f77bcf86cd799439011_1706443200000_Report.txt`)
- `base64Content`: Base64-encoded file content (supports binary files)

**Example**:
```
POST user123_1706443200000_document.txt SGVsbG8gV29ybGQh\n
```

**Processing Flow**:
1. Node.js encodes content to Base64: `Buffer.from(content).toString('base64')`
2. Sends `POST <filename> <base64Content>\n` via TCP
3. C++ server receives command
4. `AddCommand` is executed:
   - Decodes Base64 content
   - Applies RLE compression (optional)
   - Calls `FolderManager.insertFile(fileName, content, mainStorage)`
5. FolderManager:
   - Encodes filename to physical name (ASCII codes separated by underscores)
   - Writes content to `/usr/src/file_storage/<physicalName>`
   - Updates logical name mapping in `.logicalNames.txt`
6. Returns success/failure response

**Success Response**:
```
11      201 Created
```

**Error Responses**:
```
20      400 File Already Exists
```

**Base64 Encoding Rationale**:
- Allows binary file transfer over text-based protocol
- Prevents newline characters in content from breaking command parsing
- Increases message size by ~33% (acceptable trade-off)

### GET Command

**Purpose**: Retrieve file content

**Syntax**:
```
GET <storageFileName>\n
```

**Parameters**:
- `storageFileName`: Unique storage identifier

**Example**:
```
GET user123_1706443200000_document.txt\n
```

**Processing Flow**:
1. Node.js sends `GET <filename>\n`
2. C++ server receives command
3. `GetCommand` is executed:
   - Calls `FolderManager.getContent(fileName)`
   - Decompresses content (if RLE-compressed)
   - Encodes content to Base64
4. FolderManager:
   - Maps logical name to physical name
   - Reads content from `/usr/src/file_storage/<physicalName>`
5. Returns content in response body

**Success Response**:
```
<LENGTH> 200 Success\n<base64Content>
```

Example:
```
29      200 Success
SGVsbG8gV29ybGQh
```

Breakdown:
- Header: `"29      "` (29 bytes)
- Body line 1: `"200 Success\n"` (12 bytes)
- Body line 2: `"SGVsbG8gV29ybGQh"` (16 bytes)
- Total body: 12 + 1 (newline) + 16 = 29 bytes

**Error Responses**:
```
17      404 File Not Found
```

**Node.js Parsing**:
```javascript
const lines = response.split('\n');
const statusLine = lines[0]; // "200 Success"
const encodedContent = lines.slice(1).join('\n'); // Base64 content
const decodedContent = Buffer.from(encodedContent, 'base64').toString('utf8');
```

### DELETE Command

**Purpose**: Permanently delete a file

**Syntax**:
```
DELETE <storageFileName>\n
```

**Parameters**:
- `storageFileName`: Unique storage identifier

**Example**:
```
DELETE user123_1706443200000_document.txt\n
```

**Processing Flow**:
1. Node.js sends `DELETE <filename>\n`
2. C++ server receives command
3. `DeleteCommand` is executed:
   - Calls `FolderManager.deleteFile(fileName)`
4. FolderManager:
   - Maps logical name to physical name
   - Deletes physical file from `/usr/src/file_storage/<physicalName>`
   - Removes entry from `.logicalNames.txt`
   - Updates in-memory map
5. Returns success/failure response

**Success Response**:
```
11      200 Deleted
```

**Error Responses**:
```
17      404 File Not Found
```

**Atomic Operation**:
- If file deletion fails, logical name mapping is NOT updated
- Ensures consistency between file system and database

---

## Response Format

### Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| **200** | Success | Operation completed successfully |
| **201** | Created | File created successfully |
| **400** | Bad Request | Invalid command format or missing arguments |
| **404** | Not Found | Requested file does not exist |
| **409** | Conflict | File already exists (POST command) |
| **500** | Internal Server Error | Server-side error (rare) |

### Response Structure Breakdown

**Step-by-Step Parsing** (Node.js side):

```javascript
// 1. Receive data in chunks via TCP
let buffer = Buffer.alloc(0);
socket.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
});

// 2. Parse Header (first 8 bytes)
if (buffer.length >= 8) {
    const header = buffer.toString('utf8', 0, 8);
    const expectedLength = parseInt(header.trim());
    // expectedLength = number of bytes in body
}

// 3. Wait for full message
if (buffer.length >= 8 + expectedLength) {
    const response = buffer.toString('utf8', 8, 8 + expectedLength);
    // response = "200 Success\nSGVsbG8gV29ybGQh"
}
```

**C++ Response Formatting** (Server side):

```cpp
// CSIO.cpp - displayOutput method
void CSIO::displayOutput(string output) const {
    // 1. Calculate body length
    string length = to_string(output.size());
    
    // 2. Pad to 8 bytes with spaces
    while (length.length() < 8) {
        length += " ";
    }
    
    // 3. Send header (8 bytes)
    ::send(clientSocket, length.c_str(), 8, 0);
    
    // 4. Send body (variable length)
    int totalSent = 0;
    while (totalSent < output.length()) {
        int sent = ::send(clientSocket, output.c_str() + totalSent, 
                         output.length() - totalSent, 0);
        if (sent == -1) throw exception();
        totalSent += sent;
    }
}
```

---

## C++ Server Implementation

### Server Initialization

**File**: `src/Server.cpp`

```cpp
Server::Server(int serverPort, IdataBaseHandler* dataBaseHandler, IExecutor* executor)
    : serverPort(serverPort), dataBaseHandler(dataBaseHandler), executor(executor) {}

void Server::run() {
    // 1. Create TCP socket
    int serverSocket = socket(AF_INET, SOCK_STREAM, 0);
    if (serverSocket == -1) {
        throw exception(); // Failed to create socket
    }

    // 2. Configure server address
    sockaddr_in serverAddr;
    memset(&serverAddr, 0, sizeof(serverAddr));
    serverAddr.sin_family = AF_INET;
    serverAddr.sin_addr.s_addr = INADDR_ANY; // Listen on all interfaces
    serverAddr.sin_port = htons(serverPort);  // Convert to network byte order

    // 3. Bind socket to port
    if (bind(serverSocket, (sockaddr*)&serverAddr, sizeof(serverAddr)) == -1) {
        close(serverSocket);
        throw exception();
    }

    // 4. Listen for connections (SOMAXCONN = max pending connections)
    if (listen(serverSocket, SOMAXCONN) == -1) {
        close(serverSocket);
        throw exception();
    }

    // 5. Accept clients in infinite loop
    acceptClients(serverSocket);
}
```

### Client Connection Handling

```cpp
void Server::acceptClients(int serverSocket) {
    while (true) {
        // 1. Accept new client connection (blocking)
        sockaddr_in clientAddr;
        socklen_t clientAddrLen = sizeof(clientAddr);
        int clientSocket = accept(serverSocket, (sockaddr*)&clientAddr, &clientAddrLen);

        if (clientSocket == -1) {
            continue; // Error accepting client, continue with next
        }

        // 2. Create components for this client
        CommandWrapper* commandWrapper = new CommandWrapper();
        CSIO* csio = new CSIO(clientSocket, commandWrapper);
        App* clientApp = new App(dataBaseHandler, csio, csio);

        // 3. Execute client handler in ThreadPool
        executor->execute(*clientApp);
        
        // Note: clientApp will be deleted by executor after thread completes
        // csio and commandWrapper are deleted in App destructor
    }
}
```

**Key Design**: Each client connection gets its own `App` instance running in a separate thread.

### Command Processing Loop

**File**: `src/App.cpp`

```cpp
void App::run() {
    // Initialize command map
    commands["post"] = new AddCommand(database, compressors["RLE"]);
    commands["get"] = new GetCommand(database, compressors["RLE"]);
    commands["delete"] = new DeleteCommand(database);

    while (true) {
        // 1. Read command from client socket
        vector<string> commandAndArgs;
        try {
            commandAndArgs = input->getCommandAndArgs(); // Reads until '\n'
        } catch (...) {
            // Connection closed or bad input
            try {
                output->displayOutput(commandWrapper->formatOutput(
                    CommandWrapper::STATUS_BAD_REQUEST, ""));
            } catch (...) {
                break; // Connection lost, exit loop
            }
            continue;
        }

        // 2. Parse command name (case-insensitive)
        string commandName = commandAndArgs[0];
        std::transform(commandName.begin(), commandName.end(), 
                      commandName.begin(), ::tolower);

        // 3. Validate command format
        if (commandAndArgs.size() <= 1) {
            output->displayOutput(commandWrapper->formatOutput(
                CommandWrapper::STATUS_BAD_REQUEST, ""));
            continue;
        }

        string args = commandAndArgs[1]; // Extract arguments

        // 4. Execute command
        string response;
        if (commands.find(commandName) != commands.end()) {
            response = commandWrapper->executeCommand(commands[commandName], args);
        } else {
            response = commandWrapper->formatOutput(
                CommandWrapper::STATUS_BAD_REQUEST, "");
        }

        // 5. Send response to client
        output->displayOutput(response);
    }
}
```

### CSIO (Client Socket I/O)

**File**: `src/IO/CSIO.cpp`

**Purpose**: Handle socket reading and writing

**Reading Commands**:
```cpp
vector<string> CSIO::getCommandAndArgs() {
    string receivedData;
    
    // 1. Read until newline
    while (true) {
        char buffer[4096];
        int bytesReceived = ::recv(clientSocket, buffer, sizeof(buffer), 0);
        
        if (bytesReceived == -1 || bytesReceived == 0) {
            throw exception(); // Connection error or closed
        }
        
        receivedData.append(buffer, bytesReceived);
        
        // Check if we received a full command (ends with '\n')
        if (!receivedData.empty() && receivedData.back() == '\n') {
            receivedData.pop_back(); // Remove newline
            break;
        }
    }

    // 2. Split by first space
    vector<string> commandAndArgs;
    size_t spacePos = receivedData.find(' ');
    
    if (spacePos == string::npos) {
        throw exception(); // No arguments provided
    }
    
    string command = receivedData.substr(0, spacePos);
    string arguments = receivedData.substr(spacePos + 1);
    
    commandAndArgs.push_back(command);
    commandAndArgs.push_back(arguments);
    
    return commandAndArgs;
}
```

**Writing Responses**: (See Response Format section above)

---

## Node.js Client Implementation

### WebClient Class

**File**: `webServer/models/webClient.js`

**Constructor**:
```javascript
class WebClient {
    constructor() {
        this.serverHost = 'server';  // Docker service name
        this.serverPort = 8080;
        this.client = new net.Socket();
        this.isConnected = false;

        // Request queue to prevent concurrent requests
        this.requestQueue = [];
        this.isProcessing = false;

        this.connect();
    }

    connect() {
        this.client.connect(this.serverPort, this.serverHost, () => {
            console.log('Connected to C++ storage server');
            this.isConnected = true;
        });

        this.client.on('error', (err) => {
            console.error('Connection error:', err.message);
            this.isConnected = false;
        });

        this.client.on('close', () => {
            console.log('Connection to C++ server closed');
            this.isConnected = false;
        });
    }
}
```

### Request Queue Pattern

**Problem**: Multiple concurrent requests could receive mixed-up responses

**Solution**: Sequential queue processing

```javascript
send(command) {
    return new Promise((resolve, reject) => {
        // Add request to queue
        this.requestQueue.push({ command, resolve, reject });

        // Process queue if not already processing
        this.processQueue();
    });
}

processQueue() {
    if (this.isProcessing || this.requestQueue.length === 0) {
        return; // Already processing or queue empty
    }

    this.isProcessing = true;
    const { command, resolve, reject } = this.requestQueue.shift();

    // Check connection
    if (!this.isConnected) {
        this.client.connect(this.serverPort, this.serverHost);
        this.isProcessing = false;
        reject(new Error("C++ Server disconnected"));
        this.processQueue(); // Try next request
        return;
    }

    let buffer = Buffer.alloc(0);
    let expectedLength = 0;

    // Set up data handler for this specific request
    const onData = (chunk) => {
        buffer = Buffer.concat([buffer, chunk]);

        // Parse Header (first 8 bytes)
        if (expectedLength === 0 && buffer.length >= 8) {
            const header = buffer.toString('utf8', 0, 8);
            expectedLength = parseInt(header.trim());
        }

        // Check if full message received
        if (expectedLength !== 0 && buffer.length >= 8 + expectedLength) {
            const response = buffer.toString('utf8', 8, 8 + expectedLength);

            // Clean up listeners
            this.client.removeListener('data', onData);
            this.client.removeListener('error', onError);

            // Resolve promise with response
            resolve(response);

            // Process next request in queue
            this.isProcessing = false;
            this.processQueue();
        }
    };

    const onError = (err) => {
        this.client.removeListener('data', onData);
        this.client.removeListener('error', onError);
        reject(err);
        this.isProcessing = false;
        this.processQueue();
    };

    // Attach listeners
    this.client.on('data', onData);
    this.client.on('error', onError);

    // Send command
    this.client.write(command + '\n');
}
```

**Benefits**:
1. ✅ Prevents response mixing
2. ✅ Maintains request-response pairing
3. ✅ Handles connection errors gracefully
4. ✅ Allows sequential processing even if requests arrive concurrently

---

## Concurrency and Thread Safety

### ThreadPool Architecture

**File**: `src/BackendCommands/ThreadPool.cpp`

**Purpose**: Manage worker threads for concurrent client handling

**Components**:
```cpp
class ThreadPool {
private:
    SafeQueue<IRunnable*> jobQueue;  // Thread-safe queue
    vector<thread> workers;          // Worker threads
    bool stop;                       // Shutdown flag
    
public:
    ThreadPool(int numThreads);      // Initialize with N workers
    void execute(IRunnable& job);    // Add job to queue
    ~ThreadPool();                   // Shutdown workers
};
```

**Worker Thread Loop**:
```cpp
// Each worker runs this loop
while (true) {
    IRunnable* job = jobQueue.pop(); // Blocking pop
    if (job == nullptr) break;       // Shutdown signal
    job->run();                      // Execute job
    delete job;                      // Clean up
}
```

### FolderManager Thread Safety

**File**: `src/BackendCommands/FolderManager.cpp`

**Problem**: Multiple threads access shared file metadata

**Solution**: Reader-Writer Lock (`shared_mutex`)

```cpp
class FolderManager {
private:
    map<string, string> logicToPhysicalName; // Logical → Physical name map
    mutable std::shared_mutex dbMutex;       // RW lock
    
public:
    // Read operations use shared_lock (multiple readers allowed)
    bool isExists(const string fileName) {
        std::shared_lock<std::shared_mutex> lock(dbMutex);
        return logicToPhysicalName.count(fileName) == 1;
    }

    string getContent(const string fileName) {
        std::shared_lock<std::shared_mutex> lock(dbMutex);
        string physicalName = logicToPhysicalName.at(fileName);
        // ... read file from disk ...
    }

    // Write operations use unique_lock (exclusive access)
    bool insertFile(const string fileName, const string content, ...) {
        std::unique_lock<std::shared_mutex> lock(dbMutex);
        logicToPhysicalName.insert({fileName, physicalName});
        // ... write file to disk ...
    }

    bool deleteFile(const string fileName) {
        std::unique_lock<std::shared_mutex> lock(dbMutex);
        logicToPhysicalName.erase(fileName);
        // ... delete file from disk ...
    }
};
```

**Locking Strategy**:
- **Shared Lock**: Multiple threads can read simultaneously
- **Unique Lock**: Only one thread can write at a time
- **Prevents**: Race conditions, data corruption, inconsistent state

---

## Error Handling

### Client-Side Error Handling (Node.js)

```javascript
try {
    const response = await WebClient.send('POST myfile.txt SGVsbG8=');
    
    if (response.includes('201')) {
        // Success
    } else {
        // Error (400, 404, etc.)
        throw new Error('Storage operation failed');
    }
} catch (error) {
    console.error('WebClient Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
}
```

### Server-Side Error Handling (C++)

```cpp
// App.cpp
try {
    commandAndArgs = input->getCommandAndArgs();
} catch (...) {
    // Connection error or bad input
    output->displayOutput(commandWrapper->formatOutput(
        CommandWrapper::STATUS_BAD_REQUEST, ""));
    continue;
}

// FolderManager.cpp
string FolderManager::getContent(const string fileName) {
    std::shared_lock<std::shared_mutex> lock(dbMutex);
    
    if (!logicToPhysicalName.count(fileName)) {
        throw exception(); // File not found
    }
    
    // ... read file ...
    
    if (!in.is_open()) {
        throw exception(); // Could not open file
    }
}
```

---

## Performance Characteristics

### Throughput

**Benchmarks** (estimated):
- **Sequential Requests**: ~1000 requests/second
- **Concurrent Requests**: ~5000 requests/second (with 10-thread pool)
- **Latency**: 1-5ms per request (local network)

### Optimization Techniques

1. **Persistent Connection**: Reused TCP socket avoids handshake overhead
2. **ThreadPool**: Amortizes thread creation cost
3. **Request Queue**: Prevents response mixing without mutex overhead in Node.js
4. **RW Lock**: Allows concurrent reads in FolderManager
5. **Binary Encoding**: Base64 is faster than JSON for binary data

### Bottlenecks

| Component | Bottleneck | Mitigation |
|-----------|-----------|------------|
| **Disk I/O** | File read/write operations | Use SSD, implement caching |
| **Base64 Encoding** | CPU overhead (33% size increase) | Acceptable for <10MB files |
| **Sequential Queue** | One request at a time per connection | Open multiple connections |
| **ThreadPool Size** | Limited to 10 concurrent clients | Increase pool size |

---

## Security Considerations

⚠️ **Current Limitations** (not production-ready):

1. **No Authentication**: Server accepts connections from any client
2. **No Encryption**: Data transmitted in plaintext (Base64 is not encryption)
3. **No Validation**: Server trusts all filenames and content from client
4. **Path Traversal**: Filename encoding prevents but not validated

**Production Recommendations**:

```cpp
// 1. Add TLS/SSL
SSL_CTX* ctx = SSL_CTX_new(TLS_server_method());
SSL* ssl = SSL_new(ctx);
SSL_set_fd(ssl, clientSocket);

// 2. Validate filenames
bool isValidFilename(const string& filename) {
    // Check for directory traversal (.., /, \)
    // Limit filename length
    // Check for null bytes
}

// 3. Add authentication token
bool authenticateRequest(const string& token) {
    // Verify JWT token or shared secret
}
```

---

**Last Updated**: January 2026  
**Protocol Version**: 1.0  
**C++ Standard**: C++11  
**Node.js Version**: 18+
