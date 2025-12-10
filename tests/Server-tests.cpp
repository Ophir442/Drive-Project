#include <gtest/gtest.h>
#include "Server.h"
#include "IdataBaseHandler.h"
#include "ClientThreadExecutor.h"
#include "App.h"
#include "CSIO.h"
#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <unistd.h>
#include <cstring>
#include <thread>
#include <chrono>
#include <filesystem>
#include <atomic>
#include <vector>
#include <mutex>

using namespace std;

// Mock Database Handler for testing
class MockServerDataBaseHandler : public IdataBaseHandler {
public:
    map<string, string> storedFiles;
    mutable mutex dbMutex; // For thread-safe access

    bool isExists(const string fileName) override {
        lock_guard<mutex> lock(dbMutex);
        return storedFiles.find(fileName) != storedFiles.end();
    }

    bool insertFile(const string fileName, const string content, const filesystem::path filePath) override {
        lock_guard<mutex> lock(dbMutex);
        if (storedFiles.find(fileName) != storedFiles.end()) {
            return false; // File already exists
        }
        storedFiles[fileName] = content;
        return true;
    }

    vector<string> getAllFileNames() override {
        lock_guard<mutex> lock(dbMutex);
        vector<string> names;
        for (const auto& pair : storedFiles) {
            names.push_back(pair.first);
        }
        return names;
    }

    string getContent(const string fileName) override {
        lock_guard<mutex> lock(dbMutex);
        if (storedFiles.find(fileName) != storedFiles.end()) {
            return storedFiles[fileName];
        }
        return "";
    }

    bool deleteFile(const string fileName) override {
        lock_guard<mutex> lock(dbMutex);
        if (storedFiles.find(fileName) == storedFiles.end()) {
            return false;
        }
        storedFiles.erase(fileName);
        return true;
    }
};

// Mock Executor for testing - tracks execution calls
class MockClientThreadExecutor : public ClientThreadExecutor {
public:
    atomic<int> executionCount{0};
    mutable mutex executorMutex;

    // Fixed signature to match IExecutor/ClientThreadExecutor
    void execute(IRunnable &task) override {
        lock_guard<mutex> lock(executorMutex);
        executionCount++;
        
        // Run the app in a new thread (simulating real behavior)
        // Note: Real ClientThreadExecutor deletes the task. We must do the same to avoid leaks
        // as Server creates App using 'new'.
        thread([&task]() {
            task.run();
            delete &task; 
        }).detach();
    }
};

// --- Test Fixture ---
class ServerTest : public ::testing::Test {
protected: 
    MockServerDataBaseHandler* mockDB;
    MockClientThreadExecutor* mockExecutor;
    Server* server;
    int testPort;
    thread serverThread;
    atomic<bool> serverRunning{false};

    void SetUp() override {
        // Set up environment variables
        setenv("DRIVE_STORAGE", "./test_server_storage", 1);
        setenv("DRIVE_FILE_NAMES", "./test_server_names", 1);

        filesystem::create_directories("./test_server_storage");
        filesystem::create_directories("./test_server_names");

        mockDB = new MockServerDataBaseHandler();
        mockExecutor = new MockClientThreadExecutor();
        
        // Use a random port in the ephemeral range to avoid conflicts
        testPort = 9000 + (rand() % 1000);
    }

    void TearDown() override {
        serverRunning = false;
        
        // Give server time to shut down
        this_thread::sleep_for(chrono::milliseconds(100));
        
        if (serverThread.joinable()) {
            serverThread.detach(); // Detach since server runs indefinitely
        }

        // Clean up test directories
        filesystem::remove_all("./test_server_storage");
        filesystem::remove_all("./test_server_names");
        
        // Note: mockDB and mockExecutor are deleted by Server destructor if passed,
        // but here we might need to delete them manually if Server wasn't created or to be safe.
        // However, Server takes pointers and usually doesn't own them in dependency injection, 
        // but looking at Server implementation it doesn't delete them. 
        // So we delete them here.
        // Wait, if Server was created, we delete Server.
        if (server) {
             // Server destructor usually doesn't delete injected dependencies in C++ unless specified.
             // Based on provided Server code, it does not delete them.
             delete server;
        }
        delete mockDB;
        delete mockExecutor;
    }

