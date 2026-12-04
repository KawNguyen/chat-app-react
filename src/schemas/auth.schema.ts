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

export type signUpFormValues = z.infer<typeof signUpSchema>
export type signUpRequest = z.infer<typeof signUpRequestSchema>
export type SignInFormValues = z.infer<typeof signInSchema>
