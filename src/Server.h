#ifndef SERVER_H
#define SERVER_H
#include "IdataBaseHandler.h"
#include "ClientThreadExecutor.h"
#include "App.h"
#include "CSIO.h"
#include "CommandWrapper.h"
#include "ClientThreadExecutor.h"
#include <sys/socket.h>
#include <netinet/in.h>
#include <unistd.h>
#include <cstring>
using namespace std;
class Server {

private:

    int serverPort;

    IdataBaseHandler* dataBaseHandler;

    ClientThreadExecutor* executor;

public:
    
    Server(int serverPort, IdataBaseHandler* dataBaseHandler, ClientThreadExecutor* executor);
    
    void acceptClients(int serverSocket);

    void run();

};

#endif // SERVER_H