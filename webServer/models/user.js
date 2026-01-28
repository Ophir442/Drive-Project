const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    gmail: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    image: { type: String, required: true }
});

userSchema.methods.verifyPassword = function(inputPassword) {
    return this.password === inputPassword;
};

// --- Restored Static Functions ---

userSchema.statics.getAllUsers = function() {
    return this.find({});
};

userSchema.statics.findByGmail = function(gmail) {
    return this.findOne({ gmail: gmail });
};

userSchema.statics.findByID = function(userID) {
    // Mongoose findById handles string/ObjectId casting automatically
    return this.findById(userID);
};

// Wrapper for create to match original static style
userSchema.statics.createUser = function(userData) {
    return this.create(userData);
};

// Ensure virtuals (like _id to id) are included. (_id, ...)
userSchema.set('toJSON', { virtuals: true });

const User = mongoose.model('User', userSchema);
module.exports = User;