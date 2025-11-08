import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

import app from './src/app.js';
import { logger } from './src/utils/logger.js';

dotenv.config();

const PORT = process.env.PORT || 5001;
const uploadDir = path.resolve(process.env.UPLOAD_DIR || './uploads');

try {
  fs.mkdirSync(uploadDir, { recursive: true });
  logger.info({ uploadDir }, 'Upload directory verified');
} catch (error) {
  logger.error({ err: error, uploadDir }, 'Failed to prepare upload directory');
  process.exit(1);
}

app.listen(PORT, () => {
  logger.info(`Backend listening on port ${PORT}`);
});

