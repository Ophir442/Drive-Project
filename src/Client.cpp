    #include "Client.h"

    Client::Client(const string& serverIP, int serverPort, CLIManager cliManager)
        : serverIP(serverIP), serverPort(serverPort), cliManager(cliManager) {
    }

    void Client::send(int sock, const string& msg) {
        int totalSent = 0;
        int msgLen = msg.size();
        while (totalSent < msgLen) {
            int sent = ::send(sock, msg.c_str() + totalSent, msgLen - totalSent, 0);
            if (sent == -1) {
                throw exception(); // Failed to send data to server
            }
            totalSent += sent;
        }
    }

    string Client::receive(int sock) {
        // this method will be used to receive the length of the incoming message 
        char lengthBuffer[8];
        int bytesReceived = ::recv(sock, lengthBuffer, sizeof(lengthBuffer), 0);
        if (bytesReceived == -1) {
            throw exception(); // Failed to receive data from server
        } else if (bytesReceived == 0) {
            throw exception(); // Connection closed by server
        }
        int messageLength = stoi(string(lengthBuffer, bytesReceived));
        return receive(sock, messageLength);
    }

    string Client::receive(int sock, int length) {
        // this method will be used to receive the actual message based on the length received  
        string receivedData;
        int totalReceived = 0;
        while (totalReceived < length) {
            char buffer[4096];
            int toReceive = min(static_cast<int>(sizeof(buffer)), length - totalReceived);
            int received = ::recv(sock, buffer, toReceive, 0);
            if (received == -1) {
                throw exception(); // Failed to receive data from server
            } else if (received == 0) {
                throw exception(); // connection closed
            }
            receivedData.append(buffer, received);
            totalReceived += received;
        }
        return receivedData;
    }

    void Client::run() {  
        int sock = socket(AF_INET, SOCK_STREAM, 0);
        if (sock == -1) {
            throw exception(); // Failed to create socket
        }
        cout << "the socker is created" << endl;
        cout << "server port: " << serverPort << endl;
        sockaddr_in serverAddr;
        memset(&serverAddr, 0, sizeof(serverAddr));
        serverAddr.sin_family = AF_INET;
        serverAddr.sin_port = htons(serverPort);
        cout << "the port is set" << endl;
        cout << "server ip: " << serverIP << endl;
        if (inet_pton(AF_INET, serverIP.c_str(), &serverAddr.sin_addr) <= 0) {
            close(sock);
            throw exception(); // Invalid server IP address
        }
        cout << "the address is set" << endl;

        if (connect(sock, (sockaddr*)&serverAddr, sizeof(serverAddr)) == -1) {
            close(sock);
            throw exception(); // Failed to connect to server
        }
        cout << "connected to server" << endl;

        try {
            int i = 0;
            while (true) {
                cout << "Client loop iteration: " << i++ << endl;
                // Clear message for each new command
                string message = "";
                
                // Get command from CLI
                vector<string> vectorMessage = cliManager.getCommandAndArgs();
                
                // Build message from command parts
                for (const string& part : vectorMessage) {
                    message += part + " ";
                }
                cout << "Built message: " << message << endl;

                // Remove trailing space and add newline
                if (!message.empty() && message.back() == ' ') {
                    message.pop_back();
                }
                message += "\n";

                cout << "Final message to send: " << message << endl;
                
                // Send command to server
                send(sock, message);

                cout << "Message sent to server, waiting for response..." << endl;
                
                // Receive response from server
                string response = receive(sock);

                cout << "Response received from server." << endl;
                
                // Display response to user
                cliManager.displayOutput(response);
            }
        } catch (const exception& e) {
            close(sock);
            throw; // Rethrow exception to be handled by caller  
        }
        
        close(sock);
    }

    int main(int argc, char* argv[]) {
        if (argc != 3) {
            throw exception(); // Invalid arguments
        }

        string serverIP = argv[1];
        int serverPort = stoi(argv[2]);
        
        map<string, ICommands*> commands;
        CLIManager cliManager(commands);
        
        Client client(serverIP, serverPort, cliManager);
        try {
            client.run();
        } catch (const exception& e) {

        }

        return 0;
    }