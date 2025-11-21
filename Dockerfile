FROM gcc:latest

# installing cmake
RUN apt-get update && apt-get install -y cmake

# configure the working directory inside the container
WORKDIR /usr/src

# copying all source files to the working directory
COPY . .

# we use cmake to build the project
RUN cmake . && make 

# run tests
CMD ["./runTests"]