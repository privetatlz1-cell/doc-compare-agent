import { FiDownload, FiRefreshCw } from 'react-icons/fi';
import ChangeHighlighter from './ChangeHighlighter.jsx';

const SummaryCard = ({ label, value, accent }) => (
  <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
    <p className="text-xs uppercase tracking-[0.25em] text-slate-500">{label}</p>
    <p className={`mt-3 text-3xl font-semibold ${accent}`}>{value}</p>
  </div>
);

const SummaryReport = ({ summary, onExportExcel, onExportPdf, onReset }) => {
  if (!summary) return null;

  return (
    <section className="flex flex-col gap-6 rounded-3xl border border-slate-800 bg-slate-950/60 p-8">
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-100">Summary</h2>
          <p className="text-sm text-slate-400">Change breakdown and actions</p>
        </div>
        <ChangeHighlighter />
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Total Items" value={summary.totalItems} accent="text-slate-100" />
        <SummaryCard label="Added" value={summary.added} accent="text-status-added" />
        <SummaryCard label="Removed" value={summary.removed} accent="text-status-removed" />
        <SummaryCard label="Modified" value={summary.modified} accent="text-status-modified" />
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-300">
        <h3 className="text-xs uppercase tracking-[0.3em] text-slate-500">Highlights</h3>
        <ul className="mt-4 space-y-2">
          {summary.keyHighlights?.length ? summary.keyHighlights.map((item, index) => (
            <li key={index} className="flex gap-3">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand" />
              <span>{item}</span>
            </li>
          )) : (
            <li className="text-slate-500">No highlights available for this run.</li>
          )}
        </ul>
      </div>

      <footer className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onExportPdf}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white shadow-brand/30 transition hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 focus:ring-offset-slate-950"
        >
          <FiDownload /> Export PDF
        </button>
        <button
          type="button"
          onClick={onExportExcel}
          className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-brand hover:text-brand focus:outline-none"
        >
          <FiDownload /> Export Excel
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-full border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-status-removed hover:text-status-removed focus:outline-none"
        >
          <FiRefreshCw /> New comparison
        </button>
      </footer>
    </section>
  );
};

export default SummaryReport;




