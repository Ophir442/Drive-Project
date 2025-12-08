#include <gtest/gtest.h>
#include "CommandWrapper.h"
#include "Icommand.h"
#include <string>
#include <iostream>
#include <sstream>

using namespace std;

// Mock command class for testing
class MockCommand : public ICommands {
private:
    int statusCode;
    string output;
    bool shouldThrowRuntime;
    bool shouldThrowGeneric;

public:
    MockCommand(int code, const string& out = "", bool throwRuntime = false, bool throwGeneric = false) 
        : statusCode(code), output(out), shouldThrowRuntime(throwRuntime), shouldThrowGeneric(throwGeneric) {}

    int execute(string args) const override {
        if (shouldThrowRuntime) {
            throw runtime_error("Runtime error occurred");
        }
        if (shouldThrowGeneric) {
            throw exception();
        }
        if (!output.empty()) {
            cout << output;
        }
        return statusCode;
    }
};

// --- Fixture Class ---
class CommandWrapperTest : public ::testing::Test {
protected:
    CommandWrapper* wrapper;

    void SetUp() override {
        wrapper = new CommandWrapper();
    }

    void TearDown() override {
        delete wrapper;
    }
};

// --- Test Cases ---

// Test status code formatting with different status codes
TEST_F(CommandWrapperTest, FormatOutputStatusCodes) {
    // Test STATUS_OK (200)
    string result = wrapper->formatOutput(CommandWrapper::STATUS_OK, "");
    EXPECT_EQ(result, "200 Ok\n");

    // Test STATUS_CREATED (201)
    result = wrapper->formatOutput(CommandWrapper::STATUS_CREATED, "");
    EXPECT_EQ(result, "201 Created\n");

    // Test STATUS_NO_CONTENT (204)
    result = wrapper->formatOutput(CommandWrapper::STATUS_NO_CONTENT, "");
    EXPECT_EQ(result, "204 No Content\n");

    // Test STATUS_BAD_REQUEST (400)
    result = wrapper->formatOutput(CommandWrapper::STATUS_BAD_REQUEST, "");
    EXPECT_EQ(result, "400 Bad Request\n");

    // Test STATUS_NOT_FOUND (404)
    result = wrapper->formatOutput(CommandWrapper::STATUS_NOT_FOUND, "");
    EXPECT_EQ(result, "404 Not Found\n");

    // Test STATUS_INTERNAL_SERVER_ERROR (500)
    result = wrapper->formatOutput(CommandWrapper::STATUS_INTERNAL_SERVER_ERROR, "");
    EXPECT_EQ(result, "500 Internal Server Error\n");
}

// Test formatting with captured data for 200 OK status
TEST_F(CommandWrapperTest, FormatOutputWithData) {
    // Test with data for STATUS_OK - should append data after two newlines
    string result = wrapper->formatOutput(CommandWrapper::STATUS_OK, "Sample output data");
    EXPECT_EQ(result, "200 Ok\n\nSample output data\n");

    // Test with multi-line data
    result = wrapper->formatOutput(CommandWrapper::STATUS_OK, "Line 1\nLine 2\nLine 3");
    EXPECT_EQ(result, "200 Ok\n\nLine 1\nLine 2\nLine 3\n");

    // Test with empty data for STATUS_OK
    result = wrapper->formatOutput(CommandWrapper::STATUS_OK, "");
    EXPECT_EQ(result, "200 Ok\n");
}

// Test that non-200 status codes don't append captured data
TEST_F(CommandWrapperTest, FormatOutputNon200WithData) {
    // STATUS_CREATED with data - should not append
    string result = wrapper->formatOutput(CommandWrapper::STATUS_CREATED, "Some data");
    EXPECT_EQ(result, "201 Created\n");

    // STATUS_NO_CONTENT with data - should not append
    result = wrapper->formatOutput(CommandWrapper::STATUS_NO_CONTENT, "No content data");
    EXPECT_EQ(result, "204 No Content\n");

    // STATUS_BAD_REQUEST with data - should not append
    result = wrapper->formatOutput(CommandWrapper::STATUS_BAD_REQUEST, "Error data");
    EXPECT_EQ(result, "400 Bad Request\n");

    // STATUS_NOT_FOUND with data - should not append
    result = wrapper->formatOutput(CommandWrapper::STATUS_NOT_FOUND, "Not found data");
    EXPECT_EQ(result, "404 Not Found\n");

    // STATUS_INTERNAL_SERVER_ERROR with data - should not append
    result = wrapper->formatOutput(CommandWrapper::STATUS_INTERNAL_SERVER_ERROR, "Server error data");
    EXPECT_EQ(result, "500 Internal Server Error\n");
}

