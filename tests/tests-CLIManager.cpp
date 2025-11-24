#include <gtest/gtest.h>
#include <sstream>
#include <iostream>
#include "CLIManager.h"
#include "Iinput.h"
#include "Ioutput.h"

// --- Mocks & Stubs ---
class StubInput : public IInput {
public:
    vector<string> getCommandAndArgs() override { return {}; }
};

class StubOutput : public Ioutput {
public:
    void displayCommands(vector<string> commands) const override {}
    void displayOutput(string output) const override {}
};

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
        // Initialize dependencies
        stubInput = new StubInput();
        stubOutput = new StubOutput();
        
        // Instantiate System Under Test
        cliManager = new CLIManager(stubInput, stubOutput, emptyCommands);

        // Redirect Standard Streams
        cinBackup = std::cin.rdbuf(); 
        coutBackup = std::cout.rdbuf();
        
        // Redirect to our stringstreams
        std::cin.rdbuf(bufferIn.rdbuf());
        std::cout.rdbuf(bufferOut.rdbuf());
    }

    void TearDown() override {
        // Restore Standard Streams
        std::cin.rdbuf(cinBackup);
        std::cout.rdbuf(coutBackup);

        delete cliManager;
        delete stubInput;
        delete stubOutput;
    }

    // Simulates user typing
    void simulateInput(string input) {
        bufferIn.str(input);
    }

    // Gets what the program printed
    string getCapturedOutput() {
        return bufferOut.str();
    }
};

// --- Tests ---

// 1. Reading User Input
TEST_F(CLIManagerTest, InputOperations) {
    // A. Standard Command
    simulateInput("load myFile.txt\n");
    vector<string> result = cliManager->getCommandAndArgs();
    
    ASSERT_EQ(result.size(), 2);
    EXPECT_EQ(result[0], "load");
    EXPECT_EQ(result[1], "myFile.txt");

    // B. Multiple Spaces
    simulateInput("save    huge     file\n");
    result = cliManager->getCommandAndArgs();
    
    ASSERT_EQ(result.size(), 3);
    EXPECT_EQ(result[0], "save");
    EXPECT_EQ(result[1], "huge");
    EXPECT_EQ(result[2], "file");

    // C. Empty Input
    simulateInput("\n");
    result = cliManager->getCommandAndArgs();
    EXPECT_TRUE(result.empty());
}

// 2. Displaying to Console
TEST_F(CLIManagerTest, OutputOperations) {
    // A. Display Normal Output
    string msg = "Operation Successful";
    cliManager->displayOutput(msg);
    
    // Check stdout capture
    EXPECT_EQ(getCapturedOutput(), msg + "\n");

    // B. Clear Buffer and Test Empty Output
    bufferOut.str("");
    cliManager->displayOutput("");
    EXPECT_EQ(getCapturedOutput(), "\n");
}