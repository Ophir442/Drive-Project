# שימוש בתמונה רשמית של GCC (קומפיילר C++) כפי שמופיע במצגת
FROM gcc:latest

# התקנת CMake (אם תרצה להשתמש ב-CMake כמו בשקופית 40, למרות שאפשר גם בלי)
RUN apt-get update && apt-get install -y cmake

# הגדרת תיקיית העבודה בתוך הקונטיינר
WORKDIR /usr/src/project

# העתקת כל קבצי הפרויקט הנוכחי לתוך הקונטיינר
COPY . .

# פקודת הקומפילציה:
# אנחנו אומרים ל-g++ לקחת את כל קבצי ה-cpp מכל התיקיות
# וגם מוסיפים דגלים (-I) כדי שיכיר את ה-Headers בכל התיקיות
RUN g++ -o myApp \
    src/BackendCommands/*.cpp \
    src/IO/*.cpp \
    src/UserCommands/*.cpp \
    -I./src/BackendCommands \
    -I./src/IO \
    -I./src/UserCommands

# הרצת התוכנית כברירת מחדל
CMD ["./myApp"]