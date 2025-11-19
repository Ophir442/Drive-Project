#ifndef IINPUT_H
#define IINPUT_H

using namespace std;
#include <string>

class IInput {

public:

    // Reads and parses a command from input, returns the command name.
    virtual string getCommand() = 0;

    // Returns true if the given command is invalid (used for error handling).
    virtual bool errorHandle(string) = 0;

    virtual ~IInput() = default;
};

#endif
