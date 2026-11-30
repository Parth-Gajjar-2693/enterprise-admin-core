import React from 'react';
import {
  useForm,
  FormProvider as RHFFormProvider,
  type UseFormReturn,
  type DefaultValues,
  type FieldValues,
  type SubmitHandler,
  type SubmitErrorHandler,
  type Mode,
  type Resolver,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ZodType } from 'zod';
import { cn } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AppFormProps<TValues extends FieldValues> {
  /** Zod schema — optional, raw RHF options apply if omitted */
  schema?: ZodType<TValues>;
  /** Initial field values */
  defaultValues?: DefaultValues<TValues>;
  /** Called with validated data on successful submit */
  onSubmit: SubmitHandler<TValues>;
  /** Called with RHF errors when validation fails */
  onError?: SubmitErrorHandler<TValues>;
  /** RHF validation trigger mode */
  mode?: Mode;
  /** Provide access to the form instance externally */
  formRef?: React.Ref<UseFormReturn<TValues, any, TValues>>;
  /** Form children or render-prop function */
  children:
    | React.ReactNode
    | ((form: UseFormReturn<TValues, any, TValues>) => React.ReactNode);
  className?: string;
  id?: string;
  /** Disable native browser validation */
  noValidate?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * AppForm — Universal form wrapper for the Enterprise Admin Core.
 *
 * Architecture decisions:
 * - Integrates React Hook Form + Zod.
 * - Wraps children in RHF FormProvider.
 * - Supports render-prop pattern.
 * - Defaults to onBlur validation mode.
 */
export function AppForm<TValues extends FieldValues>({
  schema,
  defaultValues,
  onSubmit,
  onError,
  mode = 'onBlur',
  formRef,
  children,
  className,
  id,
  noValidate = true,
}: AppFormProps<TValues>) {
  const resolver = schema
    ? (zodResolver(schema) as Resolver<TValues, any, TValues>)
    : undefined;

  const form = useForm<TValues, any, TValues>({
    resolver,
    defaultValues,
    mode,
  });

  // Expose form instance via ref
  React.useImperativeHandle(formRef, () => form);

  return (
    <RHFFormProvider {...form}>
      <form
        id={id}
        onSubmit={form.handleSubmit(onSubmit, onError)}
        className={cn('w-full', className)}
        noValidate={noValidate}
      >
        {typeof children === 'function' ? children(form) : children}
      </form>
    </RHFFormProvider>
  );
}