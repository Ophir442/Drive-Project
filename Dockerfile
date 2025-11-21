FROM gcc:latest

# installing cmake
RUN apt-get update && apt-get install -y cmake

# configure the working directory inside the container
WORKDIR /usr/src

# copying all source files to the working directory
COPY . .

# compiling the C++ application
# tell g++ to compile all .cpp files from the specified directories
# and add the include paths for the header files
RUN g++ -o App \
    src/BackendCommands/*.cpp \
    src/IO/*.cpp \
    src/UserCommands/*.cpp \
    -I./src/BackendCommands \
    -I./src/IO \
    -I./src/UserCommands

# specifying the command to run the application
CMD ["./App"]