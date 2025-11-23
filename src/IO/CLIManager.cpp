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
void CLIManager::displayCommands(vector<string> commands) const {
    // for (const string& nameOfCommand : commands) {
    //     cout << nameOfCommand << endl; // Display each command name
    // }
}
void CLIManager::displayOutput(string output) const {
    cout << output << endl; // Display the output message
}

string CLIManager::parseVecIntoString(const vector<string>& args) { //this is a static method
        string content = args[1]; // from vector of words (no spaces) to string
        for (int i = 2; i < args.size(); i++) 
            content += " " + args[i]; 
        
        return content;
    }
