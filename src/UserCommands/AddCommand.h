#ifndef AddCommand_H
#define AddCommand_H

#include "Icommand.h"
#include "IdataBaseHandler.h"
#include "Icompressor.h"
#include "CLIManager.h"
#include <string>
#include <vector>
#include <cstdlib> // for getenv
#include <filesystem>

using namespace std;

class IdataBaseHandler; // forward declaration
class Icompressor; // forward declaration

class AddCommand : public ICommands
{
private:
    IdataBaseHandler* dataBase; // pointer to data base handler
    Icompressor* compressor; // pointer to compression handler

    // Returns true if the given arguments are valid (used for error handling).
    bool isValid(string fileName, string content) const;

public:
    AddCommand(IdataBaseHandler* dataBase, Icompressor* compressor); // constructor

    ~AddCommand(); // destructor

    // the actual execution of the command "add"
    void execute(string args) const; // throw exception for invalid input or file operation errors.
};

#endif // AddCommand_H