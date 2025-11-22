#include "GetCommand.h"

// Constructor
GetCommand::GetCommand(IdataBaseHandler* dataBase, Icompressor* compressor) 
    : dataBase(dataBase), compressor(compressor) // initialize members after ':' 
{
}

// Destructor
GetCommand::~GetCommand() 
{
    // Clean up resources
    delete dataBase;
    delete compressor;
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
    string fileName = args[0];
    // Check if file exists in database
    if (!dataBase->isExists(fileName)) {
        throw exception();
    }
    try {
        // Retrieve file content from database
        string fileContent = dataBase->getContent(fileName);
        // Decompress file content before returning it
        string decompressedContent = compressor->decompressFile(fileContent);
        // Display file content
        cout << decompressedContent << endl;
    } catch (...) {
        // If any exception occurs, rethrow as a generic exception
        throw exception();
    }
}