#ifndef SAFEQUEUE_H
#define SAFEQUEUE_H

#include <queue>
#include <mutex>
#include <condition_variable>
#include "../BackendCommands/IRunnable.h" // שים לב לנתיב, עדכן בהתאם למיקום הקובץ אצלך

class SafeQueue {
private:
    std::queue<IRunnable*> m_queue;
    std::mutex m_mutex;
    std::condition_variable m_cond;
    bool m_running;

public:
    SafeQueue();
    ~SafeQueue();

    // הוספת משימה (מצביע ל-Runnable)
    void enqueue(IRunnable* item);

    // שליפת משימה. מחזיר מצביע ל-Runnable או nullptr אם התור נסגר.
    IRunnable* dequeue();

    // בדיקה אם התור ריק
    bool isEmpty();

    // סגירת התור
    void shutdown();
};

#endif // SAFEQUEUE_H