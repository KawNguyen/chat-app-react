import { useEffect, useRef, useState } from "react"
import { ImagePlus, Loader2, Upload, X } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { toast } from "@/components/ui/toast"
import { useUploadAvatar } from "@/hooks/use-user"
import { cn } from "@/lib/utils"
import type { SettingsUser } from "./settings.types"
import { getErrorMessage } from "./settings-utils"

const MAX_SIZE = 10 * 1024 * 1024
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function ImagePanel({ user }: { user: SettingsUser }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const uploadAvatar = useUploadAvatar()

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const resetInput = () => {
    if (inputRef.current) inputRef.current.value = ""
  }

  const clearSelection = () => {
    setFile(null)
    setPreviewUrl(null)
    resetInput()
  }

  const chooseFile = (selectedFile?: File) => {
    if (!selectedFile) return

    if (!ACCEPTED_TYPES.includes(selectedFile.type)) {
      toast.add({
        title: "Unsupported file type",
        description: "Choose a JPEG, PNG, WebP, or GIF image.",
        type: "error",
      })
      resetInput()
      return
    }

    if (selectedFile.size > MAX_SIZE) {
      toast.add({
        title: "Image is too large",
        description: "Choose an image smaller than 10 MB.",
        type: "error",
      })
      resetInput()
      return
    }

    setFile(selectedFile)
    setPreviewUrl(URL.createObjectURL(selectedFile))
  }

  const upload = () => {
    if (!file) return
    uploadAvatar.mutate(file, {
      onSuccess: () => {
        clearSelection()
        toast.add({
          title: "Profile image updated",
          description: "Your new image is now visible on your profile.",
          type: "success",
        })
      },
      onError: (error) => {
        toast.add({
          title: "Could not upload image",
          description: getErrorMessage(error, "Please try again."),
          type: "error",
        })
      },
    })
  }

  const displayName = user.username?.trim() || user.email
  const isPending = uploadAvatar.isPending

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile image</CardTitle>
        <CardDescription>
          This image appears on your profile and next to your activity.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-8">
        {/* Avatar preview */}
        <div className="flex shrink-0 flex-col items-center gap-2">
          <div
            className={cn(
              "rounded-full p-1 ring-2 ring-offset-2 ring-offset-background transition-colors",
              previewUrl ? "ring-primary" : "ring-border"
            )}
          >
            <Avatar className="size-24" size="lg">
              <AvatarImage
                src={previewUrl ?? user.avatarUrl ?? undefined}
                alt={displayName}
                className="object-cover"
              />
              <AvatarFallback className="text-xl font-medium">
                {displayName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
          <span className="text-xs text-muted-foreground">
            {previewUrl ? "New image preview" : "Current image"}
          </span>
        </div>

        {/* Dropzone + selected file */}
        <div className="flex w-full min-w-0 flex-1 flex-col gap-3">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            aria-label="Choose profile image"
            className="sr-only"
            tabIndex={-1}
            disabled={isPending}
            onChange={(event) => chooseFile(event.target.files?.[0])}
          />

          <button
            type="button"
            disabled={isPending}
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => {
              event.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setIsDragging(false)
              chooseFile(event.dataTransfer.files?.[0])
            }}
            className={cn(
              "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              "disabled:cursor-not-allowed disabled:opacity-60",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/60"
            )}
          >
            <span
              className={cn(
                "flex size-10 items-center justify-center rounded-full transition-colors",
                isDragging
                  ? "bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground shadow-sm ring-1 ring-border"
              )}
            >
              <ImagePlus className="size-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-medium">
              {isDragging ? "Drop to select" : "Drag an image here, or browse"}
            </span>
            <span className="text-xs text-muted-foreground">
              JPEG, PNG, WebP, or GIF. Up to 10 MB.
            </span>
          </button>

          {file && (
            <div className="flex items-center gap-3 rounded-lg border bg-background px-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(file.size)}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remove selected image"
                disabled={isPending}
                onClick={clearSelection}
              >
                <X className="size-4" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="justify-end gap-2 border-t pt-6">
        <Button
          type="button"
          variant="ghost"
          disabled={!file || isPending}
          onClick={clearSelection}
        >
          Cancel
        </Button>
        <Button
          type="button"
          disabled={!file || isPending}
          onClick={upload}
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="size-4" aria-hidden="true" />
          )}
          {isPending ? "Uploading..." : "Save profile image"}
        </Button>
      </CardFooter>
    </Card>
  )
}