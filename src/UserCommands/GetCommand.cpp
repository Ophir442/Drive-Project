#include "GetCommand.h"

// Constructor
GetCommand::GetCommand(IdataBaseHandler* dataBase)
    : dataBase(dataBase) // initialize members after ':'
{
}

// Destructor
GetCommand::~GetCommand() // Destructor
{
    // Clean up resources
    delete dataBase;
}

// Validate file name
bool GetCommand::isValid(string fileName) const
{
    // Check if the file name is not empty
    if (fileName.empty()) {
        return false;
    }
    // else, all checks passed
    return true;
}
// Execute the command
void GetCommand::execute(vector<string> args) const
{
    // Validate arguments
    if (args.size() != 1 || !isValid(args[0])) {
        throw exception();
    }
    // Extract argument
    string filename = args[0];
    // Retrieve file content from database
    string fileContent = dataBase->getContent(filename);
    // Display file content
    cout << fileContent << endl;
}