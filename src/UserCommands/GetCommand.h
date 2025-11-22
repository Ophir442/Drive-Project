#ifndef GETCOMMAND_H
#define GETCOMMAND_H

#include "Icommand.h"
#include "IdataBAseHandler.h"
#include <string>
#include <vector>

using namespace std;

class IdataBAseHandler; // forward declaration

class GetCommand : public ICommands
{
private:

    IdataBaseHandler* dataBase; // pointer to data base handler
    
    // Returns true if the given file name is valid (used for error handling).
    bool isValid(string fileName) const;

public:
    GetCommand(IdataBaseHandler* dataBase); // constructor
    
    ~GetCommand(); // destructor
    
    // the actual execution of the command "get"
    void execute(vector<string> args) const override; // throw exception for invalid input or file
};

#endif // GETCOMMAND_H