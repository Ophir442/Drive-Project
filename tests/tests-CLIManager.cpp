#include <gtest/gtest.h>
#include <sstream>
#include <iostream>
#include "CLIManager.h"
#include "Iinput.h"
#include "Ioutput.h"

// --- Mocks & Stubs ---
// We need these to satisfy the CLIManager constructor requirements.
// Since we are testing CLIManager's own methods (which use cin/cout), 
// these stubs don't need real logic for these specific tests.

class StubInput : public IInput {
public:
    vector<string> getCommandAndArgs() override { return {}; }
};

class StubOutput : public Ioutput {
public:
    void displayCommands(vector<string> commands) const override {}
    void displayOutput(string output) const override {}
};

// Forward declaration for the map if Icommand.h isn't fully available in context
// Assuming the user has this header locally. 
// If not, we just pass an empty map of pointers.
class ICommands {}; 

// --- The Fixture ---
class CLIManagerTest : public ::testing::Test {
protected:
    CLIManager* cliManager;       
    StubInput* stubInput;
    StubOutput* stubOutput;
    map<string, ICommands*> emptyCommands;

    // Stream Capture Variables
    std::stringstream bufferIn;
    std::stringstream bufferOut;
    std::streambuf* cinBackup;
    std::streambuf* coutBackup;

    void SetUp() override {
        // 1. Initialize dependencies
        stubInput = new StubInput();
        stubOutput = new StubOutput();
        
        // 2. Instantiate System Under Test
        // Note: Assuming CLIManager constructor simply assigns these.
        cliManager = new CLIManager(stubInput, stubOutput, emptyCommands);

        // 3. Redirect Standard Streams
        // Save old buffers
        cinBackup = std::cin.rdbuf(); 
        coutBackup = std::cout.rdbuf();
        
        // Redirect to our stringstreams
        std::cin.rdbuf(bufferIn.rdbuf());
        std::cout.rdbuf(bufferOut.rdbuf());
    }

    void TearDown() override {
        // 1. Restore Standard Streams (CRITICAL!)
        std::cin.rdbuf(cinBackup);
        std::cout.rdbuf(coutBackup);

        // 2. Cleanup
        delete cliManager;
        delete stubInput;
        delete stubOutput;
    }

    // Helper: Simulates user typing into the console
    void simulateInput(string input) {
        bufferIn.str(input);
    }

    // Helper: Gets what the program printed to console
    string getCapturedOutput() {
        return bufferOut.str();
    }
};

// --- Tests ---

// 1. Static Helper Logic: Parsing Vectors to Strings
TEST_F(CLIManagerTest, StaticHelperLogic) {
    // A. Normal Case
    vector<string> args = {"open", "file.txt", "read"};
    EXPECT_EQ(CLIManager::parseVecIntoString(args), "open file.txt read");

    // B. Single Element
    vector<string> single = {"help"};
    EXPECT_EQ(CLIManager::parseVecIntoString(single), "help");

    // C. Empty Vector (Edge Case)
    // Logic: code checks size < 1 and returns ""
    vector<string> emptyVec;
    EXPECT_EQ(CLIManager::parseVecIntoString(emptyVec), "");

    // D. Elements with empty strings (Edge Case)
    // Logic: content += " " + args[i]. If args[i] is empty, it adds a space.
    vector<string> gaps = {"cmd", "", "end"};
    EXPECT_EQ(CLIManager::parseVecIntoString(gaps), "cmd  end");
}

// 2. Input Operations: Reading User Input
TEST_F(CLIManagerTest, InputOperations) {
    // A. Standard Command
    simulateInput("load myFile.txt\n");
    vector<string> result = cliManager->getCommandAndArgs();
    
    ASSERT_EQ(result.size(), 2);
    EXPECT_EQ(result[0], "load");
    EXPECT_EQ(result[1], "myFile.txt");

    // B. Multiple Spaces (Edge Case)
    // The input stream (>>) skips whitespace automatically.
    // User types: "save    huge     file"
    simulateInput("save    huge     file\n");
    result = cliManager->getCommandAndArgs();
    
    ASSERT_EQ(result.size(), 3);
    EXPECT_EQ(result[0], "save");
    EXPECT_EQ(result[1], "huge");
    EXPECT_EQ(result[2], "file");

    // C. Empty Input / Just Enter (Edge Case)
    // Logic: getline reads empty line, loop (iss >> word) never runs.
    simulateInput("\n");
    result = cliManager->getCommandAndArgs();
    EXPECT_TRUE(result.empty());
}

// 3. Output Operations: Displaying to Console
TEST_F(CLIManagerTest, OutputOperations) {
    // A. Display Normal Output
    string msg = "Operation Successful";
    cliManager->displayOutput(msg);
    
    // Check stdout capture (Your code adds 'endl', so we expect newline)
    EXPECT_EQ(getCapturedOutput(), msg + "\n");

    // B. Clear Buffer and Test Empty Output
    bufferOut.str(""); // Reset buffer
    cliManager->displayOutput("");
    EXPECT_EQ(getCapturedOutput(), "\n"); // Just a newline
}