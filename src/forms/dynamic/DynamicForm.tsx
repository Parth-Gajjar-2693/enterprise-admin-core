import { type FieldValues, type DefaultValues } from 'react-hook-form';
import { type ZodType } from 'zod';
import { AppForm } from '@/forms/core/AppForm';
import { FormErrorSummary } from '@/forms/core/FormErrorSummary';
import { FormActions } from '@/components/forms/FormActions';
import { CollapsiblePanel } from '@/components/layout/CollapsiblePanel';
import { DynamicField } from './DynamicField';
import type { DynamicFormConfig } from './types';
import { cn } from '@/lib/utils';

const COL_CLASS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

const COL_SPAN_CLASS: Record<number, string> = {
  1: 'col-span-1',
  2: 'col-span-1 sm:col-span-2',
  3: 'col-span-1 sm:col-span-2 lg:col-span-3',
  4: 'col-span-1 sm:col-span-2 lg:col-span-4',
};

interface DynamicFormProps<TValues extends FieldValues> {
  config: DynamicFormConfig;
  schema?: ZodType<TValues>;
  defaultValues?: DefaultValues<TValues>;
  onSubmit: (data: TValues) => Promise<void> | void;
  onCancel?: () => void;
  isSubmitting?: boolean;
  className?: string;
}

/**
 * DynamicForm — Renders a complete form from a JSON-like config object.
 *
 * Architecture decisions:
 * - Sections are iterated and each field rendered by DynamicField.
 * - Collapsible sections wrap in CollapsiblePanel.
 * - Grid columns per section are configurable (1–4).
 * - Conditional fields are handled inside DynamicField (zero config needed here).
 * - FormErrorSummary renders a banner if any fields are invalid on submit.
 */
export function DynamicForm<TValues extends FieldValues>({
  config,
  schema,
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  className,
}: DynamicFormProps<TValues>) {
  const {
    sections,
    submitLabel = 'Save',
    cancelLabel = 'Cancel',
    showReset = false,
    actionsAlign = 'end',
  } = config;

  return (
    <AppForm
      schema={schema}
      defaultValues={defaultValues}
      onSubmit={onSubmit}
      className={cn('space-y-6', className)}
    >
      {/* Global error summary */}
      <FormErrorSummary />

      {sections.map((section) => {
        const grid = (
          <div className={cn('grid gap-4', COL_CLASS[section.columns ?? 1])}>
            {section.fields.map((field) => (
              <div
                key={field.name}
                className={COL_SPAN_CLASS[field.colSpan ?? 1]}
              >
                <DynamicField field={field} />
              </div>
            ))}
          </div>
        );

        if (section.collapsible) {
          return (
            <CollapsiblePanel
              key={section.id}
              title={section.title ?? section.id}
              description={section.description}
              defaultOpen={section.defaultOpen ?? true}
            >
              {grid}
            </CollapsiblePanel>
          );
        }

        return (
          <div key={section.id} className="space-y-4">
            {section.title && (
              <div className="border-b border-border pb-2">
                <h3 className="text-sm font-semibold text-foreground">{section.title}</h3>
                {section.description && (
                  <p className="mt-0.5 text-xs text-muted-foreground">{section.description}</p>
                )}
              </div>
            )}
            {grid}
          </div>
        );
      })}

      <FormActions
        isSubmitting={isSubmitting}
        submitText={submitLabel}
        cancelText={cancelLabel}
        showReset={showReset}
        onCancel={onCancel}
        align={actionsAlign}
      />
    </AppForm>
  );
}
