#ifndef IINPUT_H
#define IINPUT_H

using namespace std;
#include <string>

// Interface decleration
class IInput {

public:

    // Reads and parses a command from input, returns the command name.
    virtual string getCommand() = 0;

    // Returns true if the given command is valid (used for error handling).
    virtual bool isValid(string) = 0;

    // no need for constructor in Interfaces.
    // virtual destructor (every Interface should have a virtual destructor)
    virtual ~IInput() = default;
};

#endif
