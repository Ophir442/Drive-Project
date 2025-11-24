# Advanced System Programming - Exercise 1 (RLE Compression)

## Description
This is a CLI program that lets you save files with compression (like google drive). We used the **RLE** algorithm to compress text (for example, `AAABBB` becomes `3/A3/B`).

We built the project using **C++**, **CMake**, and **Docker**. We also followed **SOLID principles** and **Loose Coupling** to make sure the code is easy to change later.

## Project Structure
* `src/`: The main source code, organized into folders:
    * `UserCommands/`: Contains the logic for the `add`, `get`, and `search` commands.
    * `BackendCommands/`: Contains the logic for saving files (`FolderManager`) and the compression algorithm (`RLE`).
    * `IO/`: Handles user input and printing to the screen (`CLIManager`).
* `tests/`: Unit tests (using Google Test).
* `realStorage/`: The folder where files are actually saved on your computer.

## How to Build and Run

### Option 1: Using Docker (Easiest)
We created a Dockerfile that installs everything for you.

1. **Build the image:**
   ```bash
   docker build -t my-rle-app .


