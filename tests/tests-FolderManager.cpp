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

    void SetUp() override {
        testRootPath = "test_db";
        if (fs::exists(testRootPath)) fs::remove_all(testRootPath);
        fs::create_directory(testRootPath);
        dbHandler = new FolderManager(testRootPath);
    }

    void TearDown() override {
        delete dbHandler;
        if (fs::exists(testRootPath)) fs::remove_all(testRootPath);
    }
    
    fs::path getDummyPath(string name) {
        return fs::path(testRootPath) / name;
    }
};

// --- Tests ---

// 1. Basic Functionality
TEST_F(FolderManagerTest, BasicFunctionallity) {
    string fileName = "cycle.txt";
    
    EXPECT_FALSE(dbHandler->isExists(fileName));

    EXPECT_TRUE(dbHandler->insertFile(fileName, "Data", getDummyPath(fileName)));
    EXPECT_TRUE(dbHandler->isExists(fileName));

    EXPECT_TRUE(dbHandler->deleteFile(fileName));
    EXPECT_FALSE(dbHandler->isExists(fileName));

    EXPECT_FALSE(dbHandler->deleteFile("ghost_file.txt"));
}

// 2. Content Logic (Expanded with Spaces, Newlines, and Large Data)
TEST_F(FolderManagerTest, ContentCompressionLogic) {
    dbHandler->insertFile("basic.txt", "AAAAA", getDummyPath("basic.txt"));
    EXPECT_EQ(dbHandler->getContent("basic.txt"), "5/A");

    dbHandler->insertFile("empty.txt", "", getDummyPath("empty.txt"));
    EXPECT_EQ(dbHandler->getContent("empty.txt"), "");

    dbHandler->insertFile("special.txt", "A\n\tB", getDummyPath("special.txt"));
    EXPECT_EQ(dbHandler->getContent("special.txt"), "1/A1/\n1/\t1/B");

    dbHandler->insertFile("spaces.txt", "   ", getDummyPath("spaces.txt"));
    EXPECT_EQ(dbHandler->getContent("spaces.txt"), "3/ ");

    dbHandler->insertFile("newlines.txt", "\n\n", getDummyPath("newlines.txt"));
    EXPECT_EQ(dbHandler->getContent("newlines.txt"), "2/\n");

    dbHandler->insertFile("expand.txt", "12", getDummyPath("expand.txt"));
    EXPECT_EQ(dbHandler->getContent("expand.txt"), "1/11/2");
}

// 3. Batch Operations
TEST_F(FolderManagerTest, BatchOperations) {
    dbHandler->insertFile("a.txt", "1", getDummyPath("a.txt"));
    dbHandler->insertFile("b.txt", "2", getDummyPath("b.txt"));
    dbHandler->insertFile("c.txt", "3", getDummyPath("c.txt"));

    vector<string> files = dbHandler->getAllFileNames();
    EXPECT_EQ(files.size(), 3);
    
    int found = 0;
    for(const auto& f : files) {
        if(f == "a.txt" || f == "b.txt" || f == "c.txt") found++;
    }
    EXPECT_EQ(found, 3);
}

// 4. Stability: Persistence, Overwriting, and Stress
TEST_F(FolderManagerTest, SystemStabilityAndEdgeCases) {
    // A. Persistence (App Restart)
    string pFile = "persist.txt";
    dbHandler->insertFile(pFile, "BBBB", getDummyPath(pFile));
    
    delete dbHandler;
    dbHandler = new FolderManager(testRootPath);
    
    EXPECT_TRUE(dbHandler->isExists(pFile));
    EXPECT_EQ(dbHandler->getContent(pFile), "4/B");

    // B. Same Filename
    string dupFile = "duplicate.txt";
    dbHandler->insertFile(dupFile, "First", getDummyPath(dupFile));
    EXPECT_FALSE(dbHandler->insertFile(dupFile, "Second", getDummyPath(dupFile)));
    EXPECT_EQ(dbHandler->getContent(dupFile), "1/F1/i1/r1/s1/t");

    // C. Large File Stress Test
    string largeContent(1000, 'Z'); 
    dbHandler->insertFile(largeContent, largeContent, getDummyPath("large.txt"));
    EXPECT_EQ(dbHandler->getContent(largeContent), "1000/Z");

    // D. Special Characters in Filenames (\n, \t)
    string weirdName = "weird\nname\t.txt";
    EXPECT_FALSE(dbHandler->insertFile(weirdName, "Data", getDummyPath(weirdName)))
    EXPECT_TRUE(dbHandler->isExists(weirdName));

    // E. Hidden Files (Start with dot)
    dbHandler->insertFile(".hidden", "Secret", getDummyPath(".hidden"));
    EXPECT_TRUE(dbHandler->isExists(".hidden"));
    EXPECT_EQ(dbHandler->getContent(".hidden"), "1/S1/e1/c1/r1/e1/t");

    // F. Unicode/Non-ASCII Filenames
    string unicodeName = "文件.txt";
    EXPECT_FALSE(dbHandler->insertFile(unicodeName, "Uni", getDummyPath(unicodeName)));
    EXPECT_FULSE(dbHandler->isExists(unicodeName));

    // G. Path Traversal / Subdirectories
    dbHandler->insertFile("a/b.txt", "Nested", getDummyPath(nestedName));
    EXPECT_TRUE(dbHandler->isExists("a/b.txt"));

    fs::path unwantedDir = fs::path(testRootPath) / "a";
    EXPECT_FALSE(fs::exists(unwantedDir));
}