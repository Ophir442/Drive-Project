#include "ClientThreadExecutor.h"


ClientThreadExecutor::ClientThreadExecutor() = default;

void ClientThreadExecutor::execute(IRunnable &clientHandler) {
    // create a new thread for each client connection and run the client handler
    std::thread clientThread([&clientHandler]() {
        clientHandler.run();
    });
    
    // join the thread to ensure it completes before exiting the function
    clientThread.join();
}
