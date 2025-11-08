import axios from 'axios';
import { generateRuleBasedDiff } from './diff-generator.js';
import { logger } from '../utils/logger.js';

const truncateText = (text = '', maxLength = 8000) => {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}\n[truncated]`;
};

const buildPrompt = ({ projectDoc, workingDoc }) => {
  return `You are an expert construction project analyst. Compare the PROJECT documentation against the WORKING documentation.

IMPORTANT INSTRUCTIONS:
- First, provide a concise two- to three-sentence summary of the most important differences between the documents in plain text.
- Then output ONLY the JSON object described below. The JSON must be the final part of your reply.
- Do NOT wrap the JSON in \`\`\` fences.
- Ensure the JSON is syntactically valid and every field exists.
- When a work item from one document has no match in the other, mark it as "added" or "removed" accordingly.
- Keep the table size under 120 entries by merging similar lines when possible.
- All strings must be plain text without embedded quotes unless escaped.
- If you cannot produce the JSON object, provide your analysis in plain text instead.

Return the JSON object with the following shape:
{
  "comparativeTable": [
    {
      "projectWork": string,
      "workingWork": string,
      "projectVolume": string,
      "workingVolume": string,
      "projectMaterial": string,
      "workingMaterial": string,
      "status": "added" | "removed" | "modified" | "unchanged",
      "notes": string
    }
  ],
  "summary": {
    "totalItems": number,
    "added": number,
    "removed": number,
    "modified": number,
    "unchanged": number,
    "keyHighlights": string[]
  }
}

Base your response only on the provided text. Keep table size under 120 entries by merging similar lines.

PROJECT DOCUMENTATION:\n${truncateText(projectDoc.text)}

WORKING DOCUMENTATION:\n${truncateText(workingDoc.text)}`;
};

const extractJsonBlock = (text, traceId) => {
  if (!text) return null;

  const tryParse = (candidate, reason) => {
    if (!candidate) return null;
    try {
      return JSON.parse(candidate);
    } catch (error) {
      logger.warn(
        {
          traceId,
          reason,
          snippetPreview: candidate.slice(0, 200),
          err: error.message
        },
        'Failed to parse JSON block'
      );
      return null;
    }
  };

  const isValidStructure = (data) => {
    if (!data || typeof data !== 'object') return false;
    const { comparativeTable, summary } = data;
    return Array.isArray(comparativeTable) && summary && typeof summary === 'object';
  };

  const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    const parsed = tryParse(fencedMatch[1].trim(), 'markdown fence');
    if (parsed && isValidStructure(parsed)) return parsed;
  }

  const len = text.length;
  for (let start = 0; start < len; start++) {
    if (text[start] !== '{') continue;
    let depth = 0;
    for (let end = start; end < len; end++) {
      const char = text[end];
      if (char === '{') depth += 1;
      if (char === '}') {
        depth -= 1;
        if (depth === 0) {
          const candidate = text.slice(start, end + 1);
          const parsed = tryParse(candidate, 'scanned braces');
          if (parsed && isValidStructure(parsed)) {
            return parsed;
          }
          break;
        }
      }
    }
  }

  const keyIndex = text.indexOf('"comparativeTable"');
  if (keyIndex !== -1) {
    const braceBefore = text.lastIndexOf('{', keyIndex);
    if (braceBefore !== -1) {
      for (let end = braceBefore; end < len; end++) {
        const char = text[end];
        if (char === '{') {
          let depth = 0;
          for (let j = end; j < len; j++) {
            const charInner = text[j];
            if (charInner === '{') depth += 1;
            if (charInner === '}') {
              depth -= 1;
              if (depth === 0) {
                const candidate = text.slice(braceBefore, j + 1);
                const parsed = tryParse(candidate, 'comparativeTable window');
                if (parsed && isValidStructure(parsed)) {
                  return parsed;
                }
                break;
              }
            }
          }
          break;
        }
      }
    }
  }

  logger.warn({ traceId, textPreview: text.slice(0, 400) }, 'Failed to extract valid JSON structure from Ollama response');
  return null;
};

