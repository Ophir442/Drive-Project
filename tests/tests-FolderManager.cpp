#include <gtest/gtest.h>
#include <filesystem>
#include <fstream>
#include <vector>
#include "FolderManager.h" 

using namespace std;
namespace fs = std::filesystem;

// --- The Fixture Class ---
class FolderManagerTest : public ::testing::Test {
protected:
    FolderManager* dbHandler;
    string testRootPath;

    void SetUp() override {
        // 1. Safe Environment Variable Handling
        // const char* env_p = getenv("DRIVE_STORAGE");
        filesystem::path real_path = "./test_storage_env";
        
        // 2. Define Paths using fs::path
        filesystem::path rootDir = real_path / "test_folder_manager";
        filesystem::path logicalDir = rootDir / "logical_names";

        testRootPath = rootDir.string(); 

        // 3. Clean and Create directories
        if (fs::exists(real_path)) fs::remove_all(real_path);
        fs::create_directories(real_path);
        fs::create_directories(rootDir);
        fs::create_directories(logicalDir); 

        // 4. Initialize Handler
        dbHandler = new FolderManager("./test_storage_env/test_folder_manager", "./test_storage_env/test_folder_manager/logical_names");
    }

    void TearDown() override {
        delete dbHandler;
        if (fs::exists(testRootPath)) fs::remove_all(testRootPath);
    }
    
    fs::path getDummyPath(string name) {
        return fs::path(testRootPath);
    }
};

// --- Tests ---

// 1. Basic Functionality
TEST_F(FolderManagerTest, BasicFunctionallity) {
    string fileName = "cycle.txt";
    
    EXPECT_FALSE(dbHandler->isExists(fileName));

    EXPECT_TRUE(dbHandler->insertFile(fileName, "Data", getDummyPath(fileName)));
    EXPECT_TRUE(dbHandler->isExists(fileName));

    // EXPECT_FALSE(dbHandler->deleteFile(fileName));
    // EXPECT_FALSE(dbHandler->isExists(fileName));

    // EXPECT_FALSE(dbHandler->deleteFile("ghost_file.txt"));
}

// 2. Batch Operations
TEST_F(FolderManagerTest, BatchOperations) {
    dbHandler->insertFile("a.txt", "1", getDummyPath("a.txt"));
    dbHandler->insertFile("b.txt", "2", getDummyPath("b.txt"));
    dbHandler->insertFile("c.txt", "3", getDummyPath("c.txt"));

    vector<string> files = dbHandler->getAllFileNames();
    EXPECT_EQ(files.size(), 3);
    
    EXPECT_EQ(files, vector<string>({"a.txt", "b.txt", "c.txt"}));
}

// 3. Stability: Persistence, Overwriting, and Stress
TEST_F(FolderManagerTest, SystemStabilityAndEdgeCases) {
    // A. Persistence (App Restart)
    string pFile = "persist.txt";
    dbHandler->insertFile(pFile, "BBBB", getDummyPath(pFile));
    
    delete dbHandler;
    
    dbHandler = new FolderManager("./test_storage_env/test_folder_manager", "./test_storage_env/test_folder_manager/logical_names");
    
    EXPECT_TRUE(dbHandler->isExists(pFile));
    EXPECT_EQ(dbHandler->getContent(pFile), "BBBB");

    // B. Same Filename
    // string dupFile = "duplicate.txt";
    // dbHandler->insertFile(dupFile, "First", getDummyPath(dupFile));
    // EXPECT_FALSE(dbHandler->insertFile(dupFile, "Second", getDummyPath(dupFile)));
    // EXPECT_EQ(dbHandler->getContent(dupFile), "First");

    // // C. Large File Stress Test
    // string largeContent(1000, 'Z'); 
    // dbHandler->insertFile(largeContent, largeContent, getDummyPath("large.txt"));
    // EXPECT_EQ(dbHandler->getContent(largeContent), largeContent);

    // // D. Special Characters in Filenames (\n, \t)
    // string weirdName = "weird\nname\t.txt";
    // EXPECT_FALSE(dbHandler->insertFile(weirdName, "Data", getDummyPath(weirdName)));
    // EXPECT_FALSE(dbHandler->isExists(weirdName));

    // // E. Hidden Files (Start with dot)
    // dbHandler->insertFile(".hidden", "Secret", getDummyPath(".hidden"));
    // EXPECT_TRUE(dbHandler->isExists(".hidden"));
    // EXPECT_EQ(dbHandler->getContent(".hidden"), "Secret");

    // // F. Unicode/Non-ASCII Filenames
    // string unicodeName = "文件.txt";
    // EXPECT_FALSE(dbHandler->insertFile(unicodeName, "Uni", getDummyPath(unicodeName)));
    // EXPECT_FALSE(dbHandler->isExists(unicodeName));

    // // G. Path Traversal / Subdirectories
    // string nestedName = "a/b.txt";
    // dbHandler->insertFile(nestedName, "Nested", getDummyPath(nestedName));
    // EXPECT_TRUE(dbHandler->isExists(nestedName));

    // fs::path unwantedDir = fs::path(testRootPath) / "a";
    // EXPECT_FALSE(fs::exists(unwantedDir));
}