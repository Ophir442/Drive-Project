#include <gtest/gtest.h>
#include "AddCommand.h"
#include "IdataBaseHandler.h"
#include "Icompressor.h"
#include "CLIManager.h"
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
        setenv("DRIVE_STORAGE", "./test_storage_env", 1);

        const char* envPath = getenv("DRIVE_STORAGE");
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

    // Helper functions to simplify test code
    void AddFileTests(const string& args, bool shouldSucceed = true) {
        // If no args were provided, treat as a bad request and assert expected behavior.
        if (args.empty()) {
            if (shouldSucceed) {
                FAIL() << "Empty args but expected success";
            } else {
                EXPECT_EQ(addCmd->execute(args), 400); // 400 - Bad Request
            }
            return;
        }

        // Parse filename and content by splitting on first space.
        size_t pos = args.find(' ');
        string fileName;
        string expectedContent;

        if (pos == string::npos) {
            // no content provided
            fileName = args;
            expectedContent = "";
        } else {
            fileName = args.substr(0, pos);
            expectedContent = args.substr(pos + 1);
            // Trim leading spaces in expectedContent (handles cases like "only_filename.txt  ")
            size_t firstNonSpace = expectedContent.find_first_not_of(' ');
            if (firstNonSpace == string::npos) {
                expectedContent = "";
            } else if (firstNonSpace > 0) {
                expectedContent = expectedContent.substr(firstNonSpace);
            }
        }

        string expectedCompressedContent = "COMPRESSED_" + expectedContent;

        if (shouldSucceed) {
            EXPECT_EQ(addCmd->execute(args), 201); // 201 - created

            // Verify the file "exists" in the Mock Database
            EXPECT_TRUE(mockDB->isExists(fileName));

            // Verify the stored content matches our Mock Compression logic
            EXPECT_EQ(mockDB->storedFiles[fileName], expectedCompressedContent);
        } else {
            EXPECT_EQ(addCmd->execute(args), 404);
        }
    }

    void AddBadRequestTests(const string& args) {
        ASSERT_TRUE(args.size() > 0); // Safety check
        // execute the command - we expect failure (400 - Bad Request)
        EXPECT_EQ(addCmd->execute(args), 400);
    }
};

// --- Tests ---

// Adding a valid file
TEST_F(AddCommandTest, SanityAdd) {
    // The command simulates: "add myFile.txt Hello World From Cpp"
    AddFileTests("myFile.txt Hello World From Cpp");
    AddFileTests("repetition.txt AAAAA BBBBB CCCCC DDDDD");
    AddFileTests("single_word.txt JustOneWord"  );
    AddFileTests("numbers.txt 1234567890 0987654321"  );
    AddFileTests("mixed_content.txt Line1 Line2 123 !@#$%"  );
}

// Test: Attempting to add a file that already exists
TEST_F(AddCommandTest, EdgeCasesAdd) {
    AddFileTests("long_content.txt" + string(1000, 'A') + " " + string(1000, 'B') + ""); // 1000 'A's, a space, 1000 'B's
    AddFileTests("empty_content.txt");
    AddFileTests("special_chars.txt !!!!@#$%^&****()_+-=[]{}|;':,.<>/?`~ MoreSpecialChars!@#");
    AddFileTests("unicode.txt こんにちは 世界");
    // Attempt to add a file that already exists
    AddFileTests("foo.txt This should succeed");
    AddFileTests("foo.txt  This should fail" , false); // Expect failure
    EXPECT_EQ(mockDB->storedFiles["foo.txt"], "COMPRESSED_This should succeed"); // Verify original content remains
    // an empty filename
    AddFileTests(" No Filename", false); // Expect failure
    // a filename with only spaces
    AddFileTests("   Space Only", false); // Expect failure

    // very long filename
    string longFileName(300, 'a'); // 300 'a's
    AddFileTests(longFileName + " Long Filename Test");

    // build string that contains an embedded null inside the content portion
    AddFileTests(string("wowowowo ") + string("thereIs\0", 8) + " In File");
    string fileNameWithNullChar("file\0name.txt", 14); // explicitly set length to include null char
    AddFileTests(fileNameWithNullChar + " now buulshit fileName", false); // \0 in the file name

    // weird arguments
    AddFileTests("", false); // No arguments
    AddFileTests("only_filename.txt", false); // Only filename, no content
    AddFileTests("only_filename.txt  "  , true); // Only filename, empty content
    AddFileTests("   ", false); // Only spaces as filename
}
