#ifndef THREADPOOL_H
#define THREADPOOL_H

#include <vector>
#include <thread>
#include "SafeQueue.h"
#include "../BackendCommands/IRunnable.h"

class ThreadPool {
private:
    std::vector<std::thread> m_workers; // vector of worker threads
    SafeQueue m_tasks;                  // thread-safe queue of tasks
    bool m_stopped;                     // indicates if the pool is stopped

    void workerRoutine();               // routine for each worker thread. private for internal use only

public:
    ThreadPool(size_t numThreads = 5); // default to 5 threads
    ~ThreadPool();

    void addTask(IRunnable* task);
    void shutdown();
};

#endif // THREADPOOL_H