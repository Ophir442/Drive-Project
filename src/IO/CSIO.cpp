#include "CSIO.h"

CSIO::CSIO(int clientSocket) : clientSocket(clientSocket) {
}

vector<string> CSIO::getCommandAndArgs() {
    string receivedData;
    while (true) {
        char buffer[4096];
        int bytesReceived = ::recv(clientSocket, buffer, sizeof(buffer), 0);
        if (bytesReceived == -1) {
            throw exception(); // Failed to receive data from client
        } else if (bytesReceived == 0) {
            throw exception(); // Connection closed by client
        }
        receivedData.append(buffer, bytesReceived);
        // Check if we have received a full command (ending with newline)
        if (!receivedData.empty() && receivedData.back() == '\n') {
            receivedData.pop_back(); // Remove the newline character
            break;
        }
    }
    // Split the received data into command and arguments
    vector<string> commandAndArgs;
    // check if there is a space to separate command and arguments
    if (receivedData.find(' ') == string::npos) {
        throw exception(); // throw exception for invalid input
    }
    
    string command = receivedData.substr(0, receivedData.find(' ')); // first argument is the filename
    commandAndArgs.push_back(command); // push the command to commandAndArgs
    string arguments = receivedData.substr(receivedData.find(' ') + 1); // rest is the arguments
    commandAndArgs.push_back(arguments); // push the arguments to commandAndArgs
    return commandAndArgs;
}

// CSIO::~CSIO() {
//     close(clientSocket);
// }

