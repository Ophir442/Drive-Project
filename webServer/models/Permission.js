const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema({
    fileID: { type: mongoose.Schema.Types.ObjectId, ref: 'FileInfo', required: true },
    userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['view', 'edit'], required: true }
});

// Virtual pid to match original property name
permissionSchema.virtual('pid').get(function() {
    return this._id.toHexString();
});
permissionSchema.set('toJSON', { virtuals: true });

// Static Methods

permissionSchema.statics.create = function(fileID, userID, role) {
    const newPerm = new this({
        fileID: fileID,
        userID: userID,
        role: role
    });
    return newPerm.save();
};

permissionSchema.statics.getPermissionsByFileID = function(fileID) {
    return this.find({ fileID: fileID });
};

permissionSchema.statics.getUserPermission = function(fileID, userID) {
    return this.findOne({ fileID: fileID, userID: userID });
};

permissionSchema.statics.update = async function(fileID, pid, newRole) {
    const perm = await this.findById(pid);
    if (perm) {
        perm.role = newRole;
        return perm.save();
    }
    return null;
};

permissionSchema.statics.getPermissionByID = function(fileID, pid) {
    return this.findById(pid);
};

permissionSchema.statics.delete = function(fileID, pid) {
    return this.findByIdAndDelete(pid);
};

permissionSchema.statics.deleteByFileID = function(fileID) {
    return this.deleteMany({ fileID: fileID });
};

const Permission = mongoose.model('Permission', permissionSchema);
module.exports = Permission;