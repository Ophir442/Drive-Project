    #include "SearchCommand.h"

    // Constructor
    SearchCommand::SearchCommand(IdataBAseHandler* dataBase)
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
        vector<string> matchingFiles = dataBase->get(fileContent);
        // Display matching file names
        for (const string& filename : matchingFiles) {
            cout << filename << endl;
        }
    }