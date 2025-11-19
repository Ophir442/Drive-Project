#ifndef ICommand_H
#define ICommand_H

#include <stdexcept> // for std::Invalid_argument, std::allocation_error, etc.

using namespace std;

// Interface declaration
class ICommands {
public:
    // no need for constructor in Interfaces.
    // virtual destructor (every Interface should have a virtual destructor)
    virtual ~ICommands() = default;

    // const because it does not modify the state of the object.
    virtual void execute() const = 0;
    
    // validate() / displayError() methods will be implemented in derived classes and used in execute().
    // I couldnt put them here because we dont know what parameters they will take.
};

#endif