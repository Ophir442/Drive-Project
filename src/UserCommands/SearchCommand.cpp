#include "SearchCommand.h"
#include "../IO/CLIManager.h"

// Constructor
SearchCommand::SearchCommand(IdataBaseHandler* dataBase, Icompressor* compressor)
    : dataBase(dataBase), compressor(compressor) // initialize members after ':' 
{
}


// Validate arguments
bool SearchCommand::isValid(string substr) const
{
    // Check if substr is not empty
    if (substr.empty()) {
        return false;
    }
    // else, all checks passed
    return true;
}

// Execute the command
int SearchCommand::execute(string substr) const
{
    // Validate file content
    if (!isValid(substr)) {
        return 400;          // 400 - bad request
    }
    // Search for files containing the given content
    vector<string> allFiles = dataBase->getAllFileNames();
    vector<string> matchingFiles;
    for (const string& fileName : allFiles) {
        // printf("Searching in file: %s\n", fileName.c_str());
        string fileContent = compressor->decompressFile(dataBase->getContent(fileName));
        // Check if the file content contains the search string
        if (fileContent.find(substr) != string::npos) {
            matchingFiles.push_back(fileName);
        }
        if (fileName.find(substr) != string::npos) {
            matchingFiles.push_back(fileName);
        }
    }
    if (!matchingFiles.empty()) {
        cout << matchingFiles[0]; // print the first element without leading space
        for (int i = 1; i < matchingFiles.size(); ++i) {
            cout << " " << matchingFiles[i]; // print remaining elements with leading space
        }
    }

    cout << endl;

    return 200;              // 200 - OK
}