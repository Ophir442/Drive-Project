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
include_directories(src/BackendCommands) 

# Add the executable with the CORRECT paths
add_executable(runTests 
    src/BackendCommands/RLEcompressor.cpp 
    tests/compressor.cpp
)

target_link_libraries(runTests gtest_main)