#ifndef RLECOMPRESSOR_H
#define RLECOMPRESSOR_H

#include <string>
using namespace std;

string compressFile(string unCompressedContent); // Returns the compressed content
string decompressFile(string compressedContent); // Returns the decompressed content

#endif