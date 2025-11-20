#ifndef AddCommand_H
#define AddCommand_H

#include "Icommand.h"
#include "I"
#include <string>

using namespace std;

class AddCommand : public ICommands
{
private:
    
public:
    AddCommand(); // constructor

    ~AddCommand(); // destructor

    // the actual execution of the command "add"
    void execute() const; // throw exception for invalid input or file operation errors.
    
    // validate the input for "add" command
    string validateInput(string input) const; // throw exception for invalid input or file operation errors.

    // add file to database (using the Database handler)
    void addFileToDatabase(const string filename, const string content) const; // throw exception for invalid input or file operation errors.
};

#endif