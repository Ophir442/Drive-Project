#include "CommandWrapper.h"

// Initialize static map
map<int, string> CommandWrapper::statusMessages = CommandWrapper::initStatusMessages();

map<int, string> CommandWrapper::initStatusMessages() {
    map<int, string> messages;
    messages[STATUS_OK] = "200 Ok";
    messages[STATUS_CREATED] = "201 Created";
    messages[STATUS_NO_CONTENT] = "204 No Content";
    messages[STATUS_BAD_REQUEST] = "400 Bad Request";
    messages[STATUS_NOT_FOUND] = "404 Not Found";
    messages[STATUS_INTERNAL_SERVER_ERROR] = "500 Internal Server Error";
    return messages;
}

CommandWrapper::CommandWrapper() {
}

pair<string, int> CommandWrapper::captureOutput(function<int()> func) {
    stringstream buffer;
    streambuf* old = cout.rdbuf(buffer.rdbuf()); // Redirect cout to buffer
    int status;
    try {
        status = func();
    } catch (...) {
        cout.rdbuf(old); // Restore cout in case of exception
        throw;
    }
    cout.rdbuf(old); // Restore cout
    return {buffer.str(), status};
}

string CommandWrapper::executeCommand(ICommands* command, const string& args) {
    if (command == nullptr) {
        return formatOutput(STATUS_BAD_REQUEST, "");
    }
    
    int statusCode;
    pair<string, int> capturedData;
    
    try {
        // Capture the output from the command's execute method
        // NOTE: This assumes command->execute() returns an int status code
        capturedData = captureOutput([&]() -> int {
            return command->execute(args);
        });
        
        // Determine status code from the command's return value
        statusCode = capturedData.second;
        
    } catch (const runtime_error& e) {
        // Logical error - file not found, etc. 
        return formatOutput(STATUS_INTERNAL_SERVER_ERROR, "");
    } catch (...) {
        // Bad request - invalid command format
        return formatOutput(STATUS_BAD_REQUEST, "");
    }
    
    return formatOutput(statusCode, capturedData.first);
}

string CommandWrapper::formatOutput(int statusCode, const string& capturedData) {
    string output = statusMessages[statusCode];
    
    // For successful operations with output data (200 Ok), append the data after two newlines
    if (statusCode == STATUS_OK && !capturedData.empty()) {
        output += "\n\n" + capturedData;
    }
    
    // Add newline at the end (as per requirement - all output ends with newline)
    if (output.empty() || output.back() != '\n') {
        output += "\n";
    }
    
    return output;
}