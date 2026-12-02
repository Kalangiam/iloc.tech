import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(10, "Use at least 10 characters")
  .max(128, "Use at most 128 characters");

const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(200);
const name = z.string().trim().min(2, "Please enter your name").max(120);

export const registerSchema = z.object({ name, email, password: passwordSchema });
export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password").max(128) });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ token: z.string().min(1), password: passwordSchema });
export const profileSchema = z.object({ name });
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password").max(128),
  newPassword: passwordSchema,
});

export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
};

export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
