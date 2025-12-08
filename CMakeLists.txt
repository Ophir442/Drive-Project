cmake_minimum_required(VERSION 3.14)
project(MyProject)

# GoogleTest requires at least C++17
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include(FetchContent)
FetchContent_Declare(
  googletest
  URL https://github.com/google/googletest/archive/03597a01ee50ed33e9dfd640b249b4be3799d395.zip
)
# For Windows: Prevent overriding the parent project's compiler/linker settings
set(gtest_force_shared_crt ON CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(googletest)

# Include the directory for your source files
include_directories(src/BackendCommands src/UserCommands src/IO src)



# --- Target 1: Server ---
add_executable(server
  src/Server.cpp

  src/App.cpp

  src/BackendCommands/RLEcompressor.cpp
  src/BackendCommands/FolderManager.cpp
  src/BackendCommands/ClientThreadExecutor.cpp
  src/IO/CLIManager.cpp
  src/IO/CSIO.cpp
  src/IO/CommandWrapper.cpp

  src/UserCommands/AddCommand.cpp
  src/UserCommands/GetCommand.cpp
  src/UserCommands/SearchCommand.cpp
  src/UserCommands/DeleteCommand.cpp
)

# --- Target 2: Client ---
add_executable(client
  src/Client.cpp

  src/App.cpp

  src/BackendCommands/RLEcompressor.cpp
  src/BackendCommands/FolderManager.cpp
  src/BackendCommands/ClientThreadExecutor.cpp
  src/IO/CLIManager.cpp
  src/IO/CSIO.cpp
  src/IO/CommandWrapper.cpp

  src/UserCommands/AddCommand.cpp
  src/UserCommands/GetCommand.cpp
  src/UserCommands/SearchCommand.cpp
  src/UserCommands/DeleteCommand.cpp
)

# --- Target 4: The Tests ---

# add_executable(runTests
#     # RLEcompressor unit tests - PASSED
#     src/BackendCommands/RLEcompressor.cpp
#     tests/tests-compressor.cpp

#     # when other tests are implemented, remove the "#" before the lines below (only lower 2 lines of each 3 lines)

#     # FileHandler unit tests - NEED TO IMPLEMENTED
#     src/BackendCommands/FolderManager.cpp
#     tests/tests-FolderManager.cpp

#     # CLIManager unit tests - NEED TO IMPLEMENTED
#     src/IO/CLIManager.cpp
#     #tests/CLIManager-tests.cpp

#     # AddCommand unit tests  - now is  IMPLEMENTing
#     #src/UserCommands/AddCommand.cpp
#     #tests/Add-tests.cpp

#     # GetCommand unit tests  - NEED TO IMPLEMENTED
#     src/UserCommands/GetCommand.cpp
#     #tests/Get-tests.cpp

#     #SearchCommand unit tests - NEED TO IMPLEMENTED
#     src/UserCommands/SearchCommand.cpp
#     #tests/Search-tests.cpp

#     #add integration tests

#     #end to end tests - NEED TO IMPLEMENT
#     #tests/main_tests.cpp
# )

# target_link_libraries(runTests gtest_main OpenSSL::SSL OpenSSL::Crypto)