const callOllama = async (payload, traceId) => {
  const model = process.env.OLLAMA_MODEL;
  const rawBase = process.env.OLLAMA_API_URL || 'http://localhost:11434';

  if (!model) {
    logger.debug({ traceId }, 'Skipping Ollama comparison - no model configured');
    return null;
  }

  const base = rawBase.replace(/\/$/, '');
  const url = `${base}/api/chat`;
  const requestBody = {
    model,
    messages: [
      { role: 'system', content: 'You are a construction QA specialist returning STRICT JSON only.' },
      { role: 'user', content: buildPrompt(payload) }
    ],
    stream: false,
    options: {}
  };

  try {
    logger.info({
      traceId,
      model,
      url,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Accept: 'application/json',
        'User-Agent': 'curl/8.5.0 (compatible; doc-compare-agent)'
      },
      bodyPreview: JSON.stringify(requestBody).slice(0, 400)
    }, 'Calling Ollama comparison');

    const response = await axios.post(url, requestBody, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Accept: 'application/json',
        'User-Agent': 'curl/8.5.0 (compatible; doc-compare-agent)'
      },
      timeout: Number(process.env.OLLAMA_REQUEST_TIMEOUT_MS || process.env.OLLAMA_TIMEOUT || 300000),
      responseType: 'json',
      transitional: { forcedJSONParsing: false }
    });

    const content = response.data?.message?.content;
    if (!content) {
      logger.warn({ traceId, response: response.data }, 'Ollama comparison returned empty content');
      return null;
    }

    const rawResponse = typeof content === 'string' ? content : JSON.stringify(content);
    logger.debug({ traceId, rawPreview: rawResponse.slice(0, 400) }, 'Received raw Ollama response');
    return rawResponse;
  } catch (error) {
    logger.warn({
      traceId,
      url,
      err: error.response?.data || error.message || error.toString()
    }, 'Ollama comparison failed');
    return null;
  }
};

const normalizeAiResult = (result) => {
  if (!result) return null;

  if (!Array.isArray(result.comparativeTable) || !result.summary) {
    return null;
  }

  return {
    comparativeTable: result.comparativeTable.map((entry) => ({
      id: entry.id || entry.projectWork || entry.workingWork || Math.random().toString(36).slice(2),
      projectWork: entry.projectWork || '—',
      workingWork: entry.workingWork || '—',
      projectVolume: entry.projectVolume || '—',
      workingVolume: entry.workingVolume || '—',
      projectMaterial: entry.projectMaterial || '—',
      workingMaterial: entry.workingMaterial || '—',
      status: entry.status || 'modified',
      notes: entry.notes || ''
    })),
    summary: {
      totalItems: Number(result.summary.totalItems) || result.comparativeTable.length,
      added: Number(result.summary.added) || 0,
      removed: Number(result.summary.removed) || 0,
      modified: Number(result.summary.modified) || 0,
      unchanged: Number(result.summary.unchanged) || 0,
      keyHighlights: Array.isArray(result.summary.keyHighlights) ? result.summary.keyHighlights : []
    }
  };
};

export const generateComparison = async ({ projectDoc, workingDoc, traceId }) => {
  const payload = { projectDoc, workingDoc };

  const aiResult = await callOllama(payload, traceId);
  if (typeof aiResult === 'string') {
    const parsed = extractJsonBlock(aiResult, traceId);
    const normalizedAiResult = normalizeAiResult(parsed);

    if (normalizedAiResult) {
      logger.info({ traceId }, 'AI comparison succeeded with structured output');
      return normalizedAiResult;
    }

    logger.info({ traceId }, 'AI comparison returned unstructured output, providing raw analysis');
    return {
      comparativeTable: [],
      summary: {
        totalItems: 0,
        added: 0,
        removed: 0,
        modified: 0,
        unchanged: 0,
        keyHighlights: [
          'Analysis (Raw Output):',
          aiResult.trim()
        ]
      }
    };
  } else {
    const normalizedAiResult = normalizeAiResult(aiResult);
    if (normalizedAiResult) {
      logger.info({ traceId }, 'AI comparison succeeded with structured payload');
      return normalizedAiResult;
    }
  }

  const fallback = generateRuleBasedDiff(projectDoc, workingDoc);
  logger.info({ traceId }, 'Falling back to rule-based comparison');
  return {
    comparativeTable: fallback.comparativeTable,
    summary: {
      ...fallback.summary,
      keyHighlights: [
        'AI service unavailable. Showing heuristic comparison results.'
      ]
    }
  };
};

