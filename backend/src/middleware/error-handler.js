import { StatusCodes } from 'http-status-codes';
import { logger } from '../utils/logger.js';

export const errorHandlerMiddleware = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  const statusCode = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
  const message = err.message || 'Something went wrong';

  if (statusCode >= 500) {
    logger.error({ err }, message);
  } else {
    logger.warn({ err }, message);
  }

  res.status(statusCode).json({
    message,
    details: err.details || null
  });
};

