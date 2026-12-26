
import multer from "multer";

const storage = multer.memoryStorage();

const allowedTypes = {
    "image/jpeg": ["jpg", "jpeg"],
    "image/png": ["png"],
    "image/webp": ["webp"],
    "application/pdf": ["pdf"],
    "application/msword": ["doc"],
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"]
};

const fileFilter = (req, file, cb) => {
    const allowedExtensions = allowedTypes[file.mimetype];

    if (!allowedExtensions) {
        return cb(new Error("Unsupported file type"), false);
    }

    const extension = file.originalname
        .split(".")
        .pop()
        .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
        return cb(new Error("File extension does not match MIME type"), false);
    }

    cb(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
        fields: 5,
        parts: 6
    }
});

export default upload;
