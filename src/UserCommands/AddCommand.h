#ifndef AddCommand_H
#define AddCommand_H

#include "Icommand.h"
#include <string>
#include <vector>

using namespace std;

class IFileSystem;
class ICompression;

class AddCommand : public ICommands
{
private:
    IFileSystem* fileSystem; // pointer to file system handler
    ICompression* compression; // pointer to compression handler

    // validate the input for "add" command. returns validated input or NULL
    string validateInput(const vector<std::string>& args) const;

    // add file to database (using the Database handler)
    // throw exception for file operation errors.
    void addFileToDatabase(const string filename, const string content) const;
public:
    AddCommand(); // constructor

    ~AddCommand(); // destructor

    // the actual execution of the command "add"
    void execute() const; // throw exception for invalid input or file operation errors.
};

#endif // AddCommand_H