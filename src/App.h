#ifndef APP_H
#define APP_H

#include <map>
#include <string>
#include <vector>
#include <cstdlib> // for getenv

#include "CLIManager.h"
#include "Icompressor.h"
#include "AddCommand.h"
#include "GetCommand.h"
#include "SearchCommand.h"
#include "RLEcompressor.h"
#include "FolderManager.h"
#include "CommandWrapper.h"

using namespace std;

class App {
private:
    // a map of all possible commands
    map<string, ICommands*> commands; 

    // a map of all compressors
    map<string, Icompressor*> compressors;
    // a list of all listeners
    vector<IInput*> listeners;
    // output handler
    Ioutput* output; 
    // Data Base handler
    IdataBaseHandler* database;


public:
    App(IdataBaseHandler* dbHandler, Ioutput* output); // Constructor to initialize maps/listeners
    void run(); // The while(true) loop from EPIC 3
};

#endif