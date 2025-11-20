#include "App.h"
#include "UserCommands/AddCommand.h"
#include "UserCommands/GetCommand.h"
#include "UserCommands/SearchCommand.h"
// Include other necessary headers

#include <vector>
#include <map>
#include <string>

App::App() {
    // Initialize commands map
    commands["add"] = new AddCommand(/*arguments */);
    commands["get"] = new GetCommand(/*arguments */);
    commands["search"] = new SearchCommand(/*arguments */);

    // Initialize compressors map
    compressors["RLE"] = new RLEcompressor(/*arguments*/);

    // Initialize listeners vector
    listeners.push_back(new CLIManager(/*arguments*/));

    // Initialize output handler
    output = new CLIManager(/*arguments*/);

    // Initialize database handler
    database = new FolderManager();
}


void App::run() {
    // Implementation of the loop shown in the middle of the whiteboard UML
    while (true) {
        // Display menu
        output->displayCommands(commands);

        // Listen for input. Assuming single input listener for simplicity
        // later we need to change it!!!!
        string commandName = listeners[0]->getCommand();
        // try to find the command in the map and execute it
        try { 
            commands[commandName]->execute();
        }
        catch (...) { // catch all exceptions e.g., invalid command
            output->displayOutput("Invalid command. Please try again."); // maybe different message
            continue; // go back to the start of the loop
        }
    }
}