    // Helper: Start server in a separate thread
    void startServerAsync() {
        server = new Server(testPort, mockDB, mockExecutor);
        serverRunning = true;
        serverThread = thread([this]() {
            server->run();
        });
        // Give server time to start listening
        this_thread::sleep_for(chrono::milliseconds(200));
    }

    // Helper: Connect a client to the server
    int connectClient() {
        int clientSocket = socket(AF_INET, SOCK_STREAM, 0);
        if (clientSocket == -1) {
            return -1;
        }

        sockaddr_in serverAddr;
        memset(&serverAddr, 0, sizeof(serverAddr));
        serverAddr.sin_family = AF_INET;
        serverAddr.sin_port = htons(testPort);
        inet_pton(AF_INET, "127.0.0.1", &serverAddr.sin_addr);

        if (connect(clientSocket, (sockaddr*)&serverAddr, sizeof(serverAddr)) == -1) {
            close(clientSocket);
            return -1;
        }

        return clientSocket;
    }

    // Helper: Send command to server and receive response
    string sendCommand(int clientSocket, const string& command) {
        string cmdWithNewline = command + "\n";
        send(clientSocket, cmdWithNewline.c_str(), cmdWithNewline.length(), 0);

        char buffer[4096];
        memset(buffer, 0, sizeof(buffer));
        int bytesReceived = recv(clientSocket, buffer, sizeof(buffer) - 1, 0);
        
        if (bytesReceived > 0) {
            return string(buffer, bytesReceived);
        }
        return "";
    }
};

// --- Server Construction Tests ---

TEST_F(ServerTest, ServerConstructorValid) {
    Server* testServer = new Server(8080, mockDB, mockExecutor);
    EXPECT_NE(testServer, nullptr);
    delete testServer;
}

// --- Connection Tests ---

TEST_F(ServerTest, SingleClientConnection) {
    startServerAsync();
    
    int clientSocket = connectClient();
    EXPECT_NE(clientSocket, -1) << "Failed to connect to server";
    
    if (clientSocket != -1) {
        close(clientSocket);
    }
}

TEST_F(ServerTest, MultipleClientsConnection) {
    startServerAsync();
    
    vector<int> clientSockets;
    const int numClients = 5;
    
    for (int i = 0; i < numClients; i++) {
        int clientSocket = connectClient();
        EXPECT_NE(clientSocket, -1) << "Failed to connect client " << i;
        if (clientSocket != -1) {
            clientSockets.push_back(clientSocket);
        }
    }
    
    // Verify all clients connected
    EXPECT_EQ(clientSockets.size(), numClients);
    
    // Clean up
    for (int socket : clientSockets) {
        close(socket);
    }
}

TEST_F(ServerTest, ConcurrentClientConnections) {
    startServerAsync();
    
    vector<thread> clientThreads;
    atomic<int> successfulConnections{0};
    const int numClients = 10;
    
    for (int i = 0; i < numClients; i++) {
        clientThreads.push_back(thread([this, &successfulConnections]() {
            int clientSocket = connectClient();
            if (clientSocket != -1) {
                successfulConnections++;
                this_thread::sleep_for(chrono::milliseconds(50));
                close(clientSocket);
            }
        }));
    }
    
    for (auto& t : clientThreads) {
        t.join();
    }
    
    EXPECT_EQ(successfulConnections, numClients);
}

// --- Command Tests via TCP ---

TEST_F(ServerTest, AddCommandViaTCP) {
    startServerAsync();
    
    int clientSocket = connectClient();
    ASSERT_NE(clientSocket, -1);
    
    // Give time for executor to set up the App
    this_thread::sleep_for(chrono::milliseconds(100));
    
    string response = sendCommand(clientSocket, "POST myfile.txt Hello World");
    
    // According to assignment: successful add returns "201 Created\n"
    // Note: The response includes an 8-byte length header, so we use find
    EXPECT_TRUE(response.find("201 Created") != string::npos || 
                response.find("201") != string::npos);
    
    close(clientSocket);
}

