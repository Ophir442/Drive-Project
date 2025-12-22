#include "ThreadPoolExecutor.h"

ThreadPoolExecutor::ThreadPoolExecutor(size_t numThreads) 
    : m_pool(numThreads) {
}

ThreadPoolExecutor::~ThreadPoolExecutor() {
    shutdown();
}

void ThreadPoolExecutor::execute(IRunnable& task) {
    // pass the address (pointer) of the task to the Pool
    m_pool.addTask(&task);
}

void ThreadPoolExecutor::shutdown() {
    m_pool.shutdown();
}