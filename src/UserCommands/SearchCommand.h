#ifndef SEARCHCOMMAND_H
#define SEARCHCOMMAND_H

#include "Icommand.h"
#include "IdataBaseHandler.h"
#include "GetCommand.h"
#include <string>
#include <vector>

using namespace std;

class IdataBaseHandler; // forward declaration

class SearchCommand : public ICommands
{

private:
    IdataBaseHandler* dataBase; // pointer to data base handler
    Icompressor* compressor; // pointer to compressor

    // Returns true if the given file content is valid (used for error handling).
    bool isValid(string fileContent) const;

public:
    SearchCommand(IdataBaseHandler* dataBase, Icompressor* compressor); // constructor
    
    ~SearchCommand(); // destructor
    
    // the actual execution of the command "search"
    void execute(string args) const override; // throw exception for invalid input or file
};

#endif // SEARCHCOMMAND_H
