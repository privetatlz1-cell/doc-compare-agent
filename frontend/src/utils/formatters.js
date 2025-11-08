export const formatBytes = (bytes = 0) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, index)).toFixed(1)} ${units[index]}`;
};

export const statusBadgeStyles = {
  added: 'bg-status-added/20 text-status-added border-status-added/40',
  modified: 'bg-status-modified/20 text-status-modified border-status-modified/40',
  removed: 'bg-status-removed/20 text-status-removed border-status-removed/40',
  unchanged: 'bg-slate-500/20 text-slate-400 border-slate-500/30'
};

export const statusLabel = {
  added: 'Added',
  modified: 'Modified',
  removed: 'Removed',
  unchanged: 'Unchanged'
};




