import { useRef, useState } from 'react';
import type { DragEvent, ChangeEvent } from 'react';
import { validateFile, formatFileSize, isImageMimeType } from '../../utils/fileUtils';

interface FileUploadProps {
  value: File | null;
  onChange: (file: File | null) => void;
  error?: string;
}

export function FileUpload({ value, onChange, error }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  function processFile(file: File) {
    const err = validateFile(file);
    if (err) {
      setValidationError(err);
      onChange(null);
    } else {
      setValidationError(null);
      onChange(file);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  }

  const displayError = validationError ?? error;
  const isImage = value?.type && isImageMimeType(value.type);
  const preview = value && isImage ? URL.createObjectURL(value) : null;

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={[
          'flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors',
          dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:border-blue-300 hover:bg-blue-50',
          displayError ? 'border-red-300' : '',
        ].join(' ')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        aria-label="Área de upload de ficheiro. Clique ou arraste um ficheiro aqui."
      >
        {value ? (
          <div className="flex items-center gap-3">
            {preview ? (
              <img src={preview} alt="Preview" className="h-12 w-12 rounded object-cover" />
            ) : (
              <i className="bi bi-file-earmark-pdf text-red-400 text-3xl" aria-hidden="true"></i>
            )}
            <div>
              <p className="text-sm font-medium text-gray-700">{value.name}</p>
              <p className="text-xs text-gray-400">{formatFileSize(value.size)}</p>
            </div>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onChange(null); setValidationError(null); }}
              className="ml-2 text-xs text-red-500 hover:text-red-700"
              aria-label="Remover ficheiro"
            >
              ✕
            </button>
          </div>
        ) : (
          <>
            <span className="text-3xl" aria-hidden="true">📁</span>
            <p className="mt-2 text-sm text-gray-600">
              Arraste um ficheiro aqui ou <span className="font-medium text-blue-600">clique para seleccionar</span>
            </p>
            <p className="mt-1 text-xs text-gray-400">PDF, JPEG, PNG, GIF, WebP — máx. 10 MB</p>
          </>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,image/*"
        onChange={handleChange}
        className="hidden"
        aria-hidden="true"
      />
      {displayError && (
        <p className="mt-1 text-xs text-red-600" role="alert">{displayError}</p>
      )}
    </div>
  );
}
