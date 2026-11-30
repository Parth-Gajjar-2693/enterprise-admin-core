/**
 * FormController.tsx
 *
 * Thin RHF Controller wrappers for every existing form component.
 *
 * Architecture decision:
 * - Each controller uses `useFormContext()` so it works inside <AppForm>
 *   without manually threading `control` props down.
 * - Errors are extracted from RHF's formState automatically.
 * - Props forwarded exactly mirror the underlying component's API so
 *   consumers don't need to learn a new API — just prefix the component
 *   name with "F" (e.g. FTextInput, FSelectDropdown).
 */
import { useFormContext, Controller, type FieldValues, type Path } from 'react-hook-form';
import { TextInput, type TextInputProps } from '@/components/forms/TextInput';
import { TextareaField, type TextareaFieldProps } from '@/components/forms/TextareaField';
import { SelectDropdown, type SelectDropdownProps } from '@/components/forms/SelectDropdown';
import { MultiSelect, type MultiSelectProps } from '@/components/forms/MultiSelect';
import { SearchableSelect, type SearchableSelectProps } from '@/components/forms/SearchableSelect';
import { CheckboxField, type CheckboxFieldProps } from '@/components/forms/CheckboxField';
import { RadioGroup, type RadioGroupProps } from '@/components/forms/RadioGroup';
import { SwitchField, type SwitchFieldProps } from '@/components/forms/SwitchField';
import { DatePicker, type DatePickerProps } from '@/components/forms/DatePicker';
import { TimePicker, type TimePickerProps } from '@/components/forms/TimePicker';
import { FileUpload, type FileUploadProps, type UploadedFile } from '@/components/forms/FileUpload';

// ─── Shared controller prop ───────────────────────────────────────────────────

interface ControllerFieldProps<T extends FieldValues> {
  name: Path<T>;
}

// ─── FTextInput ───────────────────────────────────────────────────────────────

export type FTextInputProps<T extends FieldValues> = ControllerFieldProps<T> &
  Omit<TextInputProps, 'name' | 'value' | 'onChange' | 'error'>;

export function FTextInput<T extends FieldValues>({ name, ...rest }: FTextInputProps<T>) {
  const { control, formState } = useFormContext<T>();
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <TextInput {...rest} {...field} value={field.value ?? ''} error={error} />
      )}
    />
  );
}

// ─── FTextareaField ───────────────────────────────────────────────────────────

export type FTextareaFieldProps<T extends FieldValues> = ControllerFieldProps<T> &
  Omit<TextareaFieldProps, 'name' | 'value' | 'onChange' | 'error'>;

export function FTextareaField<T extends FieldValues>({ name, ...rest }: FTextareaFieldProps<T>) {
  const { control, formState } = useFormContext<T>();
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <TextareaField {...rest} {...field} value={field.value ?? ''} error={error} />
      )}
    />
  );
}

// ─── FSelectDropdown ──────────────────────────────────────────────────────────

export type FSelectDropdownProps<T extends FieldValues> = ControllerFieldProps<T> &
  Omit<SelectDropdownProps, 'name' | 'value' | 'onChange' | 'error'>;

export function FSelectDropdown<T extends FieldValues>({
  name,
  ...rest
}: FSelectDropdownProps<T>) {
  const { control, formState } = useFormContext<T>();
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <SelectDropdown
          {...rest}
          value={field.value ?? ''}
          onChange={(val) => field.onChange(val)}
          error={error}
        />
      )}
    />
  );
}

// ─── FMultiSelect ─────────────────────────────────────────────────────────────
export type FMultiSelectProps<T extends FieldValues> =
  ControllerFieldProps<T> &
  Omit<MultiSelectProps, 'name' | 'values' | 'onChange' | 'error'>;

export function FMultiSelect<T extends FieldValues>({
  name,
  ...rest
}: FMultiSelectProps<T>) {
  const { control } = useFormContext<T>();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <MultiSelect
          {...rest}
          values={field.value ?? []}
          onChange={field.onChange}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}

// ─── FSearchableSelect ────────────────────────────────────────────────────────

