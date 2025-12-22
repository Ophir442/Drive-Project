#ifndef THREADPOOLEXECUTOR_H
#define THREADPOOLEXECUTOR_H

#include "IExecutor.h"
#include "ThreadPool.h" 

class ThreadPoolExecutor : public IExecutor {
private:
    ThreadPool m_pool;

public:
    ThreadPoolExecutor(size_t numThreads = 5);
    virtual ~ThreadPoolExecutor() = default;

    // add the task to the thread pool (by pointer)
    void execute(IRunnable& task) override;
    
    void shutdown();
};

#endif // THREADPOOLEXECUTOR_H