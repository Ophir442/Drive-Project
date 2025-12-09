#include "FolderManager.h"

string encodeFilename(const string& fileName) {
    string result;
    for (unsigned char c : fileName) {
        result += to_string((int)c) + "_"; 
    }
    return result;
}


FolderManager::FolderManager(const filesystem::path& mainStorage, const filesystem::path& folderForLogicalNames)
 : mainStorage(mainStorage), folderForLogicalNames(folderForLogicalNames) {
    if (!filesystem::exists(folderForLogicalNames / LOGICAL_NAMES)) {
        std::ofstream out(folderForLogicalNames / LOGICAL_NAMES);
    }
    ifstream in(folderForLogicalNames / LOGICAL_NAMES);
    if (!in.is_open()) {
        printf("Could not open logical names file\n");
        throw exception();
    }
    string logicalName;
    while (getline(in, logicalName)) {
        if (logicalName.empty()) {
            continue;
        }
        string physicalName = encodeFilename(logicalName);
        logicToPhysicalName.insert({logicalName, physicalName});
    }
}

bool FolderManager::isExists(const string fileName) {
    return logicToPhysicalName.count(fileName) == 1;
}

bool FolderManager::insertFile(const string fileName, const string content, const filesystem::path filePath) {
    if (isExists(fileName)) {
        return false;
    }
    string physicalName = encodeFilename(fileName);
    logicToPhysicalName.insert({fileName, physicalName});
    filesystem::path fullFilePath = filePath / physicalName;
    ofstream out1(fullFilePath, ios::binary);
    if (!out1.is_open()) {
        return false;
    }
    out1 << content;
    out1.close();
    if (!out1) {         
        return false;
    }
    ofstream out(folderForLogicalNames / LOGICAL_NAMES, std::ios::app);
    if (!out.is_open()) {
        deleteFile(fileName);
        return false;
    }
    out << fileName << '\n';
    return true;
}

bool FolderManager::deleteFile(const string fileName) {
    if (!isExists(fileName)) {
        return false;
    }
    string physicalName = logicToPhysicalName[fileName];
    filesystem::path fullPath = mainStorage / physicalName;
    error_code ec;
    filesystem::remove(fullPath, ec);
    if (ec) {
        // printf("Error deleting file %s: %s\n", fullPath.c_str(), ec.message().c_str());
        return false;
    }
    logicToPhysicalName.erase(fileName);
    // Rewrite the logical names file
    ofstream out(folderForLogicalNames / LOGICAL_NAMES);
    if (!out.is_open()) {
        return false;
    }
    for (const auto& entry : logicToPhysicalName) {
        out << entry.first << '\n';
    }
    return true;
}

vector<string> FolderManager::getAllFileNames() {
    vector<string> result;
    for (const auto& entry : logicToPhysicalName) {
        result.push_back(entry.first);
    }
    return result;
}

string FolderManager::getContent(const string fileName) {
    if (!logicToPhysicalName.count(fileName)) {
        printf("File %s does not exist in the database\n", fileName.c_str());
        throw exception();
    }
    string physicalName = logicToPhysicalName[fileName];
    filesystem::path fullPath = mainStorage / physicalName;
    ifstream in(fullPath, ios::binary);
    if (!in.is_open()) {
        printf("Could not open file %s\n", fullPath.c_str());
        throw exception();
    }
    stringstream buffer;
    buffer << in.rdbuf();
    return buffer.str();
}
