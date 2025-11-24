# Advanced System Programming - Exercise 1 (RLE Compression)

## Description
<<<<<<< HEAD
This is a CLI program that lets you save files with compression. We used the *RLE* algorithm to compress text.
=======
This is a CLI program that lets you save files with compression (like google drive). We used the **RLE** algorithm to compress text (for example, `AAABBB` becomes `3/A3/B`).
>>>>>>> ee13322efecfadbf174b7845b359c47546ab5c15

We built the project using *C++, **CMake, and **Docker. We also followed **SOLID principles* and *Loose Coupling* to make sure the code is easy to change later(you will see it soon).

## Project Structure
* src/: The main source code, organized into folders:
    * UserCommands/: Contains the logic for the add, get, and search commands.
    * BackendCommands/: Contains the logic for saving files (FolderManager) and the compression algorithm (RLE).
    * IO/: Handles user input and printing to the screen (CLIManager).
* tests/: Unit tests (using Google Test).
* realStorage/: The folder where files are actually saved on your computer.

## How to Build and Run
*Build the image:*
   ```bash
docker-compose up --build app
docker-compose run --rm app


An exampale of how it should look like:

hello
add hello1 hello
get hel
get hello1
hello
search h
hello1
add hello2 h e l l o
get hello2
h e l l o
search
search
hello2
search h
hello1
hello2
get  hello1
