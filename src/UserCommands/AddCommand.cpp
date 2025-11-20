#include "AddCommand.h"

#include "IFileSystem.h"
#include "ICompression.h"

AddCommand::AddCommand(IFileSystem* fileSystem, ICompression* compression)
    : fileSystem(fileSystem), compression(compression)  // initialize members
{
}


