#include "AddCommand.h"

#include "IdataBaseHandler.h"
#include "Icompressor.h"


// Constructor
AddCommand::AddCommand(IdataBaseHandler* dataBase, Icompressor* compressor) 
    : dataBase(dataBase), compressor(compressor) // initialize members after ':' 
{
}

AddCommand::~AddCommand() // Destructor
{
    // Clean up resources
    delete dataBase;
    delete compressor;
}

bool AddCommand::isValid(vector<string> args) const // Validate arguments
{
    // Check if the 2 arguments are provided (fileName and content) (content can be with spaces so even 3 or more args are valid)
    if (args.size() < 2) {
        return false;
    }

    // Check if the file name is not empty
    if (args[0].empty()) {
        return false;
    }

    // Check if the file name contains null characters
    if (args[0].find('\0') != string::npos) {
        return false;
    }

    // Check if there are spaces in the file name
    if (args[0].find(' ') != string::npos || args[0].find('\t') != string::npos || args[0].find('\n') != string::npos) {
        return false;
    }

    // Check if the file name already exists in the database
    if (dataBase->isExists(args[0])) {
        return false;
    }

    // else, all checks passed
    return true;
}

void AddCommand::execute(vector<string> args) const // Execute the command
{
    // Validate arguments
    if (!isValid(args)) {
        throw exception();
    }
    // Extract arguments
    string filename = args[0];

    // for the content, we need to join all args from index 1 to end (in case content has spaces)
    vector<string> contentVec(args.begin() + 1, args.end());
    string content = CLIManager::parseVecIntoString(contentVec);

    // Compress the content before adding to the database
    string compressedContent = compressor->compressFile(content);

    // get path to storage directory from the environment variable
    filesystem::path storagePath = getenv("DRIVE_STORAGE");

    // Add file to database
    dataBase-> insertFile(filename, compressedContent, storagePath);
}
