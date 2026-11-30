/**
 * Centralized validation message factory.
 * Always import messages from here to keep copy consistent across all schemas.
 */
export const msg = {
  required: (field = 'This field') => `${field} is required`,
  min: (field: string, n: number) => `${field} must be at least ${n} characters`,
  max: (field: string, n: number) => `${field} must not exceed ${n} characters`,
  minNum: (field: string, n: number) => `${field} must be at least ${n}`,
  maxNum: (field: string, n: number) => `${field} must be no more than ${n}`,
  email: () => 'Enter a valid email address',
  url: () => 'Enter a valid URL (https://...)',
  phone: () => 'Enter a valid phone number',
  integer: (field = 'Value') => `${field} must be a whole number`,
  positive: (field = 'Value') => `${field} must be a positive number`,
  passwordStrength: () =>
    'Password must be at least 8 characters and include uppercase, number, and special character',
  passwordMatch: () => 'Passwords do not match',
  fileSize: (maxMb: number) => `File must be smaller than ${maxMb}MB`,
  fileType: (types: string[]) => `Allowed file types: ${types.join(', ')}`,
  dateInvalid: () => 'Enter a valid date',
  dateFuture: () => 'Date must be in the future',
  datePast: () => 'Date must be in the past',
  dateAfter: (ref: string) => `Date must be after ${ref}`,
  dateBefore: (ref: string) => `Date must be before ${ref}`,
  minItems: (n: number) => `Select at least ${n} item${n > 1 ? 's' : ''}`,
  maxItems: (n: number) => `Select no more than ${n} item${n > 1 ? 's' : ''}`,
  exact: (field: string, n: number) => `${field} must be exactly ${n} characters`,
  noWhitespace: () => 'No leading or trailing spaces allowed',
  alphanumeric: () => 'Only letters and numbers are allowed',
  slugFormat: () => 'Only lowercase letters, numbers, and hyphens allowed',
} as const;
