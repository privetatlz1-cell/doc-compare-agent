import { utils, writeFile } from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const exportToExcel = (comparativeTable, summary) => {
  if (!comparativeTable || !summary) return;
  const worksheetData = comparativeTable.map((row) => ({
    'Project Work': row.projectWork,
    'Working Work': row.workingWork,
    'Project Unit': row.projectUnit,
    'Project Quantity': row.projectQuantity,
    'Working Unit': row.workingUnit,
    'Working Quantity': row.workingQuantity,
    'Match (%)': (row.status === 'unchanged' || row.status === 'modified') && row.similarity !== undefined ? Math.round(row.similarity * 100) : '—',
    Status: row.status.toUpperCase()
  }));

  worksheetData.push({});
  worksheetData.push({
    'Project Work': 'Summary',
    'Working Work': '',
    'Project Unit': `Total: ${summary.totalItems}`,
    'Project Quantity': `Added: ${summary.added}`,
    'Working Unit': `Removed: ${summary.removed}`,
    'Working Quantity': `Modified: ${summary.modified}`,
    'Match (%)': `Unchanged: ${summary.unchanged}`,
    Status: ''
  });

  const worksheet = utils.json_to_sheet(worksheetData, { skipHeader: false });
  const workbook = utils.book_new();
  utils.book_append_sheet(workbook, worksheet, 'Comparison');
  writeFile(workbook, 'doc-compare-report.xlsx');
};

export const exportToPdf = (comparativeTable, summary) => {
  if (!comparativeTable || !summary) return;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFontSize(18);
  doc.text('Doc Compare Agent Report', 40, 40);

  doc.setFontSize(12);
  const summaryLines = [
    `Total: ${summary.totalItems}`,
    `Added: ${summary.added}`,
    `Removed: ${summary.removed}`,
    `Modified: ${summary.modified}`,
    `Unchanged: ${summary.unchanged}`
  ];
  summaryLines.forEach((line, index) => {
    doc.text(line, 40, 70 + index * 18);
  });

  autoTable(doc, {
    startY: 160,
    head: [[
      'Project Work',
      'Working Work',
      'Project Unit',
      'Project Quantity',
      'Working Unit',
      'Working Quantity',
      'Match (%)',
      'Status'
    ]],
    body: comparativeTable.map((row) => [
      row.projectWork,
      row.workingWork,
      row.projectUnit,
      row.projectQuantity,
      row.workingUnit,
      row.workingQuantity,
      row.status === 'unchanged' || row.status === 'modified'
        ? `${Math.round((row.similarity ?? 0) * 100)}%`
        : '—',
      row.status.toUpperCase()
    ]),
    styles: {
      fontSize: 9,
      cellPadding: 6
    },
    headStyles: {
      fillColor: [47, 128, 237],
      textColor: [255, 255, 255]
    }
  });

  doc.save('doc-compare-report.pdf');
};

