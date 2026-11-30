import { z } from "zod";
import {
  dateRangeSchema,
  dateStringSchema,
  emailSchema,
  optionalString,
  phoneSchema,
  requiredString,
  strongPassword,
  urlSchema,
} from "../validation";

// ─── Auth Schemas ─────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().default(false),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: strongPassword,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: strongPassword,
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

export const twoFactorSchema = z.object({
  code: z
    .string()
    .length(6, "Code must be exactly 6 digits")
    .regex(/^\d+$/, "Code must contain only digits"),
});

// ─── User / Profile Schemas ───────────────────────────────────────────────────

export const updateProfileSchema = z.object({
  firstName: requiredString("First name", 1, 50),
  lastName: requiredString("Last name", 1, 50),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must not exceed 30 characters")
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      "Username may only contain letters, numbers, _, . and -",
    )
    .optional()
    .or(z.literal("")),
  email: emailSchema,
  phone: phoneSchema,
  bio: optionalString(500),
  avatarUrl: urlSchema,
});

// ─── Organization / Company Schemas ──────────────────────────────────────────

export const organizationSchema = z.object({
  name: requiredString("Organization name", 2, 100),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .max(60)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug: lowercase letters, numbers, and hyphens only",
    ),
  website: urlSchema,
  email: emailSchema.optional().or(z.literal("")),
  phone: phoneSchema,
  address: optionalString(255),
  description: optionalString(1000),
});

// ─── Generic Entity Schemas ───────────────────────────────────────────────────

export const nameDescriptionSchema = z.object({
  name: requiredString("Name", 2, 100),
  description: optionalString(500),
});

export const contactSchema = z.object({
  firstName: requiredString("First name", 1, 50),
  lastName: requiredString("Last name", 1, 50),
  email: emailSchema,
  phone: phoneSchema,
});

export const addressSchema = z.object({
  street: requiredString("Street", 1, 100),
  city: requiredString("City", 1, 100),
  state: optionalString(100),
  postalCode: z
    .string()
    .regex(/^[A-Za-z0-9\s\-]{3,10}$/, "Enter a valid postal code")
    .optional()
    .or(z.literal("")),
  country: requiredString("Country", 2, 100),
});

// ─── Date Range Schema ────────────────────────────────────────────────────────

export const dateRangeFormSchema = z.object({
  range: dateRangeSchema,
});

// ─── Search / Filter Schema ───────────────────────────────────────────────────

export const searchFilterSchema = z.object({
  query: z.string().max(200).optional(),
  status: z.string().optional(),
  startDate: dateStringSchema.optional().or(z.literal("")),
  endDate: dateStringSchema.optional().or(z.literal("")),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(20),
});

// ─── Inferred Types ───────────────────────────────────────────────────────────

export type LoginFormValues = z.infer<typeof loginSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
export type TwoFactorFormValues = z.infer<typeof twoFactorSchema>;
export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;
export type OrganizationFormValues = z.infer<typeof organizationSchema>;
export type ContactFormValues = z.infer<typeof contactSchema>;
export type AddressFormValues = z.infer<typeof addressSchema>;
export type SearchFilterFormValues = z.infer<typeof searchFilterSchema>;
