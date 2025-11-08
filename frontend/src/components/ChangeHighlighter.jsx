import { statusBadgeStyles, statusLabel } from '../utils/formatters.js';

const highlightItems = ['added', 'modified', 'removed', 'unchanged'];

const ChangeHighlighter = () => (
  <div className="flex flex-wrap gap-2">
    {highlightItems.map((status) => (
      <span
        key={status}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium tracking-wide uppercase ${statusBadgeStyles[status]}`}
      >
        <span className="h-2 w-2 rounded-full bg-current" />
        {statusLabel[status]}
      </span>
    ))}
  </div>
);

export default ChangeHighlighter;




