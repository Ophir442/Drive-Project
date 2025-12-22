#include "ThreadPool.h"
#include <iostream>

ThreadPool::ThreadPool(size_t numThreads) : m_stopped(false) {
    for (size_t i = 0; i < numThreads; ++i) {
        m_workers.emplace_back(&ThreadPool::workerRoutine, this);
    }
}

ThreadPool::~ThreadPool() {
    shutdown();
}

void ThreadPool::addTask(IRunnable* task) {
    if (!m_stopped) {
        m_tasks.enqueue(task);
    }
}

void ThreadPool::shutdown() {
    if (m_stopped) return;
    
    m_stopped = true;
    m_tasks.shutdown();

    for (auto& worker : m_workers) {
        if (worker.joinable()) {
            worker.join();
        }
    }
}

void ThreadPool::workerRoutine() {
    while (true) {
        // SafeQueue::dequeue returns nullptr if shutdown has been called and the queue is empty
        IRunnable* task = m_tasks.dequeue();
        
        if (task == nullptr) {
            break;
        }

        try {
            task->run();
        } catch (const std::exception& e) {
            std::cerr << "ThreadPool: Exception in worker thread: " << e.what() << std::endl;
        } catch (...) {
            std::cerr << "ThreadPool: Unknown exception in worker thread." << std::endl;
        }
    }
}