#ifndef CLIENT_H
#define CLIENT_H
#include "CLIManager.h"
#include "Icommand.h"
#include "AddCommand.h"
#include "GetCommand.h"
#include "SearchCommand.h"
#include "DeleteCommand.h"
#include "RLEcompressor.h"
#include "IdataBaseHandler.h"
#include "FolderManager.h"
#include <sys/socket.h>
#include <arpa/inet.h>
#include <unistd.h>
#include <cstring>
#include <netdb.h>  // For gethostbyname
using namespace std;
class Client {
    
private:

    CLIManager cliManager;

    string serverIP;
    
    int serverPort;

public:
    
    Client(const string& serverIP, int serverPort, CLIManager cliManager);
    
    void send(int sock, const string& msg);
    
    string receive(int sock);
    
    string receive(int sock, int length);


    void run();
    
};
#endif // CLIENT_H