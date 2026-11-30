import type { SelectOption } from '@/components/forms/SelectDropdown';
import type { RadioOption } from '@/components/forms/RadioGroup';

// ─── Field Types ──────────────────────────────────────────────────────────────

export type FieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'url'
  | 'tel'
  | 'textarea'
  | 'select'
  | 'multiselect'
  | 'searchable-select'
  | 'checkbox'
  | 'radio'
  | 'switch'
  | 'date'
  | 'time'
  | 'file'
  | 'hidden';

// ─── Conditional logic ────────────────────────────────────────────────────────

export type ConditionOperator = 'eq' | 'neq' | 'includes' | 'truthy' | 'falsy';

export interface FieldCondition {
  /** The other field's name to watch */
  field: string;
  operator: ConditionOperator;
  value?: unknown;
}

// ─── Single Field Config ──────────────────────────────────────────────────────

export interface FieldConfig {
  /** Must match a key in the form values object */
  name: string;
  type: FieldType;
  label?: string;
  description?: string;
  placeholder?: string;
  tooltip?: string;
  required?: boolean;
  disabled?: boolean;
  /** For select, multiselect, searchable-select, radio */
  options?: SelectOption[] | RadioOption[];
  /** For textarea */
  rows?: number;
  maxLength?: number;
  /** For file */
  maxSizeMb?: number;
  accept?: string;
  multiple?: boolean;
  /** For number/text */
  min?: number | string;
  max?: number | string;
  /** Width share in a grid: 1 = full width, 2 = half, etc. */
  colSpan?: 1 | 2 | 3 | 4;
  /** Show/hide based on another field's value */
  condition?: FieldCondition;
  /** Arbitrary className applied to the field wrapper */
  className?: string;
}

// ─── Section Config ───────────────────────────────────────────────────────────

export interface FormSectionConfig {
  id: string;
  title?: string;
  description?: string;
  fields: FieldConfig[];
  /** Number of columns in this section's grid */
  columns?: 1 | 2 | 3 | 4;
  /** Collapse this section by default */
  collapsible?: boolean;
  defaultOpen?: boolean;
}

// ─── Full Form Config ─────────────────────────────────────────────────────────

export interface DynamicFormConfig {
  sections: FormSectionConfig[];
  /** Submit button label */
  submitLabel?: string;
  /** Cancel button label */
  cancelLabel?: string;
  /** Show reset button */
  showReset?: boolean;
  /** Layout direction for form actions */
  actionsAlign?: 'start' | 'center' | 'end' | 'between';
}
