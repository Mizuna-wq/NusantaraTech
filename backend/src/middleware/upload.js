import crypto from 'crypto';
import path from 'path';
import multer from 'multer';
import { CV_DIR, IJAZAH_DIR } from '../config/paths.js';
import { AppError } from '../utils/AppError.js';

export const MAX_CV_SIZE = 10 * 1024 * 1024; // 10 MB
export const MAX_IJAZAH_SIZE = 5 * 1024 * 1024; // 5 MB

// Tipe file yang diizinkan untuk CV
const ALLOWED_CV = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

// Tipe file yang diizinkan untuk Ijazah
const ALLOWED_IJAZAH = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
};

// Combined allowed types
const ALLOWED = { ...ALLOWED_CV, ...ALLOWED_IJAZAH };

function createStorage(dir) {
  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${ALLOWED[file.mimetype]}`),
  });
}

function createFileFilter(allowedTypes, errorMsg) {
  return (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (allowedTypes[file.mimetype] !== extension) {
      return cb(new AppError(errorMsg, 400));
    }
    cb(null, true);
  };
}

// Field form yang dikirim frontend bernama "cv"
export const uploadCv = multer({
  storage: createStorage(CV_DIR),
  fileFilter: createFileFilter(ALLOWED_CV, 'Format CV tidak didukung. Gunakan PDF, DOC, atau DOCX'),
  limits: { fileSize: MAX_CV_SIZE, files: 1 },
}).single('cv');

// Field form yang dikirim frontend bernama "ijazah"
export const uploadIjazah = multer({
  storage: createStorage(IJAZAH_DIR),
  fileFilter: createFileFilter(ALLOWED_IJAZAH, 'Format ijazah tidak didukung. Gunakan PDF, JPG, atau PNG'),
  limits: { fileSize: MAX_IJAZAH_SIZE, files: 1 },
}).single('ijazah');