TEST_F(ServerTest, GetCommandViaTCP) {
    startServerAsync();
    
    int clientSocket = connectClient();
    ASSERT_NE(clientSocket, -1);
    
    this_thread::sleep_for(chrono::milliseconds(100));
    
    // First add a file
    sendCommand(clientSocket, "POST testget.txt Test Content");
    this_thread::sleep_for(chrono::milliseconds(50));
    
    // Then get it
    string response = sendCommand(clientSocket, "GET testget.txt");
    
    // According to assignment: successful get returns "200 Ok\n" followed by content
    EXPECT_TRUE(response.find("200 Ok") != string::npos || 
                response.find("200") != string::npos);
    
    close(clientSocket);
}

TEST_F(ServerTest, DeleteCommandViaTCP) {
    startServerAsync();
    
    int clientSocket = connectClient();
    ASSERT_NE(clientSocket, -1);
    
    this_thread::sleep_for(chrono::milliseconds(100));
    
    // First add a file
    sendCommand(clientSocket, "POST todelete.txt Content to delete");
    this_thread::sleep_for(chrono::milliseconds(50));
    
    // Then delete it
    string response = sendCommand(clientSocket, "DELETE todelete.txt");
    
    // According to assignment: successful delete returns "204 No Content\n"
    EXPECT_TRUE(response.find("204 No Content") != string::npos || 
                response.find("204") != string::npos);
    
    close(clientSocket);
}

TEST_F(ServerTest, DeleteNonExistentFileViaTCP) {
    startServerAsync();
    
    int clientSocket = connectClient();
    ASSERT_NE(clientSocket, -1);
    
    this_thread::sleep_for(chrono::milliseconds(100));
    
    // Try to delete a file that doesn't exist
    string response = sendCommand(clientSocket, "DELETE nonexistent.txt");
    
    // According to assignment: file not found returns "404 Not Found\n"
    EXPECT_TRUE(response.find("404 Not Found") != string::npos || 
                response.find("404") != string::npos);
    
    close(clientSocket);
}

TEST_F(ServerTest, InvalidCommandViaTCP) {
    startServerAsync();
    
    int clientSocket = connectClient();
    ASSERT_NE(clientSocket, -1);
    
    this_thread::sleep_for(chrono::milliseconds(100));
    
    // Send an invalid command
    string response = sendCommand(clientSocket, "INVALID_COMMAND");
    
    // According to assignment: invalid command returns "400 Bad Request\n"
    EXPECT_TRUE(response.find("400 Bad Request") != string::npos || 
                response.find("400") != string::npos);
    
    close(clientSocket);
}

TEST_F(ServerTest, SearchCommandViaTCP) {
    startServerAsync();
    
    int clientSocket = connectClient();
    ASSERT_NE(clientSocket, -1);
    
    this_thread::sleep_for(chrono::milliseconds(100));
    
    // Add some files first
    sendCommand(clientSocket, "POST search1.txt Content A");
    this_thread::sleep_for(chrono::milliseconds(50));
    sendCommand(clientSocket, "POST search2.txt Content B");
    this_thread::sleep_for(chrono::milliseconds(50));
    
    // Search (should also search file names, not just content)
    string response = sendCommand(clientSocket, "GET search");
    
    // According to assignment: successful search returns "200 Ok\n" followed by results
    EXPECT_TRUE(response.find("200 Ok") != string::npos || 
                response.find("200") != string::npos);
    
    close(clientSocket);
}

// --- Persistent Connection Tests ---

