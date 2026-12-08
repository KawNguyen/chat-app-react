import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { useChangeUsername } from "@/hooks/use-user"
import type { SettingsUser } from "./settings.types"
import { getErrorMessage } from "./settings-utils"

export function ProfilePanel({ user }: { user: SettingsUser }) {
  const username = user.username?.trim() || "Not set"
  const [newUsername, setNewUsername] = useState(user.username?.trim() ?? "")
  const changeUsername = useChangeUsername()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalizedUsername = newUsername.trim()
    if (!normalizedUsername || normalizedUsername === user.username?.trim()) {
      return
    }

    changeUsername.mutate(normalizedUsername, {
      onSuccess: () => {
        setNewUsername(normalizedUsername)
        toast.add({
          title: "Name updated",
          description: "Your username has been changed.",
          type: "success",
        })
      },
      onError: (error) => {
        toast.add({
          title: "Could not update name",
          description: getErrorMessage(error, "Please try again."),
          type: "error",
        })
      },
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          Your account information used across the app.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={submit}
        >
          <Field className="flex-1">
            <FieldLabel htmlFor="profile-username">Username</FieldLabel>
            <Input
              id="profile-username"
              name="username"
              autoComplete="username"
              value={newUsername}
              onChange={(event) => setNewUsername(event.target.value)}
              placeholder="Enter your username"
              required
              aria-describedby="profile-username-description"
            />
            <FieldDescription id="profile-username-description">
              This name is visible to other people in the app.
            </FieldDescription>
          </Field>
          <Button
            type="submit"
            disabled={
              !newUsername.trim() ||
              newUsername.trim() === user.username?.trim() ||
              changeUsername.isPending
            }
          >
            {changeUsername.isPending ? "Saving..." : "Save name"}
          </Button>
        </form>

        <div className="grid gap-5 border-t pt-5 sm:grid-cols-2">
          <ProfileValue label="Current username" value={username} />
          <ProfileValue label="Email" value={user.email} />
          <ProfileValue
            label="Email verification"
            value={user.emailVerified ? "Verified" : "Not verified"}
          />
        </div>
      </CardContent>
    </Card>
  )
}

function ProfileValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-sm font-medium">{label}</p>
      <p className="text-sm text-muted-foreground">{value}</p>
    </div>
  )
}
