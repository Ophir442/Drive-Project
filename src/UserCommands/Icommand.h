#ifndef ICommand_H
#define ICommand_H

#include <string>
#include <vector>

using namespace std;

// Interface declaration
class ICommands {
public:
    // no need for constructor in Interfaces.
    // virtual destructor (every Interface should have a virtual destructor)
    virtual ~ICommands() = default;

    // const because it does not modify the state of the object.
    virtual void execute(vector<string> args) const = 0;
    
    // validation of arguments will be called inside of execute. no need to put in interface
};

#endif