TEST_F(ServerTest, PersistentConnectionMultipleCommands) {
    startServerAsync();
    
    int clientSocket = connectClient();
    ASSERT_NE(clientSocket, -1);
    
    this_thread::sleep_for(chrono::milliseconds(100));
    
    // Send multiple commands over the same connection
    // According to assignment: client maintains same connection throughout
    
    string response1 = sendCommand(clientSocket, "POST persistent1.txt First file");
    EXPECT_TRUE(response1.find("201") != string::npos);
    
    string response2 = sendCommand(clientSocket, "POST persistent2.txt Second file");
    EXPECT_TRUE(response2.find("201") != string::npos);
    
    string response3 = sendCommand(clientSocket, "GET persistent1.txt");
    EXPECT_TRUE(response3.find("200") != string::npos);
    
    string response4 = sendCommand(clientSocket, "DELETE persistent1.txt");
    EXPECT_TRUE(response4.find("204") != string::npos);
    
    // Try to get deleted file - should fail
    string response5 = sendCommand(clientSocket, "GET persistent1.txt");
    EXPECT_TRUE(response5.find("404") != string::npos);
    
    close(clientSocket);
}

// --- Case Insensitivity Tests ---

TEST_F(ServerTest, CommandsCaseInsensitive) {
    startServerAsync();
    
    int clientSocket = connectClient();
    ASSERT_NE(clientSocket, -1);
    
    this_thread::sleep_for(chrono::milliseconds(100));
    
    // Test lowercase
    string response1 = sendCommand(clientSocket, "post lowercase.txt Content");
    EXPECT_TRUE(response1.find("201") != string::npos);
    
    // Test mixed case
    string response2 = sendCommand(clientSocket, "PoSt mixedcase.txt Content");
    EXPECT_TRUE(response2.find("201") != string::npos);
    
    // Test uppercase
    string response3 = sendCommand(clientSocket, "POST uppercase.txt Content");
    EXPECT_TRUE(response3.find("201") != string::npos);
    
    close(clientSocket);
}

// --- Thread Safety Tests ---

TEST_F(ServerTest, ConcurrentCommandsFromMultipleClients) {
    startServerAsync();
    
    vector<thread> clientThreads;
    atomic<int> successfulAdds{0};
    const int numClients = 5;
    
    for (int i = 0; i < numClients; i++) {
        clientThreads.push_back(thread([this, i, &successfulAdds]() {
            int clientSocket = connectClient();
            if (clientSocket != -1) {
                this_thread::sleep_for(chrono::milliseconds(100));
                
                string filename = "concurrent_" + to_string(i) + ".txt";
                string command = "POST " + filename + " Content from client " + to_string(i);
                
                string response = sendCommand(clientSocket, command);
                if (response.find("201") != string::npos) {
                    successfulAdds++;
                }
                
                close(clientSocket);
            }
        }));
    }
    
    for (auto& t : clientThreads) {
        t.join();
    }
    
    EXPECT_EQ(successfulAdds, numClients);
}

// --- Edge Cases ---

TEST_F(ServerTest, EmptyCommand) {
    startServerAsync();
    
    int clientSocket = connectClient();
    ASSERT_NE(clientSocket, -1);
    
    this_thread::sleep_for(chrono::milliseconds(100));
    
    string response = sendCommand(clientSocket, "");
    
    // Empty command should return bad request
    EXPECT_TRUE(response.find("400") != string::npos);
    
    close(clientSocket);
}

TEST_F(ServerTest, CommandWithOnlySpaces) {
    startServerAsync();
    
    int clientSocket = connectClient();
    ASSERT_NE(clientSocket, -1);
    
    this_thread::sleep_for(chrono::milliseconds(100));
    
    string response = sendCommand(clientSocket, "   ");
    
    // Spaces only should return bad request
    EXPECT_TRUE(response.find("400") != string::npos);
    
    close(clientSocket);
}

TEST_F(ServerTest, VeryLongContent) {
    startServerAsync();
    
    int clientSocket = connectClient();
    ASSERT_NE(clientSocket, -1);
    
    this_thread::sleep_for(chrono::milliseconds(100));
    
    string longContent(10000, 'A');
    string response = sendCommand(clientSocket, "POST longfile.txt " + longContent);
    
    EXPECT_TRUE(response.find("201") != string::npos);
    
    close(clientSocket);
}