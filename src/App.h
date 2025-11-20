#ifndef APP_H
#define APP_H

#include <map>
#include <string>
#include <vector>
// Include your interfaces
#include "UserCommands/Icommand.h" 

using namespace std;

class App {
private:
    // a map of all possible commands
    map<string, ICommands*> commands; 

    // a map of all compressors
    map<string, ICompressor*> compressors;
    // a list of all listeners
    vector<IListener*> listeners;
    // output handler
    IOutput* output; 
    // Data Base handler
    IDatabase* database;


public:
    App(); // Constructor to initialize maps/listeners
    void run(); // The while(true) loop from EPIC 3
};

#endif