import { useState, type SubmitEvent, type RefObject } from "react"
import { Camera, Check, Lock, Users, X } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { cn, getInitials } from "@/lib/utils"
import { ACCEPTED_AVATAR_TYPES } from "@/constants/conversation-setting"

type Props = {
  title: string
  isGroup: boolean
  avatarUrl?: string | null
  previewUrl: string | null
  memberCount: number
  onRenameGroup: (name: string) => void
  isRenamingGroup: boolean
  canUpdateAvatar: boolean
  fileInputRef: RefObject<HTMLInputElement | null>
  uploadPending: boolean
  onSelectAvatar: (file?: File) => void
  onConfirmAvatar: () => void
  onCancelAvatar: () => void
}

export function ConversationProfileCard({
  title,
  isGroup,
  avatarUrl,
  previewUrl,
  memberCount,
  onRenameGroup,
  isRenamingGroup,
  canUpdateAvatar,
  fileInputRef,
  uploadPending,
  onSelectAvatar,
  onConfirmAvatar,
  onCancelAvatar,
}: Props) {
  const [name, setName] = useState({ title, value: title })

  const currentName = name.title === title ? name.value : title
  const trimmedName = currentName.trim()
  const hasPendingAvatar = previewUrl !== null
  const canSaveName =
    !isRenamingGroup && trimmedName !== "" && trimmedName !== title.trim()

  const submitName = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSaveName) return
    onRenameGroup(trimmedName)
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-4 sm:gap-5">
        <div className="relative shrink-0">
          <Avatar
            className={cn(
              "size-18",
              hasPendingAvatar &&
                "ring-2 ring-primary ring-offset-2 ring-offset-background"
            )}
          >
            <AvatarImage
              src={previewUrl ?? avatarUrl ?? undefined}
              alt={title}
            />
            <AvatarFallback className="text-2xl">
              {getInitials(title)}
            </AvatarFallback>
          </Avatar>

          {canUpdateAvatar && !hasPendingAvatar && (
            <button
              type="button"
              aria-label="Change photo"
              disabled={uploadPending}
              onClick={() => fileInputRef.current?.click()}
              className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full border bg-background text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
            >
              <Camera className="size-4" />
            </button>
          )}

          {canUpdateAvatar && (
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_AVATAR_TYPES.join(",")}
              aria-label="Choose group avatar"
              className="sr-only"
              disabled={uploadPending}
              onChange={(event) => {
                onSelectAvatar(event.target.files?.[0])
                event.target.value = ""
              }}
            />
          )}
        </div>

        <div className="flex min-w-0 flex-col items-start gap-2">
          <h2 className="max-w-full truncate text-2xl font-semibold tracking-tight">
            {title}
          </h2>
          <Badge variant="secondary">
            {isGroup ? <Users /> : <Lock />}
            {isGroup ? `${memberCount} members` : "Private"}
          </Badge>
        </div>
      </div>

      {hasPendingAvatar && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 px-3 py-2"
        >
          <p className="text-sm text-muted-foreground">
            New photo selected. Save it to apply.
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={uploadPending}
              onClick={onCancelAvatar}
            >
              <X />
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={uploadPending}
              onClick={onConfirmAvatar}
            >
              {uploadPending ? <Spinner /> : <Check />}
              {uploadPending ? "Saving..." : "Save photo"}
            </Button>
          </div>
        </div>
      )}

      {isGroup && canUpdateAvatar && (
        <form className="rounded-xl border p-4" onSubmit={submitName}>
          <Field>
            <FieldLabel htmlFor="group-name">Group name</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="group-name"
                value={currentName}
                onChange={(event) =>
                  setName({ title, value: event.target.value })
                }
                maxLength={100}
                required
                disabled={isRenamingGroup}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="submit"
                  variant="default"
                  disabled={!canSaveName}
                >
                  {isRenamingGroup && <Spinner />}
                  {isRenamingGroup ? "Saving..." : "Save"}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <FieldDescription>
              {currentName.length}/100 characters
            </FieldDescription>
          </Field>
        </form>
      )}
    </section>
  )
}
