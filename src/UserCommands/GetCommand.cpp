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
    // Check if there are any spaces in fileName
    if (fileName.find(' ') != string::npos) {
        return false;
    }
    // else, all checks passed
    return true;
}
// Execute the command
int GetCommand::execute(string fileName) const
{
    // Validate arguments
    if (!isValid(fileName)) {
        return 400;      // 400 - bad request
    }
    // Check if file exists in database
    if (!dataBase->isExists(fileName)) {
        return 404;      // 404 - file not found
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
    return 200;          // 200 - OK
}