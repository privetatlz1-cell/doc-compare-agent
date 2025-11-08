import { v4 as uuid } from 'uuid';

const QUANTITY_EPSILON = 0.001;

const normalizeKey = (row) => {
  const name = (row.workName || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const unit = (row.unit || '').replace(/\s+/g, ' ').trim().toLowerCase();
  return `${name} | ${unit}`;
};

const normalizeQuantity = (quantity = '') => quantity.replace(/\s+/g, '').trim();

const parseQuantityNumber = (quantity = '') => {
  const match = quantity.match(/-?\d+(?:[.,]\d+)?/);
  if (!match) return null;
  const value = parseFloat(match[0].replace(',', '.'));
  return Number.isFinite(value) ? value : null;
};

const quantitiesEqual = (projectQuantity, workingQuantity) => {
  const projectNorm = normalizeQuantity(projectQuantity || '');
  const workingNorm = normalizeQuantity(workingQuantity || '');

  if (!projectNorm && !workingNorm) return true;
  if (projectNorm === workingNorm) return true;

  const projectNum = parseQuantityNumber(projectNorm);
  const workingNum = parseQuantityNumber(workingNorm);

  if (projectNum !== null && workingNum !== null) {
    return Math.abs(projectNum - workingNum) <= QUANTITY_EPSILON;
  }

  return false;
};

const buildMap = (rows = []) => {
  const map = new Map();
  rows.forEach((row, index) => {
    const key = normalizeKey(row);
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key).push({ row, index });
  });
  return map;
};

const createRowEntry = ({
  name,
  project,
  working,
  status
}) => ({
  id: uuid(),
  name,
  projectUnit: project?.unit || '—',
  projectQuantity: project?.quantity || '—',
  workingUnit: working?.unit || '—',
  workingQuantity: working?.quantity || '—',
  status
});

const addHighlight = (highlights, status, payload) => {
  switch (status) {
    case 'ADDED': {
      const unit = payload.unit ? ` ${payload.unit}` : '';
      const quantity = payload.quantity ? `: ${payload.quantity}${unit}` : '';
      highlights.push(`+ ${payload.workName}${quantity}`);
      break;
    }
    case 'REMOVED': {
      const unit = payload.unit ? ` ${payload.unit}` : '';
      const quantity = payload.quantity ? `: ${payload.quantity}${unit}` : '';
      highlights.push(`- ${payload.workName}${quantity}`);
      break;
    }
    case 'MODIFIED': {
      const { project, working } = payload;
      const projectDisplay = project.quantity || '—';
      const workingDisplay = working.quantity || '—';
      highlights.push(`± ${project.workName}: ${projectDisplay} → ${workingDisplay}`);
      break;
    }
    default:
      break;
  }
};

export const generateRuleBasedDiff = (projectRows = [], workingRows = []) => {
  const projectMap = buildMap(projectRows);
  const workingMap = buildMap(workingRows);

  const comparativeTable = [];
  const summary = {
    totalItems: 0,
    added: 0,
    removed: 0,
    modified: 0,
    unchanged: 0,
    keyHighlights: []
  };

  projectMap.forEach((projectEntries, key) => {
    const workingEntries = workingMap.get(key) || [];

    projectEntries.forEach((projectEntry, index) => {
      const projectRow = projectEntry.row;
      const workingEntry = workingEntries.shift();

      if (workingEntry) {
        const workingRow = workingEntry.row;
        const isEqual = quantitiesEqual(projectRow.quantity, workingRow.quantity);
        const status = isEqual ? 'UNCHANGED' : 'MODIFIED';

        comparativeTable.push(createRowEntry({
          name: projectRow.workName,
          project: projectRow,
          working: workingRow,
          status
        }));

        summary.totalItems += 1;
        summary[status.toLowerCase()] += 1;

        if (status === 'MODIFIED') {
          addHighlight(summary.keyHighlights, 'MODIFIED', { project: projectRow, working: workingRow });
        }
      } else {
        comparativeTable.push(createRowEntry({
          name: projectRow.workName,
          project: projectRow,
          working: null,
          status: 'REMOVED'
        }));

        summary.totalItems += 1;
        summary.removed += 1;
        addHighlight(summary.keyHighlights, 'REMOVED', projectRow);
      }
    });
  });

  workingMap.forEach((workingEntries) => {
    workingEntries.forEach((workingEntry) => {
      const workingRow = workingEntry.row;
      comparativeTable.push(createRowEntry({
        name: workingRow.workName,
        project: null,
        working: workingRow,
        status: 'ADDED'
      }));

      summary.totalItems += 1;
      summary.added += 1;
      addHighlight(summary.keyHighlights, 'ADDED', workingRow);
    });
  });

  return { comparativeTable, summary };
};

