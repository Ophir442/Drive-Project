#include "gtest/gtest.h"
#include "DeleteCommand.h"
#include "IdataBaseHandler.h"
#include "CLIManager.h"
#include <filesystem>
#include <string>
#include <vector>
#include <fstream>
#include <map>

using namespace std;

// We define a manual Mock to isolate the DeleteCommand test.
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
    bool deleteFile(const string fileName) override {
        return storedFiles.erase(fileName) > 0;
    }

    // Empty implementations for functions not relevant to this specific test but required by the Interface.
    vector<string> getAllFileNames() override { return {}; }
    string getContent(const string fileName) override { return ""; }
};


class DeleteTests : public ::testing::Test {
protected:
    MockDataBaseHandler* mockDB;
    DeleteCommand* deleteCmd;

    void SetUp() override {
        mockDB = new MockDataBaseHandler();

        // create the DeleteCommand with our Mock
        deleteCmd = new DeleteCommand(mockDB); 
    }

    void TearDown() override {
        // Clean up the object under test (this will also delete the Mocks)
        delete deleteCmd; 
    }

    // Helper function to simplify test code
    void DeleteGoodArgsTests(const string& fileName, bool shouldSucceed = true) {
        if (shouldSucceed) {
            // execute the command - we expect success(204)
            EXPECT_EQ(deleteCmd->execute(fileName), 204);

            // Verify the file no longer exists in the Mock Database
            EXPECT_FALSE(mockDB->isExists(fileName));
        }
        else {
            // We expect validation to fail and return 404 (Not Found)
            EXPECT_EQ(deleteCmd->execute(fileName), 404);
        }
    }

    void DeleteBadArgsTests(const string& fileName) {
        // execute the command - we expect failure (400 - Bad Request)
        EXPECT_EQ(deleteCmd->execute(fileName), 400);
    }
};

// --- Tests ---
// Deleting a valid existing file
TEST_F(DeleteTests, SanityDelete) {
    // Pre-insert a file into the Mock DB
    mockDB->insertFile("myFile.txt", "SomeContent", "./some/path/myFile.txt");

    // The command simulates: "delete myFile.txt"
    DeleteGoodArgsTests("myFile.txt");
    DeleteCommandTests("File with spaces.txt");
}

TEST_F(DeleteTests, EdgeCasesDelete) {
    // Attempt to delete a file that does not exist
    DeleteGoodArgsTests("nonExistentFile.txt", false);

    // empty filename (bad request)
    DeleteBadArgsTests("");

    // delete a file twice
    mockDB->insertFile("tempFile.txt", "TempContent", "./some/path/tempFile.txt");
    DeleteGoodArgsTests("tempFile.txt");    // First deletion should succeed
    DeleteGoodArgsTests("tempFile.txt", false);    // Second deletion should fail (file no longer exists)

    // a filename with only spaces
    DeleteBadArgsTests("     ");

    // very long filename
    string longFileName(1000, 'a'); // 1000 'a' characters
    mockDB->insertFile(longFileName, "LongContent", "./some/path/" + longFileName);
    DeleteGoodArgsTests(longFileName);

    // filename with special characters
    string specialFileName = "special_!@#$%^&*()_+[]{};'.txt";
    mockDB->insertFile(specialFileName, "SpecialContent", "./some/path/" + specialFileName);
    DeleteGoodArgsTests(specialFileName);

    // filenames with \n, \t, spaces and null characters
    string complexFileName = "complex\n\t name with spaces \0 and null.txt";
    mockDB->insertFile(complexFileName, "ComplexContent", "./some/path/" + complexFileName);
    DeleteBadArgsTests(complexFileName);

    // no arguments
    string emptyArgs; // defined but empty
    DeleteBadArgsTests(emptyArgs);
}