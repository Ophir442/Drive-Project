#include "CLIManager.h"

using namespace std;

CLIManager::CLIManager(IInput* inputHandler, Ioutput* outputHandler, map<string, ICommands*> commands)
    : inputHandler(inputHandler), outputHandler(outputHandler), commands(commands) {}

void CLIManager::run() {
    while (true) {

        // Listen for input
        vector<string> commandAndArgs = inputHandler->  getCommandAndArgs(); // get command and its arguments
        string commandName = commandAndArgs[0]; // first element is the command name
        vector<string> args(commandAndArgs.begin() + 1, commandAndArgs.end());  // extract arguments

        // try to find the command in the map and execute it
        try { 
            if(!commands[commandName]->isValid(args)) { // validate command arguments
                continue; // go back to the start of the loop
            }
            commands[commandName]->execute(args);
        }
        catch (...) { // catch all exceptions e.g., invalid command
            continue; // go back to the start of the loop
        }
    }
}
vector<string> CLIManager::getCommandAndArgs() {
    vector<string> commandAndArgs;
    string stringCLIInput;
    getline(cin, stringCLIInput); // Read a full line of input from the user
    istringstream iss(stringCLIInput);
    string splitInputToWords;
    while (iss >> splitInputToWords) {
        commandAndArgs.push_back(splitInputToWords); // Split input line into words and store in vector
    }
    return commandAndArgs;
}
void CLIManager::displayCommands(map<string, ICommands*> commands) const {
    for (const pair<string, ICommands*>& nameAndCommand : commands) {
        cout << nameAndCommand.first << endl; // Display each command name
    }
}
void CLIManager::displayOutput(string output) const {
    cout << output << endl; // Display the output message
}
