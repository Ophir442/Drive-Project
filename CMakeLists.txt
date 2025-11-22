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

# Include the directory where your header files are
include_directories(src/BackendCommands)        # Adjust this path as necessary (for example, "src/BackendCommands" for files that are in that folder)

# Add the executable with the CORRECT paths
add_executable(runTests                         # no need to change this line
    src/BackendCommands/RLEcompressor.cpp       # Implementation file - change to the file you want to test
    tests/compressor.cpp                        # Test file for that implementation - change accordingly   
)

target_link_libraries(runTests gtest_main)