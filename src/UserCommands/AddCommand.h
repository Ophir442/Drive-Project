#ifndef AddCommand_H
#define AddCommand_H

#include "Icommand.h"

#include <stdexcept> // for std::Invalid_argument

class AddCommand : public ICommands
{
private:
    /* data */
public:
    AddCommand(); // constructor

    ~AddCommand(); // destructor

    // the actual execution of the command "add"
    void execute() const; // throw exceprion for invalid input or file operation errors.
    
    // validate the input for "add" command
    char* validateInput(char* input) const; 

    // add file to database (using the Database handler)
    void addFileToDatabase(const char* filename, const char* content) const;
};

#endif