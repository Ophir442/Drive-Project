<<<<<<< HEAD
#include "FolderManager.h"
#include <iomanip>
#include <fstream>
#include <sstream>
#include <system_error>

string sha256(const string& str) {
    unsigned char hash[SHA256_DIGEST_LENGTH];
    SHA256_CTX sha256;
    // SHA256_Init(&sha256);
    // SHA256_Update(&sha256, str.c_str(), str.length());
    // SHA256_Final(hash, &sha256);
    stringstream ss;
    for (int i = 0; i < SHA256_DIGEST_LENGTH; i++) {
        ss << std::hex << std::setw(2) << std::setfill('0') << (int)hash[i];
    }
    return ss.str();
}

FolderManager::FolderManager(const filesystem::path& mainStorage, const filesystem::path& folderForLogicalNames)
 : mainStorage(mainStorage), folderForLogicalNames(folderForLogicalNames) {
    if (!filesystem::exists(folderForLogicalNames / LOGICAL_NAMES)) {
        std::ofstream out(folderForLogicalNames / LOGICAL_NAMES);
    }
    ifstream in(folderForLogicalNames / LOGICAL_NAMES);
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
    return false;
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
=======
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
    return false;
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
>>>>>>> GOOG-67-CLIManager-tests
