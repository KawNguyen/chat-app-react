import * as React from "react"
import { Check, Loader2, Search, Users, X } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useDebounce } from "@/hooks/use-debounce"
import { useFindUser, useUser } from "@/hooks/use-user"
import type { FindUser } from "@/schemas/user.schema"

const MIN_GROUP_MEMBERS = 2

type CreateGroupDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (data: { name: string; memberIds: string[] }) => Promise<void>
}

function getDisplayName(user: FindUser) {
  return user.displayName || user.username || user.email.split("@")[0]
}

export function CreateGroupDialog({
  open,
  onOpenChange,
  onCreate,
}: CreateGroupDialogProps) {
  const [name, setName] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [selectedUsers, setSelectedUsers] = React.useState<FindUser[]>([])
  const [createError, setCreateError] = React.useState("")
  const [isCreating, setIsCreating] = React.useState(false)
  const debouncedSearch = useDebounce(search, 350)
  const { user: currentUser } = useUser()
  const {
    data: searchData,
    isPending: searchPending,
    isError: searchError,
    refetch: refetchSearch,
  } = useFindUser(debouncedSearch)

  const selectedIds = selectedUsers.map((user) => user.id)
  const searchResults = (searchData?.items ?? []).filter(
    (user) => user.id !== currentUser?.id
  )
  const isSearching = search.trim() !== debouncedSearch.trim()

  const toggleUser = (user: FindUser) => {
    setSelectedUsers((previous) =>
      previous.some((selected) => selected.id === user.id)
        ? previous.filter((selected) => selected.id !== user.id)
        : [...previous, user]
    )
    setCreateError("")
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setName("")
      setSearch("")
      setSelectedUsers([])
      setCreateError("")
    }

    onOpenChange(nextOpen)
  }

  const handleCreate = async () => {
    if (
      !name.trim() ||
      selectedUsers.length < MIN_GROUP_MEMBERS ||
      isCreating
    ) {
      return
    }

    setCreateError("")
    setIsCreating(true)

    try {
      await onCreate({
        name: name.trim(),
        memberIds: selectedIds,
      })
      handleOpenChange(false)
    } catch {
      setCreateError("Could not create group. Please try again.")
    } finally {
      setIsCreating(false)
    }
  }

  const renderSearchResults = () => {
    if (!search.trim()) {
      return (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Search for users to add to your group.
        </p>
      )
    }

    if (isSearching || (searchPending && !searchData)) {
      return (
        <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Searching users...
        </div>
      )
    }

    if (searchError) {
      return (
        <div className="flex flex-col items-center gap-2 py-6">
          <p role="alert" className="text-sm text-destructive">
            Could not search users.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void refetchSearch()}
          >
            Try again
          </Button>
        </div>
      )
    }

    if (searchResults.length === 0) {
      return (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No users found.
        </p>
      )
    }

    return (
      <div className="space-y-1">
        {searchResults.map((user) => {
          const selected = selectedIds.includes(user.id)
          const displayName = getDisplayName(user)

          return (
            <button
              key={user.id}
              type="button"
              onClick={() => toggleUser(user)}
              aria-pressed={selected}
              className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-accent"
            >
              <Avatar className="size-9 shrink-0">
                <AvatarImage
                  src={user.avatarUrl ?? undefined}
                  alt={displayName}
                />
                <AvatarFallback>
                  {displayName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {displayName}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {user.username ? `@${user.username}` : user.email}
                </span>
              </span>

              <span
                className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input"
                }`}
              >
                {selected && <Check className="size-3.5" />}
              </span>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-112.5">
        <DialogHeader>
          <DialogTitle>Create group</DialogTitle>
          <DialogDescription>
            Search for users and select at least two people to create a group
            with you.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="group-name">Group name</Label>
          <Input
            id="group-name"
            placeholder="Enter group name..."
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={100}
          />
        </div>

        <div className="space-y-2">
          <Label>Members ({selectedUsers.length} selected)</Label>

          {selectedUsers.length > 0 && (
            <div className="flex max-h-20 flex-wrap gap-1 overflow-y-auto">
              {selectedUsers.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => toggleUser(user)}
                  aria-label={`Remove ${getDisplayName(user)} from group`}
                  className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-xs hover:bg-accent"
                >
                  <span className="max-w-32 truncate">
                    {getDisplayName(user)}
                  </span>
                  <X className="size-3" />
                </button>
              ))}
            </div>
          )}

          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              className="pl-9"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="max-h-62.5 space-y-1 overflow-y-auto">
            {renderSearchResults()}
          </div>
          {selectedUsers.length < MIN_GROUP_MEMBERS && (
            <p className="text-xs text-muted-foreground">
              Select at least two people (three members including you).
            </p>
          )}
        </div>

        {createError && (
          <p role="alert" className="text-sm text-destructive">
            {createError}
          </p>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isCreating}
          >
            Cancel
          </Button>

          <Button
            onClick={() => void handleCreate()}
            disabled={
              !name.trim() ||
              selectedUsers.length < MIN_GROUP_MEMBERS ||
              isCreating
            }
          >
            {isCreating ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <Users className="mr-2 size-4" />
            )}
            Create group
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
