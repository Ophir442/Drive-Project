#include <gtest/gtest.h>
#include <filesystem>
#include <fstream>
#include "FolderManager.h" 

using namespace std;
namespace fs = std::filesystem;

// --- The Fixture Class ---
class FolderManagerTest : public ::testing::Test {
protected:
    FolderManager* dbHandler;
    string testRootPath;

    // SetUp runs BEFORE each test
    void SetUp() override {
        // 1. Create a unique temporary directory for this test run
        testRootPath = "test_db";
        
        if (fs::exists(testRootPath)) {
            fs::remove_all(testRootPath);
        }
        fs::create_directory(testRootPath);

        dbHandler = new FolderManager(testRootPath);
    }

    // TearDown runs AFTER each test
    void TearDown() override {
        delete dbHandler;

        if (fs::exists(testRootPath)) {
            fs::remove_all(testRootPath);
        }
    }
    
    // Helper to create a dummy path object
    fs::path getDummyPath(string name) {
        return fs::path(testRootPath) / name;
    }
};

// --- Tests ---

// 1. Basic Functionallity
TEST_F(FolderManagerTest, BasicFunctionallity) {
    string fileName = "cycle.txt";
    
    // A. Initial State
    EXPECT_FALSE(dbHandler->isExists(fileName));

    // B. Insertion
    EXPECT_TRUE(dbHandler->insertFile(fileName, "Data", getDummyPath(fileName)));
    EXPECT_TRUE(dbHandler->isExists(fileName));

    // C. Deletion
    EXPECT_TRUE(dbHandler->deleteFile(fileName));
    EXPECT_FALSE(dbHandler->isExists(fileName));

    // D. Delete Non-Existent
    EXPECT_FALSE(dbHandler->deleteFile("ghost_file.txt"));
}

// 2. Content Logic
TEST_F(FolderManagerTest, ContentCompressionLogic) {
    dbHandler->insertFile("basic.txt", "AAAAA", getDummyPath("basic.txt"));
    EXPECT_EQ(dbHandler->getContent("basic.txt"), "5/A");

    dbHandler->insertFile("empty.txt", "", getDummyPath("empty.txt"));
    EXPECT_EQ(dbHandler->getContent("empty.txt"), "");

    string specialName = "special.txt";
    dbHandler->insertFile(specialName, "A\n\tB", getDummyPath(specialName));
    EXPECT_EQ(dbHandler->getContent(specialName), "1/A1/\n1/\t1/B");

    dbHandler->insertFile("expand.txt", "12", getDummyPath("expand.txt"));
    EXPECT_EQ(dbHandler->getContent("expand.txt"), "1/11/2");
}

// 3. Batch Operations: Getting All Files
TEST_F(FolderManagerTest, BatchOperations) {
    dbHandler->insertFile("a.txt", "1", getDummyPath("a.txt"));
    dbHandler->insertFile("b.txt", "2", getDummyPath("b.txt"));
    dbHandler->insertFile("c.txt", "3", getDummyPath("c.txt"));

    vector<string> files = dbHandler->getAllFileNames();
    EXPECT_EQ(files.size(), 3);
    
    // Verify existence of specific files
    int found = 0;
    for(const auto& f : files) {
        if(f == "a.txt" || f == "b.txt" || f == "c.txt") found++;
    }
    EXPECT_EQ(found, 3);
}

// 4. System Stability: Persistence & Overwriting
TEST_F(FolderManagerTest, SystemStabilityAndEdgeCases) {
    // A. Persistence
    string pFile = "persist.txt";
    dbHandler->insertFile(pFile, "BBBB", getDummyPath(pFile));
    
    // Restart App
    delete dbHandler;
    dbHandler = new FolderManager(testRootPath);
    
    EXPECT_TRUE(dbHandler->isExists(pFile));
    EXPECT_EQ(dbHandler->getContent(pFile), "4/B");
}