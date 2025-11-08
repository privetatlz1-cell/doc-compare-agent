import fs from 'fs';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

const EXCLUDED_PATTERNS = [
  'изм.',
  'подпись',
  'дата',
  'лист',
  'разработал',
  'гип',
  'балансодержатель',
  'демонтажная ведомость',
  'стадия',
  'очеретяная',
  'версия №',
  'с-100-нв.вр1',
  'кшс-',
  'федотова',
  'качалкин',
  'брусницина',
  'ооо сп «интар»',
  'гуп «водоканал спб»',
  'приложение ж',
  'строительство новгородского пр.'
];

const UNIT_DICTIONARY = new Set([
  'шт', 'шт.', 'шт/т', 'т', 'т.', 'тн', 'тн.', 'м', 'м.', 'м2', 'м²', 'м3', 'м³', 'м.п', 'м.п.', 'п.м', 'п.м.', 'кг', 'кг.', 'км',
  'л', 'л.', 'компл', 'компл.', 'ед', 'ед.', 'чел-час', 'чел/час', 'час', 'час.', '%', 'пар', 'узел', 'узл', 'уз.', 'шт/т.'
]);

const normalizeWhitespace = (text = '') => text.replace(/\s+/g, ' ').trim();

const shouldSkip = (text = '') => {
  const lower = text.toLowerCase();
  return EXCLUDED_PATTERNS.some((pattern) => lower.includes(pattern));
};

const extractColumns = (buffer) => {
  const normalized = normalizeWhitespace(buffer);
  if (!normalized) return null;

  const columnMatch = normalized.match(/^(.+?)\s{2,}([^\s]+)\s{2,}(.+?)$/);
  if (columnMatch) {
    const [, colWork, colUnit, colQuantity] = columnMatch;
    return {
      workName: normalizeWhitespace(colWork),
      unit: normalizeWhitespace(colUnit),
      quantity: normalizeWhitespace(colQuantity)
    };
  }

  const quantityMatch = normalized.match(/(.*?)(-?\d+(?:[.,]\d+)?(?:\s*[\/\-]\s*-?\d+(?:[.,]\d+)?)?)\s*$/);
  let workName = normalized;
  let quantity = '';
  if (quantityMatch) {
    workName = normalizeWhitespace(quantityMatch[1]);
    quantity = normalizeWhitespace(quantityMatch[2]);
  }

  const tokens = workName.split(/\s+/);
  let unit = '';
  if (tokens.length > 1) {
    const candidate = tokens[tokens.length - 1].replace(/[.,;:]/g, '').toLowerCase();
    if (UNIT_DICTIONARY.has(candidate)) {
      unit = tokens.pop();
      workName = tokens.join(' ');
    }
  }

  return {
    workName: normalizeWhitespace(workName),
    unit: normalizeWhitespace(unit),
    quantity: normalizeWhitespace(quantity)
  };
};

const extractRows = (text = '') => {
  const lines = text.split(/\r?\n/);
  const rows = [];
  let buffer = '';

  const flushBuffer = () => {
    if (!buffer) return;
    const item = extractColumns(buffer);
    buffer = '';
    if (!item) return;
    if (!item.workName || shouldSkip(item.workName) || shouldSkip(item.unit) || shouldSkip(item.quantity)) {
      return;
    }
    rows.push(item);
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) return;

    buffer = buffer ? `${buffer} ${line}` : line;

    if (/\d/.test(line)) {
      flushBuffer();
    } else if (buffer.split(/\s+/).length > 20) {
      flushBuffer();
    }
  });

  flushBuffer();
  return rows;
};

const normalizeParagraphs = (text) => (
  text
    .split(/\r?\n\s*\r?\n|\n-\s|\r/)
    .map((chunk) => chunk.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
);

const readBuffer = (filePath) => fs.promises.readFile(filePath);

const parsePdf = async (filePath) => {
  const buffer = await readBuffer(filePath);
  const parsed = await pdfParse(buffer);
  const text = parsed.text || '';
  return {
    text,
    meta: {
      info: parsed.info || {},
      numpages: parsed.numpages
    },
    paragraphs: normalizeParagraphs(text),
    rows: extractRows(text)
  };
};

const parseDocx = async (filePath) => {
  const buffer = await readBuffer(filePath);
  const result = await mammoth.extractRawText({ buffer });
  const text = result.value || '';
  return {
    text,
    meta: {
      comments: result.messages || []
    },
    paragraphs: normalizeParagraphs(text),
    rows: extractRows(text)
  };
};

export const parseDocument = async (filePath, mimeType) => {
  if (!filePath || !mimeType) {
    throw new Error('Invalid file input');
  }

  if (mimeType === 'application/pdf') {
    return parsePdf(filePath);
  }

  if ([
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
  ].includes(mimeType)) {
    return parseDocx(filePath);
  }

  const error = new Error(`Unsupported mime type: ${mimeType}`);
  error.statusCode = 400;
  throw error;
};

