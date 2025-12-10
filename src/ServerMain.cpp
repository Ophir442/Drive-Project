#include "Server.h"
#include "FolderManager.h"
#include <iostream>

using namespace std;

int main(int argc, char* argv[]) {
    if (argc != 2) {
        throw exception(); // Invalid arguments
    }
    int serverPort = stoi(argv[1]);
    filesystem::path mainStorage = getenv("DRIVE_STORAGE");
    filesystem::path folderForLogicalNames = getenv("DRIVE_FILE_NAMES");
    IdataBaseHandler* dbHandler = new FolderManager(mainStorage, folderForLogicalNames);
    ClientThreadExecutor* executor = new ClientThreadExecutor();
    Server server(serverPort, dbHandler, executor);
    server.run();
    return 0;
}