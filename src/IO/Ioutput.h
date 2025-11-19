#ifndef IOUTPUT_H
#define IOUTPUT_H

using namespace std;

#include <string>

class Ioutput {
    
    public:
    virtual const void displayCommands(string commands) = 0;
    
    virtual const void displayOutput(string output) = 0;
    
    virtual ~Ioutput() = default;
};

#endif