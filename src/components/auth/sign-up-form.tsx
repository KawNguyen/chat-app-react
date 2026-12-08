import { useForm } from "@tanstack/react-form"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/hooks/use-auth"
import { signUpSchema } from "@/schemas/auth.schema"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "../ui/toast"
import GoogleButton from "./button/google-button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card"

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const navigate = useNavigate()
  const { signUp } = useAuth()
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: signUpSchema,
    },
    onSubmit: async ({ value }) => {
      const signUpData = {
        email: value.email,
        password: value.password,
      }

      signUp.mutate(signUpData, {
        onSuccess: () => {
          form.reset()
          toast.add({
            title: "Account created successfully",
            description: "You can now log in with your new account.",
            type: "success",
          })
          navigate("/sign-in")
        },
        onError: (error) => {
          toast.add({
            title: "Error creating account",
            description:
              error.message || "An error occurred while creating your account.",
            type: "error",
          })
        },
      })
    },
  })

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Create your account</CardTitle>
        <CardDescription>
          Fill in the form below to create your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className={cn("flex flex-col gap-6", className)}
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            form.handleSubmit()
          }}
          {...props}
        >
          <FieldGroup>
            <form.Field
              name="email"
              children={(field) => {
                const hasError =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <Field data-invalid={hasError}>
                    <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="m@example.com"
                      autoComplete="email"
                      aria-invalid={hasError}
                    />
                    <FieldDescription>
                      We'll use this to contact you. We will not share your
                      email with anyone else.
                    </FieldDescription>
                    {hasError && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            />

            <form.Field
              name="password"
              children={(field) => {
                const hasError =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <Field data-invalid={hasError}>
                    <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      autoComplete="new-password"
                      aria-invalid={hasError}
                    />
                    <FieldDescription>
                      Must be at least 8 characters long.
                    </FieldDescription>
                    {hasError && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            />

            <form.Field
              name="confirmPassword"
              children={(field) => {
                const hasError =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <Field data-invalid={hasError}>
                    <FieldLabel htmlFor={field.name}>
                      Confirm Password
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      autoComplete="new-password"
                      aria-invalid={hasError}
                    />
                    <FieldDescription>
                      Please confirm your password.
                    </FieldDescription>
                    {hasError && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            />

            <Field>
              <Button type="submit" disabled={signUp.isPending}>
                {signUp.isPending ? "Creating account..." : "Create Account"}
              </Button>
            </Field>

            <FieldSeparator>Or continue with</FieldSeparator>

            <Field>
              <GoogleButton />
              <FieldDescription className="px-6 text-center">
                Already have an account?{" "}
                <Link to="/sign-in" className="underline underline-offset-4">
                  Sign in
                </Link>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
