#include "CLIManager.h"

using namespace std;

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
