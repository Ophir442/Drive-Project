    #include "SearchCommand.h"
    #include "../IO/CLIManager.h"

    // Constructor
    SearchCommand::SearchCommand(IdataBaseHandler* dataBase, Icompressor* compressor)
        : dataBase(dataBase), compressor(compressor)        // initialize members after ':' 
    {
    }
    
    // Destructor
    SearchCommand::~SearchCommand() // Destructor
    {
        // Clean up resources
        delete dataBase;
        delete compressor;
    }
    // Validate arguments
    bool SearchCommand::isValid(string fileContent) const
    {
        // Check if the file content is not empty
        if (fileContent.empty()) {
            return false;
        }
        // else, all checks passed
        return true;
    }

    // Execute the command
    void SearchCommand::execute(vector<string> args) const
    {
        // Combine args into a single string representing file content
        string substr = CLIManager::parseVecIntoString(args);
        // Validate file content
        if (!isValid(substr)) {
            throw exception();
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
        }
        // Display matching file names
        for (const string& fileName : matchingFiles) {
            cout << fileName << endl;
        }
    }