import { useMemo, useState } from 'react';
import FileUploader from './components/FileUploader.jsx';
import DocumentViewer from './components/DocumentViewer.jsx';
import ComparisonTable from './components/ComparisonTable.jsx';
import SummaryReport from './components/SummaryReport.jsx';
import { useComparison } from './hooks/useComparison.js';
import { exportToExcel, exportToPdf } from './utils/exporters.js';

const App = () => {
  const [projectFile, setProjectFile] = useState(null);
  const [workingFile, setWorkingFile] = useState(null);
  const { loading, error, result, progressMessage, compareDocuments, reset } = useComparison();

  const handleReset = () => {
    setProjectFile(null);
    setWorkingFile(null);
    reset();
  };

  const handleCompare = async ({ projectFile: proj, workingFile: work }) => {
    await compareDocuments({ projectFile: proj, workingFile: work });
  };

  const summary = result?.summary;
  const table = useMemo(() => result?.comparativeTable || [], [result]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 pb-20">
      <main className="mx-auto max-w-6xl px-6 py-16">
        <header className="mb-12 flex flex-col gap-4">
          <p className="text-xs uppercase tracking-[0.4em] text-slate-500">Doc Compare Agent</p>
          <h1 className="text-4xl font-semibold text-slate-100">AI assistant for project vs. working documentation</h1>
          <p className="max-w-2xl text-sm text-slate-400">
            Upload two documents to detect scope deviations, material swaps, and volume shifts. Export ready-made reports to share with stakeholders.
          </p>
        </header>

        <div className="grid gap-8">
          <FileUploader
            projectFile={projectFile}
            workingFile={workingFile}
            onProjectSelect={setProjectFile}
            onWorkingSelect={setWorkingFile}
            onSubmit={handleCompare}
            onReset={handleReset}
            loading={loading}
            progressMessage={progressMessage}
          />

          <DocumentViewer projectFile={projectFile} workingFile={workingFile} />

          {error && (
            <div className="rounded-2xl border border-status-removed/40 bg-status-removed/10 p-4 text-sm text-status-removed">
              {error}
            </div>
          )}

          <SummaryReport
            summary={summary}
            onExportExcel={() => exportToExcel(table, summary)}
            onExportPdf={() => exportToPdf(table, summary)}
            onReset={handleReset}
          />

          <ComparisonTable data={table} />
        </div>
      </main>
    </div>
  );
};

export default App;




