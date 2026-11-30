import { z } from 'zod';
import { msg } from './messages';

// ─── Primitive Validators ─────────────────────────────────────────────────────

/** Required non-empty string with optional min/max */
export const requiredString = (
  field = 'This field',
  min = 1,
  max = 255,
) =>
  z
    .string({
      error: msg.required(field),
    })
    .min(min, { error: msg.min(field, min) })
    .max(max, { error: msg.max(field, max) })
    .trim();

/** Optional string — allows empty */
export const optionalString = (max = 255) =>
  z
    .string()
    .max(max)
    .trim()
    .optional()
    .or(z.literal(''));

/** Email address */
export const emailSchema = z
  .string({
    error: msg.required('Email'),
  })
  .min(1, { error: msg.required('Email') })
  .email({ error: msg.email() })
  .toLowerCase()
  .trim();

/** URL — must start with https:// */
export const urlSchema = z
  .string()
  .url(msg.url())
  .startsWith('https://', 'URL must use HTTPS')
  .optional()
  .or(z.literal(''));

/** Phone number — E.164 or common format */
export const phoneSchema = z
  .string()
  .regex(/^\+?[\d\s\-().]{7,20}$/, msg.phone())
  .optional()
  .or(z.literal(''));

/** Positive integer */
export const positiveInt = (field = 'Value') =>
  z
    .number({ error: msg.integer(field) })
    .int({ error: msg.integer(field) })
    .positive({ error: msg.positive(field) });

/** Non-negative number (0 allowed) */
export const nonNegativeNum = (field = 'Value') =>
  z
    .number({ error: msg.integer(field) })
    .min(0, { error: msg.positive(field) });

// ─── Password Validators ──────────────────────────────────────────────────────

/** Strong password */
export const strongPassword = z
  .string({ error: msg.required('Password') })
  .min(8, { error: msg.min('Password', 8) })
  .regex(/[A-Z]/, { error: 'Must include at least one uppercase letter' })
  .regex(/[0-9]/, { error: 'Must include at least one number' })
  .regex(/[^A-Za-z0-9]/, {
    error: 'Must include at least one special character',
  });

/** Password + confirm match — use on the outer object */
export const passwordConfirmRefinement = <T extends { password: string; confirmPassword: string }>(
  schema: z.ZodType<T>,
) =>
  schema.refine((v) => v.password === v.confirmPassword, {
    message: msg.passwordMatch(),
    path: ['confirmPassword'],
  });

// ─── Date Validators ──────────────────────────────────────────────────────────

/** ISO date string (YYYY-MM-DD) */
export const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, msg.dateInvalid())
  .refine((v) => !isNaN(Date.parse(v)), msg.dateInvalid());

/** Date in the future */
export const futureDateSchema = dateStringSchema.refine(
  (v) => new Date(v) > new Date(),
  msg.dateFuture(),
);

/** Date in the past */
export const pastDateSchema = dateStringSchema.refine(
  (v) => new Date(v) < new Date(),
  msg.datePast(),
);

/** Date range (start must be before end) */
export const dateRangeSchema = z
  .object({ startDate: dateStringSchema, endDate: dateStringSchema })
  .refine((v) => !v.startDate || !v.endDate || new Date(v.startDate) <= new Date(v.endDate), {
    message: msg.dateAfter('start date'),
    path: ['endDate'],
  });

// ─── File Validators ──────────────────────────────────────────────────────────

export interface FileValidationOptions {
  maxSizeMb?: number;
  allowedTypes?: string[]; // e.g. ['image/png', 'application/pdf']
  required?: boolean;
}

/** Validate a browser File object */
export const fileSchema = (opts: FileValidationOptions = {}) => {
  const { maxSizeMb = 10, allowedTypes, required = false } = opts;

  let schema = z.instanceof(File, { message: 'Please select a file' });

  if (maxSizeMb) {
    schema = schema.refine(
      (f) => f.size <= maxSizeMb * 1024 * 1024,
      msg.fileSize(maxSizeMb),
    ) as typeof schema;
  }

  if (allowedTypes?.length) {
    schema = schema.refine(
      (f) => allowedTypes.includes(f.type),
      msg.fileType(allowedTypes),
    ) as typeof schema;
  }

  if (!required) {
    return schema.optional();
  }

  return schema;
};

/** Validate a list of files */
export const fileListSchema = (opts: FileValidationOptions & { minFiles?: number; maxFiles?: number } = {}) => {
  const { minFiles = 0, maxFiles, ...fileOpts } = opts;

  return z
    .array(fileSchema({ ...fileOpts, required: true }) as z.ZodType<File>)
    .min(minFiles, msg.minItems(minFiles))
    .refine(
      (files) => !maxFiles || files.length <= maxFiles,
      msg.maxItems(maxFiles ?? Infinity),
    );
};

// ─── String Format Validators ─────────────────────────────────────────────────

/** URL-safe slug: lowercase, letters, numbers, hyphens */
export const slugSchema = z
  .string()
  .min(1, msg.required('Slug'))
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, msg.slugFormat());

/** Alphanumeric only */
/** Alphanumeric only */
export const alphanumericSchema = (field = 'Value') =>
  z.string().regex(/^[a-zA-Z0-9]+$/, {
    error: `${field} must contain only letters and numbers`,
  });

/** No leading/trailing whitespace */
export const trimmedSchema = (field = 'Value', min = 1) =>
  z
    .string()
    .min(min, msg.required(field))
    .refine((v) => v === v.trim(), msg.noWhitespace());

// ─── Multi-select / Array Validators ─────────────────────────────────────────

/** At least N items selected */
export const minSelectSchema = (n: number) =>
  z.array(z.string()).min(n, msg.minItems(n));

/** At most N items selected */
export const maxSelectSchema = (max: number) =>
  z.array(z.string()).max(max, msg.maxItems(max));

/** Exactly N items */
export const exactSelectSchema = (n: number) =>
  z.array(z.string()).length(n, msg.exact('Selection', n));
