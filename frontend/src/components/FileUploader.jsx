import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUploadCloud } from 'react-icons/fi';
import clsx from 'clsx';

const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/msword': ['.doc']
};

const DropTarget = ({ label, file, onDrop, disabled }) => {
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    multiple: false,
    accept: ACCEPTED_TYPES,
    disabled
  });

  return (
    <div
      {...getRootProps()}
      className={clsx(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/70 bg-slate-900/60 px-6 py-10 text-center transition-all',
        isDragActive && 'border-brand bg-brand/10',
        disabled && 'cursor-not-allowed opacity-60'
      )}
    >
      <input {...getInputProps()} />
      <FiUploadCloud className="mb-4 h-10 w-10 text-brand" />
      <p className="text-lg font-semibold tracking-tight text-slate-100">{label}</p>
      <p className="mt-2 text-sm text-slate-400">Drop a PDF or DOCX file, or click to browse</p>
      {file && (
        <p className="mt-4 rounded-full bg-slate-800 px-4 py-2 text-sm text-brand">
          {file.name}
        </p>
      )}
      {fileRejections.length > 0 && (
        <p className="mt-3 text-sm text-status-removed">Unsupported file. Use PDF or DOCX.</p>
      )}
    </div>
  );
};

const FileUploader = ({ projectFile, workingFile, onProjectSelect, onWorkingSelect, onSubmit, onReset, loading, progressMessage }) => {
  const onDropProject = useCallback((accepted) => {
    if (accepted?.[0]) onProjectSelect(accepted[0]);
  }, [onProjectSelect]);

  const onDropWorking = useCallback((accepted) => {
    if (accepted?.[0]) onWorkingSelect(accepted[0]);
  }, [onWorkingSelect]);

  const handleSubmit = async () => {
    if (!projectFile || !workingFile || loading) return;
    await onSubmit({ projectFile, workingFile });
  };

  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-950/60 p-8 shadow-xl">
      <header className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold text-slate-100">Upload documents</h2>
        <p className="text-sm text-slate-400">
          Compare latest working documentation against the approved project documentation.
        </p>
      </header>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <DropTarget label="Project Documentation" file={projectFile} onDrop={onDropProject} disabled={loading} />
        <DropTarget label="Working Documentation" file={workingFile} onDrop={onDropWorking} disabled={loading} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!projectFile || !workingFile || loading}
          className={clsx(
            'inline-flex items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/20 transition focus:ring-2 focus:ring-brand focus:ring-offset-2 focus:ring-offset-slate-950',
            (loading || !projectFile || !workingFile) && 'cursor-not-allowed opacity-60'
          )}
        >
          {loading ? 'Analyzing…' : 'Analyze & Compare'}
        </button>
        <button
          type="button"
          onClick={onReset}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-full border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white focus:outline-none"
        >
          Reset
        </button>
        {(loading || progressMessage) && (
          <span className="inline-flex items-center rounded-full bg-slate-900/80 px-4 py-2 text-xs text-slate-200">
            {progressMessage || 'Processing comparison…'}
          </span>
        )}
      </div>
    </section>
  );
};

export default FileUploader;

