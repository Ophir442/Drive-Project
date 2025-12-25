const net = require('net');

class WebClient {
    constructor() {
        this.serverHost = 'server'; 
        this.serverPort = 8080;
        
        this.client = new net.Socket();
        this.isConnected = false;

        this.connect();
    }

    connect() {
        this.client.connect(this.serverPort, this.serverHost, () => {
            console.log('Connected to C++ Server'); // לוג פנימי לשרת בלבד
            this.isConnected = true;
        });

        this.client.on('error', (err) => {
            console.error('Connection error:', err.message);
            this.isConnected = false;
        });

        this.client.on('close', () => {
            this.isConnected = false;
        });
    }

    /**
     * פונקציה לשליחת פקודה טקסטואלית וקבלת תשובה טקסטואלית.
     * הפונקציה לא מעבדת JSON ולא מדפיסה למסך המשתמש.
     * @param {string} command - הפקודה לשליחה (למשל "POST file content")
     * @returns {Promise<string>} - התשובה הגולמית מהשרת (למשל "201 Created")
     */
    send(command) {
        return new Promise((resolve, reject) => {
            if (!this.isConnected) {
                // ניסיון חיבור מחדש במקרה של ניתוק
                this.client.connect(this.serverPort, this.serverHost);
                return reject(new Error("500 Internal Server Error: C++ Server disconnected"));
            }

            // משתנים לאיסוף המידע שמגיע בחתיכות מה-TCP
            let buffer = Buffer.alloc(0);
            let expectedLength = null;

            // פונקציה פנימית לטיפול במידע נכנס
            const onData = (chunk) => {
                buffer = Buffer.concat([buffer, chunk]);

                // 1. קריאת ה-Header (8 תווים) כדי לדעת מה אורך התשובה
                // זה הכרחי כדי שה-Node.js ידע מתי ה-C++ סיים לשלוח
                if (expectedLength === null && buffer.length >= 8) {
                    const header = buffer.toString('utf8', 0, 8);
                    expectedLength = parseInt(header.trim());
                }

                // 2. אם קיבלנו את כל המידע (Header + התוכן עצמו)
                if (expectedLength !== null && buffer.length >= 8 + expectedLength) {
                    const response = buffer.toString('utf8', 8, 8 + expectedLength);
                    
                    // ניקוי מאזינים
                    cleanup();
                    
                    // החזרת התשובה הגולמית (String) ל-Controller
                    resolve(response);
                }
            };

            const onError = (err) => {
                cleanup();
                reject(err);
            };

            const cleanup = () => {
                this.client.removeListener('data', onData);
                this.client.removeListener('error', onError);
            };

            // הרשמה לאירועים עבור הבקשה הנוכחית
            this.client.on('data', onData);
            this.client.once('error', onError);

            // שליחת הפקודה לשרת ה-C++ עם ירידת שורה (חובה לפי הפרוטוקול הישן)
            this.client.write(command + '\n');
        });
    }
}

// ייצוא מופע יחיד
module.exports = new WebClient();