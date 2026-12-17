import { useEffect, useRef, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { useUpdateProfile } from "@/hooks/use-user"
import { ProfileAvatarPicker } from "./profile-avatar-picker"
import type { SettingsUser } from "./settings.types"
import { getErrorMessage } from "./settings-utils"

export function ProfilePanel({ user }: { user: SettingsUser }) {
  const initialUsername = user.username?.trim() ?? ""
  const [newUsername, setNewUsername] = useState(initialUsername)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null)
  const avatarPreviewRef = useRef<string | null>(null)
  const updateProfile = useUpdateProfile()
  const normalizedUsername = newUsername.trim()
  const usernameChanged = normalizedUsername !== initialUsername
  const hasChanges = usernameChanged || avatarFile !== null

  useEffect(
    () => () => {
      if (avatarPreviewRef.current) {
        URL.revokeObjectURL(avatarPreviewRef.current)
      }
    },
    []
  )

  const changeAvatarFile = (file: File | null) => {
    if (avatarPreviewRef.current) {
      URL.revokeObjectURL(avatarPreviewRef.current)
    }

    const previewUrl = file ? URL.createObjectURL(file) : null
    avatarPreviewRef.current = previewUrl
    setAvatarPreviewUrl(previewUrl)
    setAvatarFile(file)
  }

  const reset = () => {
    setNewUsername(initialUsername)
    changeAvatarFile(null)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!hasChanges || !normalizedUsername) return

    updateProfile.mutate(
      {
        ...(usernameChanged ? { username: normalizedUsername } : {}),
        ...(avatarFile ? { avatar: avatarFile } : {}),
      },
      {
        onSuccess: () => {
          setNewUsername(normalizedUsername)
          changeAvatarFile(null)
          toast.add({
            title: "Profile updated",
            description: "Your profile changes have been saved.",
            type: "success",
          })
        },
        onError: (error) => {
          toast.add({
            title: "Could not update profile",
            description: getErrorMessage(error, "Please try again."),
            type: "error",
          })
        },
      }
    )
  }

  return (
    <form className="space-y-6" onSubmit={submit}>
      <p className="text-sm text-muted-foreground">
        Update your name and profile image.
      </p>

      <ProfileAvatarPicker
        user={{ ...user, username: newUsername }}
        file={avatarFile}
        previewUrl={avatarPreviewUrl}
        disabled={updateProfile.isPending}
        onFileChange={changeAvatarFile}
      />

      <Field>
        <FieldLabel htmlFor="profile-username">Username</FieldLabel>
        <Input
          id="profile-username"
          name="username"
          autoComplete="username"
          value={newUsername}
          onChange={(event) => setNewUsername(event.target.value)}
          placeholder="Enter your username"
          required
          minLength={1}
          maxLength={50}
          aria-describedby="profile-username-description"
        />
        <FieldDescription id="profile-username-description">
          This name is visible to other people in the app.
        </FieldDescription>
      </Field>

      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <div className="space-y-1">
          <dt className="font-medium">Email</dt>
          <dd className="truncate text-muted-foreground">{user.email}</dd>
        </div>
        <div className="space-y-1">
          <dt className="font-medium">Email verification</dt>
          <dd
            className={
              user.emailVerified ? "text-emerald-500" : "text-amber-500"
            }
          >
            {user.emailVerified ? "Verified" : "Not verified"}
          </dd>
        </div>
      </dl>

      <div className="flex items-center gap-2">
        <Button
          type="submit"
          disabled={
            !hasChanges || !normalizedUsername || updateProfile.isPending
          }
        >
          {updateProfile.isPending ? "Saving..." : "Save changes"}
        </Button>
        {hasChanges && (
          <Button
            type="button"
            variant="ghost"
            disabled={updateProfile.isPending}
            onClick={reset}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
