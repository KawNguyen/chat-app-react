import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { useAuth } from "@/hooks/use-auth"
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "@/schemas/auth.schema"
import { getErrorMessage } from "./settings-utils"

const initialPasswordValues: ChangePasswordFormValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
}

export function PasswordPanel() {
  const { changePassword } = useAuth()
  const [values, setValues] = useState(initialPasswordValues)
  const [validationError, setValidationError] = useState<string | null>(null)

  const setField = (field: keyof ChangePasswordFormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setValidationError(null)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = changePasswordSchema.safeParse(values)
    if (!result.success) {
      setValidationError(
        result.error.issues[0]?.message ?? "Check your inputs."
      )
      return
    }

    changePassword.mutate(
      {
        currentPassword: result.data.currentPassword,
        newPassword: result.data.newPassword,
      },
      {
        onSuccess: () => {
          setValues(initialPasswordValues)
          toast.add({
            title: "Password updated",
            description: "Your password was changed successfully.",
            type: "success",
          })
        },
        onError: (error) => {
          toast.add({
            title: "Could not change password",
            description: getErrorMessage(error, "Please try again."),
            type: "error",
          })
        },
      }
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Password</CardTitle>
        <CardDescription>
          Use a password between 8 and 32 characters.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-5" onSubmit={submit}>
          <Field>
            <FieldLabel htmlFor="current-password">Current password</FieldLabel>
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={values.currentPassword}
              onChange={(event) =>
                setField("currentPassword", event.target.value)
              }
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="new-password">New password</FieldLabel>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={values.newPassword}
              onChange={(event) => setField("newPassword", event.target.value)}
              required
              minLength={8}
              maxLength={32}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="confirm-password">
              Confirm new password
            </FieldLabel>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={(event) =>
                setField("confirmPassword", event.target.value)
              }
              required
            />
          </Field>
          {validationError && (
            <p role="alert" className="text-sm text-destructive">
              {validationError}
            </p>
          )}
          <Button type="submit" disabled={changePassword.isPending}>
            {changePassword.isPending ? "Updating..." : "Update password"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
