# Advanced System Programming - Exercise 1 (RLE Compression)

## Description
This is a CLI (Command Line Interface) program that lets you save files with compression. We used the **RLE (Run-Length Encoding)** algorithm to compress text (for example, `AAABBB` becomes `3/A3/B`).

We built the project using **C++**, **CMake**, and **Docker**. We also followed **SOLID principles** and **Loose Coupling** to make sure the code is easy to change later.

## Project Structure
* `src/`: All our .cpp and .h files.
* `tests/`: Unit tests (using Google Test).
* `realStorage/`: The folder where files are actually saved on your computer.

## How to Build and Run

### Option 1: Using Docker (Easiest)
We created a Dockerfile that installs everything for you.

1. **Build the image:**
   ```bash
   docker build -t my-rle-app .
