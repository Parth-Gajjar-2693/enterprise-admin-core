import { useWatch } from 'react-hook-form';
import type { FieldConfig, ConditionOperator } from './types';
import {
  FTextInput,
  FTextareaField,
  FSelectDropdown,
  FMultiSelect,
  FSearchableSelect,
  FCheckboxField,
  FRadioGroup,
  FSwitchField,
  FDatePicker,
  FTimePicker,
  FFileUpload,
} from '@/forms/core/FormControllers';
import type { SelectOption } from '@/components/forms/SelectDropdown';
import type { RadioOption } from '@/components/forms/RadioGroup';

// ─── Condition Evaluator ──────────────────────────────────────────────────────

function evaluateCondition(
  value: unknown,
  operator: ConditionOperator,
  target: unknown,
): boolean {
  switch (operator) {
    case 'eq':
      return value === target;
    case 'neq':
      return value !== target;
    case 'includes':
      return Array.isArray(value) && value.includes(target);
    case 'truthy':
      return !!value;
    case 'falsy':
      return !value;
    default:
      return true;
  }
}

// ─── DynamicField ─────────────────────────────────────────────────────────────

interface DynamicFieldProps {
  field: FieldConfig;
}

/**
 * DynamicField — Renders the correct form component for a given FieldConfig.
 * Handles conditional visibility by watching the dependency field.
 */
export function DynamicField({ field }: DynamicFieldProps) {

  // Watch the conditional dependency field if present
  const conditionValue = useWatch({
    name: field.condition?.field ?? '__never__',
    disabled: !field.condition,
  });

  // Evaluate visibility condition
  if (field.condition) {
    const shouldShow = evaluateCondition(
      conditionValue,
      field.condition.operator,
      field.condition.value,
    );
    if (!shouldShow) return null;
  }

  if (field.type === 'hidden') return null;

  const commonProps = {
    label: field.label,
    description: field.description,
    placeholder: field.placeholder,
    tooltip: field.tooltip,
    required: field.required,
    disabled: field.disabled,
    className: field.className,
  };

  switch (field.type) {
    case 'text':
    case 'email':
    case 'password':
    case 'number':
    case 'url':
    case 'tel':
      return (
        <FTextInput
          name={field.name as never}
          type={field.type}
          maxLength={field.maxLength}
          min={field.type === 'number' ? field.min : undefined}
          max={field.type === 'number' ? field.max : undefined}
          {...commonProps}
        />
      );

    case 'textarea':
      return (
        <FTextareaField
          name={field.name as never}
          rows={field.rows ?? 3}
          maxLength={field.maxLength}
          {...commonProps}
        />
      );

    case 'select':
      return (
        <FSelectDropdown
          name={field.name as never}
          options={(field.options ?? []) as SelectOption[]}
          {...commonProps}
        />
      );

    case 'multiselect':
      return (
        <FMultiSelect
          name={field.name as never}
          options={(field.options ?? []) as SelectOption[]}
          {...commonProps}
        />
      );

    case 'searchable-select':
      return (
        <FSearchableSelect
          name={field.name as never}
          options={(field.options ?? []) as SelectOption[]}
          {...commonProps}
        />
      );

    case 'checkbox':
      return (
        <FCheckboxField
          name={field.name as never}
          label={field.label ?? ''}
          description={field.description}
          disabled={field.disabled}
        />
      );

    case 'radio':
      return (
        <FRadioGroup
          name={field.name as never}
          label={field.label}
          options={(field.options ?? []) as RadioOption[]}
          description={field.description}
          disabled={field.disabled}
        />
      );

    case 'switch':
      return (
        <FSwitchField
          name={field.name as never}
          label={field.label ?? ''}
          description={field.description}
          disabled={field.disabled}
        />
      );

    case 'date':
      return <FDatePicker name={field.name as never} {...commonProps} />;

    case 'time':
      return <FTimePicker name={field.name as never} {...commonProps} />;

    case 'file':
      return (
        <FFileUpload
          name={field.name as never}
          multiple={field.multiple}
          maxSizeMb={field.maxSizeMb}
          accept={field.accept}
          {...commonProps}
        />
      );

    default:
      return null;
  }
}
