import { FiFile, FiShield } from 'react-icons/fi';
import { formatBytes } from '../utils/formatters.js';

const DocumentCard = ({ title, subtitle, file }) => (
  <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
    <header className="flex items-center gap-3">
      <FiFile className="h-6 w-6 text-brand" />
      <div>
        <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{title}</p>
        <p className="text-lg font-semibold text-slate-100">{subtitle || 'Not selected'}</p>
      </div>
    </header>
    {file ? (
      <ul className="grid gap-2 text-sm text-slate-400">
        <li><span className="text-slate-500">File:</span> {file.name}</li>
        <li><span className="text-slate-500">Size:</span> {formatBytes(file.size)}</li>
        <li><span className="text-slate-500">Type:</span> {file.type}</li>
      </ul>
    ) : (
      <p className="text-sm text-slate-500">Upload to preview metadata.</p>
    )}
  </div>
);

const DocumentViewer = ({ projectFile, workingFile }) => (
  <section className="grid gap-6 md:grid-cols-2">
    <DocumentCard
      title="Project" subtitle="Baseline Specification" file={projectFile}
    />
    <DocumentCard
      title="Working" subtitle="Execution Package" file={workingFile}
    />
    <div className="md:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
      <header className="mb-4 flex items-center gap-2 text-slate-200">
        <FiShield className="h-5 w-5 text-status-modified" />
        <span className="font-semibold tracking-wide uppercase text-xs">Processing Notes</span>
      </header>
      <ul className="grid gap-2">
        <li>Files stay in-memory only for processing and are removed right after analysis.</li>
        <li>No data is persisted—results can be refreshed using the session identifier.</li>
        <li>Enable API keys in the `.env` file to unlock AI-powered semantic comparisons.</li>
      </ul>
    </div>
  </section>
);

export default DocumentViewer;




