const db = require('./DataBase');

class User {
    #password;

    constructor(name, gmail, password, image) {
        this.name = name;
        this.gmail = gmail;
        this.#password = password;
        this.image = image;
    }

    /**
     * @param {string} inputPassword 
     * @returns {boolean}
     */
    verifyPassword(inputPassword) {
        return this.#password === inputPassword;
    }

    /**
     * @param {object} userData 
     * @returns {User}
     */
    static create(userData) {
        const newUser = new User(
            userData.name,
            userData.gmail,
            userData.password,
            userData.image
        );
        
        db.users.push(newUser);
        return newUser;
    }

    static getAllUsers() {
        return db.users;
    }

    static findByGmail(gmail) {
        return db.users.find(u => u.gmail === gmail);
    }
}

module.exports = User;