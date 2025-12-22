#include "SafeQueue.h"

SafeQueue::SafeQueue() : m_running(true) {}

SafeQueue::~SafeQueue() {
    shutdown();
}

void SafeQueue::enqueue(IRunnable* item) {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_queue.push(item);
    m_cond.notify_one();
}

IRunnable* SafeQueue::dequeue() {
    std::unique_lock<std::mutex> lock(m_mutex);
    
    // מחכה עד שיש משהו בתור או שהתור נסגר
    m_cond.wait(lock, [this]() { return !m_queue.empty() || !m_running; });

    if (m_queue.empty() || !m_running) {
        return nullptr;
    }

    IRunnable* item = m_queue.front();
    m_queue.pop();
    return item;
}

bool SafeQueue::isEmpty() {
    std::lock_guard<std::mutex> lock(m_mutex);
    return m_queue.empty();
}

void SafeQueue::shutdown() {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_running = false;
    m_cond.notify_all();
}