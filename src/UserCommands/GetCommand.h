#ifndef GETCOMMAND_H
#define GETCOMMAND_H

#include "Icommand.h"
#include "IdataBAseHandler.h"
#include "Icompressor.h"
#include <string>
#include <vector>

using namespace std;

class IdataBAseHandler; // forward declaration
class Icompressor; // forward declaration

class GetCommand : public ICommands
{
private:

    IdataBaseHandler* dataBase; // pointer to data base handler
    Icompressor* compressor; // pointer to compression handler
    
    // Returns true if the given file name is valid (used for error handling).
    bool isValid(string fileName) const;

public:
    GetCommand(IdataBaseHandler* dataBase, Icompressor* compressor); // constructor
    
    ~GetCommand(); // destructor
    
    // the actual execution of the command "get"
    void execute(vector<string> args) const override; // throw exception for invalid input or file
};

#endif // GETCOMMAND_H