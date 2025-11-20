#ifndef ICommand_H
#define ICommand_H

using namespace std;

// Interface declaration
class ICommands {
public:
    // no need for constructor in Interfaces.
    // virtual destructor (every Interface should have a virtual destructor)
    virtual ~ICommands() = default;

    // const because it does not modify the state of the object.
    virtual void execute(vector<string> args) const = 0;

    // Returns true if the given command and arguments are valid (used for error handling).
    virtual bool isValid(vector<string> args) = 0;
    
};

#endif