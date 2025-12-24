class DataBase {
  constructor() {
    this.FID_counter = 0;
    this.UID_counter = 0;
    this.PID_counter = 0;
    this.users = new Map();
    this.files = new Map();
    this.permissions = new Map();
    this.filePermissionsMap = new Map();
  }
  generateFID() {
    return ++this.FID_counter;
  }
  // generateUID() {
  //   return ++this.UID_counter;
  // }
  // generatePID() {
  //   return ++this.PID_counter;
  // }
  findInPermissions(fileID) {
    if (this.permissions.has(fileID)) {
      return this.permissions.get(fileID);
    }
    return null;
  }
  findInFiles(fileID) {
    if (this.files.has(fileID)) {
      return this.files.get(fileID);
    }
    return null;
  }
  saveInFiles(fileID, fileInfo) {
    this.files.set(fileID, fileInfo);
  }
  deleteFromFiles(fileID) {
    if (this.files.has(fileID)) {
      this.files.delete(fileID);
      return true;
    }
    return false;
  }
  saveInPermissions(fileID, permission) {
    this.filePermissionsMap.set(fileID, permission);
  }
  deleteFromPermissions(fileID) {
    if (this.filePermissionsMap.has(fileID)) {
      this.filePermissionsMap.delete(fileID);
      return true;
    }
    return false;
  }
  getAllFiles() {
    return Array.from(this.files.values());
  }
  
}