export type FSearchableSelectProps<T extends FieldValues> = ControllerFieldProps<T> &
  Omit<SearchableSelectProps, 'name' | 'value' | 'onChange' | 'error'>;

export function FSearchableSelect<T extends FieldValues>({
  name,
  ...rest
}: FSearchableSelectProps<T>) {
  const { control, formState } = useFormContext<T>();
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <SearchableSelect
          {...rest}
          value={field.value ?? ''}
          onChange={(val) => field.onChange(val)}
          error={error}
        />
      )}
    />
  );
}

// ─── FCheckboxField ───────────────────────────────────────────────────────────

export type FCheckboxFieldProps<T extends FieldValues> = ControllerFieldProps<T> &
  Omit<CheckboxFieldProps, 'checked' | 'onCheckedChange' | 'error'>;

export function FCheckboxField<T extends FieldValues>({ name, ...rest }: FCheckboxFieldProps<T>) {
  const { control, formState } = useFormContext<T>();
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <CheckboxField
          {...rest}
          checked={!!field.value}
          onCheckedChange={(checked) => field.onChange(checked)}
          error={error}
        />
      )}
    />
  );
}

// ─── FRadioGroup ──────────────────────────────────────────────────────────────

export type FRadioGroupProps<T extends FieldValues> = ControllerFieldProps<T> &
  Omit<RadioGroupProps, 'value' | 'onChange' | 'error'>;

export function FRadioGroup<T extends FieldValues>({ name, ...rest }: FRadioGroupProps<T>) {
  const { control, formState } = useFormContext<T>();
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <RadioGroup
          {...rest}
          value={field.value ?? ''}
          onChange={(val) => field.onChange(val)}
          error={error}
        />
      )}
    />
  );
}

// ─── FSwitchField ─────────────────────────────────────────────────────────────

export type FSwitchFieldProps<T extends FieldValues> = ControllerFieldProps<T> &
  Omit<SwitchFieldProps, 'checked' | 'onCheckedChange' | 'error'>;

export function FSwitchField<T extends FieldValues>({ name, ...rest }: FSwitchFieldProps<T>) {
  const { control, formState } = useFormContext<T>();
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <SwitchField
          {...rest}
          checked={!!field.value}
          onCheckedChange={(checked) => field.onChange(checked)}
          error={error}
        />
      )}
    />
  );
}

// ─── FDatePicker ──────────────────────────────────────────────────────────────

export type FDatePickerProps<T extends FieldValues> = ControllerFieldProps<T> &
  Omit<DatePickerProps, 'value' | 'onChange' | 'error'>;

export function FDatePicker<T extends FieldValues>({ name, ...rest }: FDatePickerProps<T>) {
  const { control, formState } = useFormContext<T>();
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <DatePicker
          {...rest}
          value={field.value ?? ''}
          onChange={(val) => field.onChange(val)}
          error={error}
        />
      )}
    />
  );
}

// ─── FTimePicker ──────────────────────────────────────────────────────────────

export type FTimePickerProps<T extends FieldValues> = ControllerFieldProps<T> &
  Omit<TimePickerProps, 'value' | 'onChange' | 'error'>;

export function FTimePicker<T extends FieldValues>({ name, ...rest }: FTimePickerProps<T>) {
  const { control, formState } = useFormContext<T>();
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <TimePicker
          {...rest}
          value={field.value ?? ''}
          onChange={(val) => field.onChange(val)}
          error={error}
        />
      )}
    />
  );
}

// ─── FFileUpload ──────────────────────────────────────────────────────────────

export type FFileUploadProps<T extends FieldValues> = ControllerFieldProps<T> &
  Omit<FileUploadProps, 'files' | 'onFilesChange' | 'error'>;

export function FFileUpload<T extends FieldValues>({ name, ...rest }: FFileUploadProps<T>) {
  const { control, formState } = useFormContext<T>();
  const error = formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FileUpload
          {...rest}
          files={(field.value as UploadedFile[]) ?? []}
          onFilesChange={(files) => field.onChange(files)}
          error={error}
        />
      )}
    />
  );
}

// ─── Re-export useFormContext for convenience ─────────────────────────────────

export { useFormContext } from 'react-hook-form';
