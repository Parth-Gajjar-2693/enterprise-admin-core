import React, { useRef, useState, useId } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Link as LinkIcon,
  RotateCcw,
  Code,
} from 'lucide-react';
import { FormField } from './FormField';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface RichTextEditorProps {
  id?: string;
  value?: string;
  onChange: (value: string) => void;
  label?: React.ReactNode;
  description?: string;
  error?: string;
  tooltip?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  minHeight?: string;
  className?: string;
  wrapperClassName?: string;
}

export function RichTextEditor({
  id: customId,
  value = '',
  onChange,
  label,
  description,
  error,
  tooltip,
  placeholder = 'Write formatted content here...',
  required,
  disabled,
  minHeight = '140px',
  className,
  wrapperClassName,
}: RichTextEditorProps) {
  const generatedId = useId();
  const id = customId || generatedId;
  const editorRef = useRef<HTMLDivElement>(null);
  const [showHtml, setShowHtml] = useState(false);

  const formatDoc = (command: string, arg: string | undefined = undefined) => {
    if (disabled || showHtml) return;
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const addLink = () => {
    if (disabled || showHtml) return;
    const url = prompt('Enter hyperlink URL (https://...):');
    if (url) {
      formatDoc('createLink', url);
    }
  };

  const editorElement = (
    <div
      className={cn(
        'w-full rounded-xl border border-input bg-background overflow-hidden text-foreground transition-colors',
        'focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30',
        disabled && 'cursor-not-allowed opacity-60 bg-muted/40 pointer-events-none',
        error && 'border-destructive focus-within:border-destructive',
        className
      )}
    >
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-border/60 bg-muted/30 p-1.5 text-muted-foreground select-none">
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => formatDoc('bold')}
          title="Bold (Ctrl+B)"
          aria-label="Bold"
          disabled={disabled || showHtml}
        >
          <Bold className="size-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => formatDoc('italic')}
          title="Italic (Ctrl+I)"
          aria-label="Italic"
          disabled={disabled || showHtml}
        >
          <Italic className="size-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => formatDoc('underline')}
          title="Underline (Ctrl+U)"
          aria-label="Underline"
          disabled={disabled || showHtml}
        >
          <Underline className="size-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => formatDoc('strikeThrough')}
          title="Strikethrough"
          aria-label="Strikethrough"
          disabled={disabled || showHtml}
        >
          <Strikethrough className="size-3.5" />
        </Button>

        <div className="mx-1 h-4 w-px bg-border/60" aria-hidden="true" />

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => formatDoc('formatBlock', '<h2>')}
          title="Heading 2"
          aria-label="Heading 2"
          disabled={disabled || showHtml}
        >
          <Heading2 className="size-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => formatDoc('formatBlock', '<h3>')}
          title="Heading 3"
          aria-label="Heading 3"
          disabled={disabled || showHtml}
        >
          <Heading3 className="size-3.5" />
        </Button>

        <div className="mx-1 h-4 w-px bg-border/60" aria-hidden="true" />

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => formatDoc('insertUnorderedList')}
          title="Bullet List"
          aria-label="Bullet List"
          disabled={disabled || showHtml}
        >
          <List className="size-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => formatDoc('insertOrderedList')}
          title="Numbered List"
          aria-label="Numbered List"
          disabled={disabled || showHtml}
        >
          <ListOrdered className="size-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={addLink}
          title="Insert Hyperlink"
          aria-label="Insert Hyperlink"
          disabled={disabled || showHtml}
        >
          <LinkIcon className="size-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => formatDoc('removeFormat')}
          title="Clear Formatting"
          aria-label="Clear Formatting"
          disabled={disabled || showHtml}
        >
          <RotateCcw className="size-3.5" />
        </Button>

        <div className="ml-auto flex items-center">
          <Button
            type="button"
            variant={showHtml ? 'secondary' : 'ghost'}
            size="xs"
            onClick={() => setShowHtml(!showHtml)}
            title="Toggle HTML Source"
            className="h-6 text-[10px] gap-1 font-mono"
            disabled={disabled}
          >
            <Code className="size-3" />
            <span>{showHtml ? 'Rich View' : 'HTML'}</span>
          </Button>
        </div>
      </div>

      {/* Editor Content Area */}
      {showHtml ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          style={{ minHeight }}
          className="w-full p-3 font-mono text-xs text-foreground bg-background outline-none resize-y"
          placeholder="HTML Source code..."
        />
      ) : (
        <div
          ref={editorRef}
          id={id}
          contentEditable={!disabled}
          onInput={handleInput}
          dangerouslySetInnerHTML={{ __html: value }}
          style={{ minHeight }}
          data-placeholder={placeholder}
          className={cn(
            'p-3 text-xs text-foreground outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground',
            '[&_h2]:text-base [&_h2]:font-bold [&_h2]:mb-2 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mb-1',
            '[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2',
            '[&_a]:text-primary [&_a]:underline'
          )}
        />
      )}
    </div>
  );

  if (label || description || error) {
    return (
      <FormField
        id={id}
        label={label}
        description={description}
        error={error}
        required={required}
        tooltip={tooltip}
        className={wrapperClassName}
      >
        {editorElement}
      </FormField>
    );
  }

  return editorElement;
}
