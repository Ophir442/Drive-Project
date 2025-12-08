#include "CSIO.h"
#include <vector>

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
    vector<string> result;
    int pos = 0;
    while ((pos = receivedData.find(' ')) != string::npos) {
        result.push_back(receivedData.substr(0, pos));
        receivedData.erase(0, pos + 1);
    }
    result.push_back(receivedData); // Add the last part after the final space
    return result;
}

// CSIO::~CSIO() {
//     close(clientSocket);
// }

