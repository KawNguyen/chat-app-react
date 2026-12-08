import { z } from "zod"

const signUpBaseSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})

export const signUpSchema = signUpBaseSchema
  .extend({
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

export const signUpRequestSchema = signUpBaseSchema

export const signInSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(8, "Current password must be at least 8 characters")
      .max(32, "Password cannot exceed 32 characters"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(32, "Password cannot exceed 32 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

export type signUpFormValues = z.infer<typeof signUpSchema>
export type signUpRequest = z.infer<typeof signUpRequestSchema>
export type SignInFormValues = z.infer<typeof signInSchema>
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>
