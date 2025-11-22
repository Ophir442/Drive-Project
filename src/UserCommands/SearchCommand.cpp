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
        // Check if there are spaces in the file content
        if (fileContent.find(' ') != string::npos) {
            return false;
        }
        // else, all checks passed
        return true;
    }

    // Execute the command
    void SearchCommand::execute(vector<string> args) const
    {
        // Validate arguments
        if (args.size() != 1 || !isValid(args[0])) {
            throw exception();
        }
        // Extract argument
        string fileContent = args[0];
        // Search for files containing the given content
        vector<string> allFiles = dataBase->getAllFileNames();
        vector<string> matchingFiles;
        for (const string& filename : allFiles) {
            string content = dataBase->getContent(filename);
            if (content.find(fileContent) != string::npos) {
                matchingFiles.push_back(filename);
            }
        }
        // Display matching file names
        for (const string& filename : matchingFiles) {
            cout << filename << endl;
        }
    }