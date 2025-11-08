import multer from 'multer';
import path from 'path';
import { v4 as uuid } from 'uuid';

const allowedMimeTypes = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword'
];

const storage = multer.diskStorage({
  destination: path.resolve(process.env.UPLOAD_DIR || './uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuid()}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    const error = new Error('Unsupported file type. Only PDF and DOCX are allowed.');
    error.statusCode = 400;
    return cb(error);
  }
  cb(null, true);
};

export const upload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024
  },
  fileFilter
});

