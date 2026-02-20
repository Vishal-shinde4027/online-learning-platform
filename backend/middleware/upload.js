const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ensureDir = (dir) => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let folder = 'uploads/misc';
        if (file.fieldname === 'thumbnail') folder = 'uploads/thumbnails';
        else if (file.fieldname === 'video') folder = 'uploads/videos';
        else if (file.fieldname === 'subtitle') folder = 'uploads/subtitles';
        else if (file.fieldname === 'resource') folder = 'uploads/resources';
        else if (file.fieldname === 'submission') folder = 'uploads/submissions';
        ensureDir(folder);
        cb(null, folder);
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, unique + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|mp4|avi|mov|mkv|pdf|doc|docx|txt|vtt|srt/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    if (ext) cb(null, true);
    else cb(new Error('File type not allowed'), false);
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 500 * 1024 * 1024 } // 500MB
});

module.exports = upload;
