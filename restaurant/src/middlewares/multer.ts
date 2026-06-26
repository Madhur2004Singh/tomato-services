import multer from "multer";

const storage=multer.memoryStorage();
//This engine stores the file data in your system's RAM as a Buffer object.
// good for cloud uploads.
// For Example-> Before the file is uploaded on cloudinary it will be temporarily uploaded on your device's RAM.

const uploadFile=multer({storage}).single("file");

export default uploadFile;

