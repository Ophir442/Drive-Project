# Advanced System Programming - Exercise 1 (RLE Compression)

## Description
This is a CLI program that lets you save files with compression. We used the *RLE* algorithm to compress text.

We built the project using *C++, **CMake, and **Docker. We also followed **SOLID principles* and *Loose Coupling* to make sure the code is easy to change later(you will see it soon).

## Project Structure
* src/: The main source code, organized into folders:
    * UserCommands/: Contains the logic for the add, get, and search commands.
    * BackendCommands/: Contains the logic for saving files (FolderManager) and the compression algorithm (RLE).
    * IO/: Handles user input and printing to the screen (CLIManager).
* tests/: Unit tests (using Google Test).
* realStorage/: The folder where files are actually saved on your computer (But we also save your files on the docker container so that they are safe and sound.)

## How to Build and Run
### build the image:
```bash
docker-compose up --build app
```
Note: maybe after the build command you will need to press Ctrl+c (to stop the proccess) and then after you will be able to enter the run command.

### run the app in the container:
```bash
docker-compose run --rm app
```
and you are all set to go!


### A run exampale to show how it should look like:

```bash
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

```