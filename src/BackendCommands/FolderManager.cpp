#include "FolderManager.h"
#include <iomanip>
#include <fstream>
#include <sstream>
#include <system_error>

string sha256(const string& str) {
    unsigned char hash[SHA256_DIGEST_LENGTH];
    SHA256_CTX sha256;
    SHA256_Init(&sha256);
    SHA256_Update(&sha256, str.c_str(), str.length());
    SHA256_Final(hash, &sha256);
    stringstream ss;
    for (int i = 0; i < SHA256_DIGEST_LENGTH; i++) {
        ss << std::hex << std::setw(2) << std::setfill('0') << (int)hash[i];
    }
    return ss.str();
}

FolderManager::FolderManager(const filesystem::path& mainStorage, const filesystem::path& folderForLogicalNames, const filesystem::path& logicalNames) : mainStorage(mainStorage), folderForLogicalNames(folderForLogicalNames), logicalNames(logicalNames) {
    if (!filesystem::exists(folderForLogicalNames / logicalNames)) {
        std::ofstream out(folderForLogicalNames / logicalNames);
    }
    ifstream in(folderForLogicalNames / logicalNames);
    if (!in.is_open()) {
        throw exception();
    }
    string logicalName;
    while (getline(in, logicalName)) {
        if (logicalName.empty()) {
            continue;
        }
        string physicalName = sha256(logicalName);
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
    string physicalName = sha256(fileName);
    logicToPhysicalName.insert({fileName, physicalName});
    filesystem::path fullFilePath = filePath / physicalName;
    ofstream out(fullFilePath, ios::binary);
    if (!out.is_open()) {
        return false;
    }
    out << content;
    out.close();
    if (!out) {         
        return false;
    }
    ofstream out(logicalNames, std::ios::app);
    if (!out.is_open()) {
        deleteFile(fileName);
        return false;
    }
    out << fileName << '\n';
    return true;
}

bool FolderManager::deleteFile(const string fileName) {
    return false;
}

vector<string> FolderManager::getAllFileNames() {
    for (const auto& entry : logicToPhysicalName) {
        cout << entry.first << endl;
    }
}

string FolderManager::getContent(const string fileName) {
    if (!logicToPhysicalName.count(fileName)) {
        throw exception();
    }
    string physicalName = logicToPhysicalName[fileName];
    filesystem::path fullPath = mainStorage / physicalName;
    std::ifstream in(fullPath, std::ios::binary);
    if (!in.is_open()) {
        throw exception();
    }
    stringstream buffer;
    buffer << in.rdbuf();
    return buffer.str();
}
