import clsx from 'clsx';
import { statusBadgeStyles, statusLabel } from '../utils/formatters.js';

const TableCell = ({ children, className }) => (
  <td className={clsx('px-4 py-3 text-sm text-slate-200', className)}>{children}</td>
);

const ComparisonTable = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
        No comparison results yet. Upload documents to generate a report.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/40 shadow-xl">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-800">
          <thead className="bg-slate-900/80">
            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
              <th className="px-4 py-3">Project Work</th>
              <th className="px-4 py-3">Working Work</th>
              <th className="px-4 py-3">Project Unit</th>
              <th className="px-4 py-3">Project Quantity</th>
              <th className="px-4 py-3">Working Unit</th>
              <th className="px-4 py-3">Working Quantity</th>
              <th className="px-4 py-3">Match</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {data.map((row) => (
              <tr key={row.id} className="transition hover:bg-slate-900/60">
                <TableCell>{row.projectWork}</TableCell>
                <TableCell className="text-slate-300">{row.workingWork}</TableCell>
                <TableCell className="text-slate-400">{row.projectUnit}</TableCell>
                <TableCell className="text-slate-400">{row.projectQuantity}</TableCell>
                <TableCell className="text-slate-400">{row.workingUnit}</TableCell>
                <TableCell className="text-slate-400">{row.workingQuantity}</TableCell>
                <TableCell className="text-slate-400">{
                  row.status === 'unchanged' || row.status === 'modified'
                    ? `${Math.round((row.similarity ?? 0) * 100)}%`
                    : '—'
                }</TableCell>
                <TableCell>
                  <span className={clsx(
                    'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide',
                    statusBadgeStyles[row.status] || statusBadgeStyles.modified
                  )}>
                    <span className="h-2.5 w-2.5 rounded-full bg-current" />
                    {statusLabel[row.status] || 'Modified'}
                  </span>
                </TableCell>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComparisonTable;



