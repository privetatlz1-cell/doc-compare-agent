import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

import compareRouter from './routes/compare.routes.js';
import { notFoundMiddleware } from './middleware/not-found.js';
import { errorHandlerMiddleware } from './middleware/error-handler.js';

const app = express();

const __dirname = dirname(fileURLToPath(import.meta.url));

app.use(helmet());

const defaultOrigins = new Set([
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://frontend:4173'
]);

if (process.env.CORS_ORIGIN) {
  process.env.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
    .forEach((origin) => defaultOrigins.add(origin));
}

app.use(cors({
  origin: Array.from(defaultOrigins),
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

app.use('/uploads', express.static(`${__dirname}/../uploads`));
app.use('/api', compareRouter);

app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

export default app;

