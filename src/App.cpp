#include "App.h"


App::App() {
    // acces environment variables and pass them to FolderManager, AddCommand constructor

    // Initialize database handler
    database = new FolderManager();

    // Initialize compressors map - which arguments to pass?
    compressors["RLE"] = new RLEcompressor(/*arguments*/);

    // Initialize commands map
    commands["add"] = new AddCommand(database, compressors["RLE"]);
    commands["get"] = new GetCommand(database, compressors["RLE"]);
    commands["search"] = new SearchCommand(database);

    // Initialize listeners vector
    listeners.push_back(new CLIManager());

    // Initialize output handler
    output = new CLIManager();
}


void App::run() {
    // Implementation of the loop shown in the middle of the whiteboard UML
    while (true) {
        // Display menu
        output->displayCommands(commands);

        // Listen for input. Assuming single input listener for simplicity
        // later we need to change it!!!!
        vector<string> commandAndArgs = listeners[0]->getCommandAndArgs(); // get command and its arguments
        string commandName = commandAndArgs[0]; // first element is the command name
        vector<string> args(commandAndArgs.begin() + 1, commandAndArgs.end());  // extract arguments
        // try to find the command in the map and execute it
        try { 
            commands[commandName]->execute(args);
        }
        catch (...) { // catch all exceptions e.g., invalid command
            // dont display any error message, just go back to the start of the loop
            continue; 
        }
    }
}

int main() {
    App app = App();
    app.run();
    return 0;
}