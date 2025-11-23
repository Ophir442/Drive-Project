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
            EXPECT_NO_THROW(content = getCmd->execute(args));

            // Verify the content matches our expectation
            EXPECT_EQ(content, expectedContent);
        }
        else {
            // We expect validation to fail and throw an exception
            EXPECT_THROW(getCmd->execute(args), exception);
        }
    }
    // --- Test Cases ---
    
};

