#include <gtest/gtest.h>
#include "AddCommand.h"
#include "IdataBaseHandler.h"
#include "Icompressor.h"
#include <filesystem>
#include <string>
#include <vector>
#include <cstdlib> // for getenv, setenv
#include <fstream>
#include <map>

using namespace std;


// We define a manual Mock to isolate the AddCommand test.
// This allows us to verify that Database functions are called with correct parameters.
class MockDataBaseHandler : public IdataBaseHandler {
public:
    // We use this map to verify what was inserted into our "fake database"
    map<string, string> storedFiles; 
    
    bool isExists(const string fileName) override {
        return storedFiles.find(fileName) != storedFiles.end();
    }

    bool insertFile(const string fileName, const string content, const filesystem::path filePath) override {
        storedFiles[fileName] = content;
        return true;
    }

    // Empty implementations for functions not relevant to this specific test but required by the Interface.
    vector<string> getAllFileNames() override { return {}; }
    string getContent(const string fileName) override { return ""; }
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

class AddCommandTest : public ::testing::Test {
protected:
    MockDataBaseHandler* mockDB;
    MockCompressor* mockCompressor;
    AddCommand* addCmd;
    filesystem::path testStoragePath;

    void SetUp() override {
        // We set an environment variable so AddCommand knows where to "access"
        // (even though we use a Mock, the code might still look for the env var).
        setenv("STORAGE_DIR", "./test_storage_env", 1);

        const char* envPath = getenv("STORAGE_DIR");
        testStoragePath = envPath ? envPath : "./test_storage_env";
        filesystem::create_directories(testStoragePath);

        // Create Mocks
        mockDB = new MockDataBaseHandler();
        mockCompressor = new MockCompressor();

        // create the AddCommand with our Mocks
        addCmd = new AddCommand(mockDB, mockCompressor); 
    }

    void TearDown() override {
        // Clean up the object under test (this will also delete the Mocks)
        delete addCmd; 

        // Clean up the test directory
        filesystem::remove_all(testStoragePath);
    }

    // --- Helper Methods ---

    void parseVecIntoString(const vector<string>& args) {
        string content = args[1]; // from vector of words (no spaces) to string
        for (int i = 2; i < args.size(); i++) 
            content += " " + args[i]; 
        
        return content;
    }
};

// --- Tests ---

// Sanity check: Adding a valid file
TEST_F(AddCommandTest, Sanity_AddValidFile) {
    // The command simulates: "add myFile.txt Hello World From Cpp"
    vector<string> args = {"myFile.txt", "Hello", "World", "From", "Cpp"};
    string expectedContent = "Hello World From Cpp";
    string expectedCompressed = "COMPRESSED_" + expectedContent;

    // Execute the command
    EXPECT_NO_THROW(addCmd->execute(args));

    // Verify the file "exists" in the Mock Database
    EXPECT_TRUE(mockDB->isExists("myFile.txt"));

    // Verify the stored content matches our Mock Compression logic
    EXPECT_EQ(mockDB->storedFiles["myFile.txt"], expectedCompressed);
}

// Test: Attempting to add a file that already exists
TEST_F(AddCommandTest, AddExistingFileShouldFail) {
    // Arrange
    // Manually insert a file into the fake database
    mockDB->storedFiles["exists.txt"] = "some data";
    
    vector<string> args = {"exists.txt", "new", "content"};

    // Act & Assert
    // We expect validation to fail and throw an exception
    EXPECT_THROW(addCmd->execute(args), exception);
}