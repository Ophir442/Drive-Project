#ifndef IOUTPUT_H
#define IOUTPUT_H

using namespace std;

#include <string>
// Interface declaration
class Ioutput {

public:

    // Prints a single command name (used when listing all supported commands).
    virtual void displayCommands(string command) const = 0;

    // Prints a general output line to the user (results, messages, etc.).
    virtual void displayOutput(string output) const = 0;
    
    // no need for constructor in Interfaces.
    // virtual destructor (every Interface should have a virtual destructor)
    virtual ~Ioutput() = default;
};

#endif
