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

    // Returns true if the given arguments are valid (used for error handling).
    virtual bool isValid(vector<string> args) = 0;

public:
    AddCommand(); // constructor

    ~AddCommand(); // destructor

    // the actual execution of the command "add"
    void execute() const; // throw exception for invalid input or file operation errors.
};

#endif // AddCommand_H