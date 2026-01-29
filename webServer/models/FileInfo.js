const mongoose = require('mongoose');

const fileInfoSchema = new mongoose.Schema({
    name: { type: String, required: true },
    storageNameOfFile: { type: String, required: true },
    ownerID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isDir: { type: Boolean, default: false },
    parentID: { type: String, default: '/' }, 
    starredBy: [{ type: String }],
    trashed: { type: Boolean, default: false },
    trashedAt: { type: Date, default: null },
    lastAccessed: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now },
    modifiedAt: { type: Date, default: Date.now },
    mimeType: { type: String, default: null },
    size: { type: Number, default: 0 }
});

fileInfoSchema.virtual('FID').get(function() {
    return this._id.toHexString();
});
fileInfoSchema.set('toJSON', { virtuals: true });

// Instance Methods

fileInfoSchema.methods.updateLastAccessed = function() {
    this.lastAccessed = Date.now();
    return this.save();
};

fileInfoSchema.methods.moveToTrash = function() {
    this.trashed = true;
    this.trashedAt = Date.now();
    return this.save();
};

fileInfoSchema.methods.restore = function() {
    this.trashed = false;
    this.trashedAt = null;
    return this.save();
};

fileInfoSchema.methods.isStarredBy = function(userID) {
    return this.starredBy.includes(String(userID));
};

fileInfoSchema.methods.toggleStar = async function(userID) {
    const uid = String(userID);
    const index = this.starredBy.indexOf(uid);
    let isStarred = false;
    if (index !== -1) {
        this.starredBy.splice(index, 1);
        isStarred = false;
    } else {
        this.starredBy.push(uid);
        isStarred = true;
    }
    await this.save();
    return isStarred;
};

// Static Methods

// Use 'new this' + 'save()' to avoid recursive loop on 'create'
fileInfoSchema.statics.create = function(nameOfFile, storageNameOfFile, ownerOfFileID, isDir = false, parentID = '/', mimeType = null, size = 0) {
    const newFile = new this({
        name: nameOfFile,
        storageNameOfFile,
        ownerID: ownerOfFileID,
        isDir,
        parentID,
        mimeType,
        size
    });
    return newFile.save();
};

fileInfoSchema.statics.update = async function(fileID, newNameOfFile, newParentID, newSize = null) {
    const file = await this.findById(fileID);
    if (file) {
        if (newNameOfFile) file.name = newNameOfFile;
        if (newParentID !== undefined) file.parentID = newParentID;
        if (newSize !== null) file.size = newSize;
        file.modifiedAt = Date.now();
        file.lastAccessed = Date.now();
        return file.save();
    }
    return null;
};

fileInfoSchema.statics.delete = function(fileID) {
    return this.findByIdAndDelete(fileID);
};

fileInfoSchema.statics.getAllFiles = function() {
    return this.find({});
};

fileInfoSchema.statics.findInFiles = function(fileID) {
    return this.findById(fileID);
};

const FileInfo = mongoose.model('FileInfo', fileInfoSchema);
module.exports = FileInfo;