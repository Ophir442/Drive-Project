#include "DeleteCommand.h"
#include <iostream>
#include <stdexcept>

DeleteCommand::DeleteCommand(IdataBaseHandler* dataBase) 
    : dataBase(dataBase) 
    {}

int DeleteCommand::execute(string args) const {
    string filename = args;

    if (!isValid(filename)) {
        return 400; // 400 - Bad Request
    }

    if (!dataBase->isExists(filename)) {
        return 404; // 404 - Not Found
    }

    bool success = dataBase->deleteFile(filename);
    if (!success) {
        return 500; // 500 - Internal Server Error
    }

    return 200; // 200 - OK
}

bool DeleteCommand::isValid(string fileName) const {
    if (fileName.empty()) {
        return false;
    }

    if (fileName.find('\0') != string::npos) {
        return false;
    }

    if (fileName.find(' ') != string::npos || fileName.find('\t') != string::npos || fileName.find('\n') != string::npos) {
        return false;
    }

    return true;
}