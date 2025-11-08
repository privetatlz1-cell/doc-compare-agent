import { promises as fs } from 'fs';
import { v4 as uuid } from 'uuid';

import { parseDocument } from '../services/document-parser.js';
import { generateRuleBasedDiff } from '../services/diff-generator.js';
import { logger } from '../utils/logger.js';

const resultsStore = new Map();

const cleanupFiles = async (files = []) => {
  await Promise.all(files.map(async (file) => {
    if (!file?.path) return;
    try {
      await fs.unlink(file.path);
    } catch (error) {
      logger.warn({ err: error, path: file.path }, 'Failed to remove temp file');
    }
  }));
};

export const compareDocuments = async (req, res, next) => {
  const traceId = uuid();
  const projectFile = req.files?.projectDoc?.[0];
  const workingFile = req.files?.workingDoc?.[0];

  if (!projectFile || !workingFile) {
    await cleanupFiles([projectFile, workingFile]);
    return res.status(400).json({ message: 'Both project and working documents are required.' });
  }

  logger.info({
    traceId,
    projectName: projectFile.originalname,
    workingName: workingFile.originalname,
    projectSize: projectFile.size,
    workingSize: workingFile.size
  }, 'Comparison request received');

  try {
    logger.info({ traceId }, 'Parsing documents');
    const [projectDoc, workingDoc] = await Promise.all([
      parseDocument(projectFile.path, projectFile.mimetype),
      parseDocument(workingFile.path, workingFile.mimetype)
    ]);

    logger.info({
      traceId,
      projectParagraphs: projectDoc.paragraphs.length,
      workingParagraphs: workingDoc.paragraphs.length,
      projectRows: projectDoc.rows.length,
      workingRows: workingDoc.rows.length
    }, 'Documents parsed');

    const comparison = generateRuleBasedDiff(projectDoc.rows, workingDoc.rows);

    const id = uuid();

    logger.info({ traceId, id, totalRows: comparison.summary.totalItems }, 'Comparison generated');
    const createdAt = new Date().toISOString();

    const resultPayload = {
      id,
      createdAt,
      project: {
        originalName: projectFile.originalname,
        size: projectFile.size
      },
      working: {
        originalName: workingFile.originalname,
        size: workingFile.size
      },
      comparison
    };

    resultsStore.set(id, resultPayload);

    logger.info({ traceId, id, project: projectFile.originalname, working: workingFile.originalname }, 'Comparison completed');

    res.status(200).json({
      id,
      createdAt,
      summary: comparison.summary,
      comparativeTable: comparison.comparativeTable
    });
  } catch (error) {
    logger.error({ traceId, err: error }, 'Comparison failed');
    return next(error);
  } finally {
    await cleanupFiles([projectFile, workingFile]);
    logger.debug({ traceId }, 'Temporary files cleaned up');
  }
};

export const getComparisonResult = async (req, res) => {
  const { id } = req.params;
  const result = resultsStore.get(id);

  if (!result) {
    return res.status(404).json({ message: 'Result not found' });
  }

  res.json(result);
};

