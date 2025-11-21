#include "AddCommand.h"

#include "IFileSystem.h"
#include "ICompression.h"


// Constructor
AddCommand::AddCommand(IFileSystem* fileSystem, ICompression* compression)
    : fileSystem(fileSystem), compression(compression)  // initialize members after ':' for efficiency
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

    // Check if the file name is not empty
    if (args[0].empty()) {
        return false;
    }

    // Check if there are spaces in the file name
    if (args[0].find(' ') != string::npos) {
        return false;
    }

    // Check if the file name already exists in the database
    if (fileSystem->fileExists(args[0])) {
        return false;
    }

    // else, all checks passed
    return true;
}

AddCommand::execute(vector<string> args) const // Execute the command
{
    // Validate arguments
    if (!isValid(args)) {
        throw invalid_argument();
    }
    // Extract arguments
    string filename = args[0];
    string content = args[1];

    // Compress the content before adding to the database
    string compressedContent = compression->compress(content);

    // Add file to database
    addFileToDatabase(filename, compressedContent);
}
