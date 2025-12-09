#include "CommandWrapper.h"

// Define the static map
map<int, string> CommandWrapper::statusMessages;

// Define the static constants
const int CommandWrapper::STATUS_OK;
const int CommandWrapper::STATUS_CREATED;
const int CommandWrapper::STATUS_NO_CONTENT;
const int CommandWrapper::STATUS_BAD_REQUEST;
const int CommandWrapper::STATUS_NOT_FOUND;
const int CommandWrapper::STATUS_INTERNAL_SERVER_ERROR;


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
    statusMessages = CommandWrapper::initStatusMessages();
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
    
    pair<string, int> capturedData;
    
    // Commands return their own status codes, no exceptions expected
    try {
        capturedData = captureOutput([&]() -> int {
            return command->execute(args);
        });
    } catch (...) {
        // In case of unexpected exceptions, return internal server error
        return formatOutput(STATUS_INTERNAL_SERVER_ERROR, "");
    }
    
    return formatOutput(capturedData.second, capturedData.first);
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
