import { useRef } from "react"
import { Plus } from "lucide-react"

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import type { SettingsUser } from "./settings.types"

const MAX_SIZE = 10 * 1024 * 1024
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

type ProfileAvatarPickerProps = {
  user: SettingsUser
  file: File | null
  previewUrl: string | null
  disabled: boolean
  onFileChange: (file: File | null) => void
}

export function ProfileAvatarPicker({
  user,
  file,
  previewUrl,
  disabled,
  onFileChange,
}: ProfileAvatarPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const clearInput = () => {
    if (inputRef.current) inputRef.current.value = ""
  }

  const chooseFile = (selectedFile?: File) => {
    if (!selectedFile) return

    if (!ACCEPTED_TYPES.includes(selectedFile.type)) {
      toast.add({
        title: "Unsupported file type",
        description: "Choose a JPEG, PNG, WebP, or GIF image.",
        type: "error",
      })
      clearInput()
      return
    }

    if (selectedFile.size > MAX_SIZE) {
      toast.add({
        title: "Image is too large",
        description: "Choose an image smaller than 10 MB.",
        type: "error",
      })
      clearInput()
      return
    }

    onFileChange(selectedFile)
    clearInput()
  }

  const displayName = user.username?.trim() || user.email

  return (
    <div className="flex items-center gap-4">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        aria-label="Choose profile image"
        className="sr-only"
        tabIndex={-1}
        disabled={disabled}
        onChange={(event) => chooseFile(event.target.files?.[0])}
      />

      <button
        type="button"
        aria-label="Change profile image"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className="shrink-0 rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Avatar className="size-20!">
          <AvatarImage
            src={previewUrl ?? user.avatarUrl ?? undefined}
            alt={displayName}
            className="object-cover"
          />
          <AvatarFallback className="text-xl font-medium">
            {displayName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
          <AvatarBadge className="size-7! cursor-pointer [&>svg]:size-4!">
            <Plus aria-hidden="true" />
          </AvatarBadge>
        </Avatar>
      </button>

      <div className="min-w-0 space-y-1">
        {file ? (
          <>
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {formatFileSize(file.size)} · New image
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="-ml-2.5"
              disabled={disabled}
              onClick={() => {
                onFileChange(null)
                clearInput()
              }}
            >
              Remove
            </Button>
          </>
        ) : (
          <>
            <p className="text-sm font-medium">Profile image</p>
            <p className="text-xs text-muted-foreground">
              Click the avatar to upload. JPEG, PNG, WebP, or GIF, up to 10 MB.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
