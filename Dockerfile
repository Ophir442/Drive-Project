FROM gcc:latest

# installing cmake
RUN apt-get update && apt-get install -y cmake

# configure the working directory inside the container
WORKDIR /usr/src

# copying all source files to the working directory
COPY . .

# setting an environment variable for the database directory
ENV STORAGE_DIR=/usr/src/file_storage

# create the database directory
# the -p flag creates parent directories as needed and makes no error if the directory already exists
RUN mkdir -p $STORAGE_DIR

# we use cmake to build the project
RUN cmake . && make 

# run tests
CMD ["./runTests"]