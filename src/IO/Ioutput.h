#ifndef IOUTPUT_H
#define IOUTPUT_H

using namespace std;

#include <string>

class Ioutput {
    
    public:
    
    virtual void displayCommands(string command) = 0;
    
    virtual void displayOutput(string output) = 0;
    
    virtual ~Ioutput() = default;
};

#endif