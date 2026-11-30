import React, { useState, useRef, useId } from 'react';
import { UploadCloud, File, X } from 'lucide-react';
import { FormField } from './FormField';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  file?: File;
}

export interface FileUploadProps {
  id?: string;
  files?: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
  multiple?: boolean;
  maxSizeMb?: number;
  accept?: string;
  label?: React.ReactNode;
  description?: string;
  error?: string;
  tooltip?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  wrapperClassName?: string;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function FileUpload({
  id: customId,
  files = [],
  onFilesChange,
  multiple = false,
  maxSizeMb = 10,
  accept,
  label,
  description,
  error: customError,
  tooltip,
  required,
  disabled,
  className,
  wrapperClassName,
}: FileUploadProps) {
  const generatedId = useId();
  const id = customId || generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const error = customError || fileError;

  const handleFileProcess = (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    setFileError(null);

    const maxSizeBytes = maxSizeMb * 1024 * 1024;
    const newFiles: UploadedFile[] = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];

      if (file.size > maxSizeBytes) {
        setFileError(`File "${file.name}" exceeds the maximum limit of ${maxSizeMb}MB.`);
        return;
      }

      newFiles.push({
        id: `${file.name}-${Date.now()}-${i}`,
        name: file.name,
        size: file.size,
        type: file.type,
        file,
      });
    }

    if (multiple) {
      onFilesChange([...files, ...newFiles]);
    } else {
      onFilesChange(newFiles.slice(0, 1));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    handleFileProcess(e.dataTransfer.files);
  };

  const removeFile = (fileId: string) => {
    onFilesChange(files.filter((f) => f.id !== fileId));
    setFileError(null);
  };

  const uploadElement = (
    <div className={cn('space-y-3 w-full', className)}>
      {/* Drag & Drop Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={cn(
          'flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-6 text-center transition-colors cursor-pointer',
          'hover:border-primary/60 hover:bg-muted/30',
          isDragging && 'border-primary bg-primary/5 ring-2 ring-primary/20',
          disabled && 'cursor-not-allowed opacity-60 bg-muted/20 pointer-events-none',
          error && 'border-destructive/60 bg-destructive/5'
        )}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple={multiple}
          accept={accept}
          disabled={disabled}
          onChange={(e) => handleFileProcess(e.target.files)}
          className="hidden"
          aria-hidden="true"
        />

        <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground ring-4 ring-muted/30">
          <UploadCloud className="size-5" />
        </div>

        <p className="mt-3 text-xs font-medium text-foreground">
          <span className="text-primary hover:underline font-semibold">Click to upload</span> or drag and drop
        </p>

        <p className="mt-1 text-[11px] text-muted-foreground">
          {accept ? `Supported formats: ${accept}` : 'Any format supported'}{' '}
          (Max size: {maxSizeMb}MB{multiple ? ', multiple files' : ''})
        </p>
      </div>

      {/* Selected File Previews */}
      {files.length > 0 && (
        <div className="space-y-1.5">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between rounded-lg border border-border bg-card p-2 text-xs text-card-foreground shadow-2xs"
            >
              <div className="flex items-center gap-2.5 truncate pr-2">
                <File className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <div className="flex flex-col truncate">
                  <span className="truncate font-medium text-foreground">{file.name}</span>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {formatBytes(file.size)}
                  </span>
                </div>
              </div>

              {!disabled && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(file.id);
                  }}
                  aria-label={`Remove file ${file.name}`}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="size-3.5" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (label || description || error) {
    return (
      <FormField
        id={id}
        label={label}
        description={description}
        error={error ?? undefined}
        required={required}
        tooltip={tooltip}
        className={wrapperClassName}
      >
        {uploadElement}
      </FormField>
    );
  }

  return uploadElement;
}
