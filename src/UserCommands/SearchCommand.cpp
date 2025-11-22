    #include "SearchCommand.h"

    // Constructor
    SearchCommand::SearchCommand(IdataBaseHandler* dataBase)
        : dataBase(dataBase)// initialize members after ':' 
    {
    }
    
    // Destructor
    SearchCommand::~SearchCommand() // Destructor
    {
        // Clean up resources
        delete dataBase;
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
        string fileContent;
        for (const string& arg : args) {
            fileContent += arg + " ";
        }
        // Remove trailing space
        fileContent = fileContent.substr(0, fileContent.size() - 1);
        // Validate file content
        if (!isValid(fileContent)) {
            throw exception();
        }
        // Search for files containing the given content
        vector<string> allFiles = dataBase->getAllFileNames();
        vector<string> matchingFiles;
        for (const string& fileName : allFiles) {
            string content = dataBase->getContent(fileName);
            // Check if the file content contains the search string
            if (content.find(fileContent) != string::npos) {
                matchingFiles.push_back(fileName);
            }
        }
        // Display matching file names
        for (const string& fileName : matchingFiles) {
            cout << fileName << endl;
        }
    }