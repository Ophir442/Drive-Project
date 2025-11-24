#include <gtest/gtest.h>
#include "GetCommand.h"
#include "IdataBaseHandler.h"
#include "Icompressor.h"
#include "CLIManager.h"
#include <filesystem>
#include <string>
#include <vector>
#include <fstream>
#include <map>
#include <sstream> // for capturing output

using namespace std;
// We define a manual Mock to isolate the GetCommand test.
// This allows us to verify that Database functions are called with correct parameters.
class MockDataBaseHandler : public IdataBaseHandler {
public:
    // We use this map to simulate our "fake database"
    map<string, string> storedFiles; 
    
    bool isExists(const string fileName) override {
        return storedFiles.find(fileName) != storedFiles.end();
    }

    bool insertFile(const string fileName, const string content, const filesystem::path filePath) override {
        storedFiles[fileName] = content;
        return true;
    }

    string getContent(const string fileName) override {
        if (isExists(fileName)) {
            return storedFiles[fileName];
        }
        throw runtime_error("File not found");
    }

    // Empty implementations for functions not relevant to this specific test but required by the Interface.
    vector<string> getAllFileNames() override { return {}; }
    bool deleteFile(const string fileName) override { return false; }
};

class MockCompressor : public Icompressor {
    public:
        // We implement simple, predictable compression logic for testing purposes.
        string compressFile(string unCompressedContent) override {
            return "COMPRESSED_" + unCompressedContent;
        }
        string decompressFile(string compressedContent) override {
            // Removes the prefix to simulate decompression
            return compressedContent.substr(11); 
        }
};

// Helper function to capture and save output from a function
string saveOutput(function<void()> func) {
    stringstream buffer;
    streambuf* old = cout.rdbuf(buffer.rdbuf()); // Redirect cout to buffer
    try {
        func();
    } catch (...) {
        cout.rdbuf(old); // Restore cout in case of exception
        throw;
    }
    cout.rdbuf(old); // Restore cout
    return buffer.str();
}

// --- Fixture Class ---
class GetCommandTest : public ::testing::Test {
protected:
    MockDataBaseHandler* mockDB;
    MockCompressor* mockCompressor;
    GetCommand* getCmd;
    filesystem::path testStoragePath;

    void SetUp() override {
        // Create Mocks
        mockDB = new MockDataBaseHandler();
        mockCompressor = new MockCompressor();

        // create the GetCommand with our Mocks
        getCmd = new GetCommand(mockDB, mockCompressor); 
    }

    void TearDown() override {
        // Clean up the object under test (this will also delete the Mocks)
        delete getCmd; 

        // Clean up the test directory
        filesystem::remove_all(testStoragePath);
    }

    // Helper functions to simplify test code
    void GetFileTests(const vector<string>& args, const string& expectedContent, bool shouldSucceed = true) {
        if (shouldSucceed) {
            // Execute the command
            string content;
            EXPECT_NO_THROW(content = saveOutput([&]() {getCmd->execute(args);}));

            // Verify the content matches our expectation
            EXPECT_EQ(content, expectedContent + "\n"); // because endl adds a newline
        }
        else {
            // We expect validation to fail and throw an exception
            EXPECT_THROW(saveOutput([&]() {getCmd->execute(args);}), exception);
        }
    }

    // Helper to create a file in the mock DB and then get it
    void createAndGetFile(const string& fileName, const string& content) {
        // First, insert the file into the mock database
        string compressedContent = mockCompressor->compressFile(content);
        mockDB->insertFile(fileName, compressedContent, testStoragePath / fileName);

        // Now, attempt to get the file using GetCommand
        vector<string> args = {fileName};

        EXPECT_EQ(saveOutput([&]() {getCmd->execute(args);}), content + "\n"); // because endl adds a newline
    }
};

// --- Test Cases ---

TEST_F(GetCommandTest, sanityCheck) {
    createAndGetFile("testFile.txt", "This is a test file content.");
    createAndGetFile("abcd", "this is a file without .txt in the end");
    createAndGetFile("file123", "1234567890");
}

TEST_F(GetCommandTest, edgeCases) {
    createAndGetFile("emptyfile.txt", "");
    createAndGetFile("special_chars_!@#.txt!", "!@#$%^& *()_+");
    createAndGetFile("longfilename_" + string(100, 'a') + ".txtttt", "Long filename content.");
}

TEST_F(GetCommandTest, onlyGet) {
    createAndGetFile("special_chars_!@#.txt!", "!@#$%^& *()_+");
    vector<string> arg = {"special_chars_!@#.txt!"};
    GetFileTests(arg, "!@#$%^& *()_+", true);
}

TEST_F(GetCommandTest, invalidFileName) {
    // Empty file name
    vector<string> args1 = {""};
    GetFileTests(args1, "", false);

    // File does not exist
    vector<string> args2 = {"nonExistentFile.txt"};
    GetFileTests(args2, "", false);

    //no aeguments
    vector<string> args3 = {};
    GetFileTests(args3, "", false);
}

TEST_F(GetCommandTest, invalidArguments) {
    // No arguments
    vector<string> args1 = {};
    GetFileTests(args1, "", false);

    // More than one argument
    vector<string> args2 = {"file1.txt", "file2.txt"};
    GetFileTests(args2, "", false);
}