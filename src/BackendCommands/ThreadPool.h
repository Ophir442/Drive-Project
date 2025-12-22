#ifndef THREADPOOL_H
#define THREADPOOL_H

#include <vector>
#include <thread>
#include "SafeQueue.h"
#include "../BackendCommands/IRunnable.h"

class ThreadPool {
private:
    std::vector<std::thread> m_workers;
    SafeQueue m_tasks;
    bool m_stopped;

    void workerRoutine();

public:
    ThreadPool(size_t numThreads = std::thread::hardware_concurrency());
    ~ThreadPool();

    void addTask(IRunnable* task);
    void shutdown();
};

#endif // THREADPOOL_H