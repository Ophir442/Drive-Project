class User {
    static users = [];

    constructor(name, uid, password, image) {
        this.name = name;
        this.uid = uid;
        this.password = password;
        this.image = image;
    }

    /**
     * @param {string} inputPassword 
     * @returns {boolean}
     */
    verifyPassword(inputPassword) {
        return this.password === inputPassword;
    }

    /**
     * @param {object} userData 
     * @returns {User}
     */
    static create(userData) {
        const newUser = new User(
            userData.name,
            userData.id,
            userData.password,
            userData.image
        );
        
        User.users.push(newUser);
        return newUser;
    }

    static getAllUsers() {
        return User.users;
    }

    static findById(id) {
        return User.users.find(u => u.uid === id);
    }
}

module.exports = User;