// Test output capture mechanism
TEST_F(CommandWrapperTest, OutputCaptureSuccess) {
    MockCommand* cmd = new MockCommand(CommandWrapper::STATUS_OK, "Captured output");

    string result = wrapper->executeCommand(cmd, "test args");
    EXPECT_EQ(result, "200 Ok\n\nCaptured output\n");

    delete cmd;
}

// Test output capture with different status codes
TEST_F(CommandWrapperTest, OutputCaptureVariousStatusCodes) {
    // Test STATUS_CREATED
    MockCommand* cmd1 = new MockCommand(CommandWrapper::STATUS_CREATED, "Created output");
    string result = wrapper->executeCommand(cmd1, "");
    EXPECT_EQ(result, "201 Created\n");
    delete cmd1;

    // Test STATUS_NO_CONTENT
    MockCommand* cmd2 = new MockCommand(CommandWrapper::STATUS_NO_CONTENT, "");
    result = wrapper->executeCommand(cmd2, "");
    EXPECT_EQ(result, "204 No Content\n");
    delete cmd2;

    // Test STATUS_NOT_FOUND
    MockCommand* cmd3 = new MockCommand(CommandWrapper::STATUS_NOT_FOUND, "");
    result = wrapper->executeCommand(cmd3, "");
    EXPECT_EQ(result, "404 Not Found\n");
    delete cmd3;
}

// Test error handling for null commands
TEST_F(CommandWrapperTest, NullCommandHandling) {
    string result = wrapper->executeCommand(nullptr, "some args");
    EXPECT_EQ(result, "400 Bad Request\n");

    // Test with empty args
    result = wrapper->executeCommand(nullptr, "");
    EXPECT_EQ(result, "400 Bad Request\n");
}

// Test exception handling - runtime_error
TEST_F(CommandWrapperTest, RuntimeErrorHandling) {
    MockCommand* cmd = new MockCommand(CommandWrapper::STATUS_OK, "", true, false);

    string result = wrapper->executeCommand(cmd, "test args");
    EXPECT_EQ(result, "500 Internal Server Error\n");

    delete cmd;
}

// Test exception handling - generic exception
TEST_F(CommandWrapperTest, GenericExceptionHandling) {
    MockCommand* cmd = new MockCommand(CommandWrapper::STATUS_OK, "", false, true);

    string result = wrapper->executeCommand(cmd, "test args");
    EXPECT_EQ(result, "400 Bad Request\n");

    delete cmd;
}

// Test integration with command execution
TEST_F(CommandWrapperTest, IntegrationWithCommandExecution) {
    // Test successful command execution with output
    MockCommand* successCmd = new MockCommand(CommandWrapper::STATUS_OK, "File content here");
    string result = wrapper->executeCommand(successCmd, "filename.txt");
    EXPECT_EQ(result, "200 Ok\n\nFile content here\n");
    delete successCmd;

    // Test command with no output
    MockCommand* noOutputCmd = new MockCommand(CommandWrapper::STATUS_CREATED, "");
    result = wrapper->executeCommand(noOutputCmd, "newfile.txt content");
    EXPECT_EQ(result, "201 Created\n");
    delete noOutputCmd;

    // Test command returning error status
    MockCommand* errorCmd = new MockCommand(CommandWrapper::STATUS_NOT_FOUND, "");
    result = wrapper->executeCommand(errorCmd, "nonexistent.txt");
    EXPECT_EQ(result, "404 Not Found\n");
    delete errorCmd;
}

// Test edge cases
TEST_F(CommandWrapperTest, EdgeCases) {
    // Test with very long output
    string longOutput(1000, 'A');
    MockCommand* longCmd = new MockCommand(CommandWrapper::STATUS_OK, longOutput);
    string result = wrapper->executeCommand(longCmd, "");
    EXPECT_EQ(result, "200 Ok\n\n" + longOutput + "\n");
    delete longCmd;

    // Test with special characters in output
    MockCommand* specialCmd = new MockCommand(CommandWrapper::STATUS_OK, "Special: !@#$%^&*()");
    result = wrapper->executeCommand(specialCmd, "");
    EXPECT_EQ(result, "200 Ok\n\nSpecial: !@#$%^&*()\n");
    delete specialCmd;

    // Test with empty args string
    MockCommand* emptyArgsCmd = new MockCommand(CommandWrapper::STATUS_OK, "Output");
    result = wrapper->executeCommand(emptyArgsCmd, "");
    EXPECT_EQ(result, "200 Ok\n\nOutput\n");
    delete emptyArgsCmd;
}

// Test output already ending with newline
TEST_F(CommandWrapperTest, OutputWithTrailingNewline) {
    MockCommand* cmd = new MockCommand(CommandWrapper::STATUS_OK, "Output with newline\n");
    string result = wrapper->executeCommand(cmd, "");
    // The formatOutput should not add another newline if output already ends with one
    EXPECT_EQ(result, "200 Ok\n\nOutput with newline\n");
    delete cmd;
}