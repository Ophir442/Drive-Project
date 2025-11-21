#include "AddCommand.h"

#include "IFileSystem.h"
#include "ICompression.h"


// Constructor
AddCommand::AddCommand(IFileSystem* fileSystem, ICompression* compression)
    : fileSystem(fileSystem), compression(compression)  // initialize members
{
}

AddCommand::~AddCommand() // Destructor
{
    // Clean up resources
    delete fileSystem;
    delete compression;
}

AddCommand::isValid(vector<string> args) // Validate arguments
{
    // Check if the 2 arguments are provided (fileName and content)
    if (args.size() != 2) {
        return false;
    }
    // Check if the file name / content is not empty
    if (args[0].empty() || args[1].empty()) {
        return false;
    }
    // Check if the file name already exists in the database
    if (fileSystem->fileExists(args[0])) {
        return false;
    }

    return true;
}
