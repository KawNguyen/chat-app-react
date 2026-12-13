import { useState } from "react"
import { Check, Loader2, Search, UserRoundPlus, X } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { useDebounce } from "@/hooks/use-debounce"
import { useFindUser } from "@/hooks/use-user"
import type { FindUser } from "@/schemas/user.schema"
import { getErrorMessage } from "@/components/settings/settings-utils"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  existingMemberIds: string[]
  onAddMembers: (userIds: string[]) => Promise<void>
}

function getDisplayName(user: FindUser) {
  return user.displayName || user.username || user.email.split("@")[0]
}

export function AddMembersDialog({
  open,
  onOpenChange,
  existingMemberIds,
  onAddMembers,
}: Props) {
  const [search, setSearch] = useState("")
  const [selectedUsers, setSelectedUsers] = useState<FindUser[]>([])
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const debouncedSearch = useDebounce(search, 350)
  const {
    data,
    isPending: searchPending,
    isError: searchError,
    refetch,
  } = useFindUser(debouncedSearch)

  const selectedIds = selectedUsers.map((user) => user.id)
  const existingIds = new Set(existingMemberIds)
  const results = (data?.items ?? []).filter(
    (user) => !existingIds.has(user.id)
  )
  const isSearching = search.trim() !== debouncedSearch.trim()

  const toggleUser = (user: FindUser) => {
    setSelectedUsers((current) =>
      current.some((selected) => selected.id === user.id)
        ? current.filter((selected) => selected.id !== user.id)
        : [...current, user]
    )
    setError("")
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (pending) return
    if (!nextOpen) {
      setSearch("")
      setSelectedUsers([])
      setError("")
    }
    onOpenChange(nextOpen)
  }

  const addSelected = async () => {
    if (selectedIds.length === 0 || pending) return
    setPending(true)
    setError("")

    try {
      await onAddMembers(selectedIds)
      handleOpenChange(false)
    } catch (caughtError) {
      setError(getErrorMessage(caughtError, "Could not add members."))
    } finally {
      setPending(false)
    }
  }

  const renderResults = () => {
    if (!search.trim()) {
      return (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Search for people to add to this conversation.
        </p>
      )
    }

    if (isSearching || (searchPending && !data)) {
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
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )
    }

    if (results.length === 0) {
      return (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No eligible users found.
        </p>
      )
    }

    return (
      <div className="space-y-1">
        {results.map((user) => {
          const selected = selectedIds.includes(user.id)
          const name = getDisplayName(user)

          return (
            <button
              key={user.id}
              type="button"
              onClick={() => toggleUser(user)}
              aria-pressed={selected}
              className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-accent"
            >
              <Avatar className="size-9 shrink-0">
                <AvatarImage src={user.avatarUrl ?? undefined} alt={name} />
                <AvatarFallback>
                  {name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {name}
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
          <DialogTitle>Add members</DialogTitle>
          <DialogDescription>
            Search for users and select everyone you want to add.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              className="pl-9"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              disabled={pending}
            />
          </div>

          {selectedUsers.length > 0 && (
            <div className="flex max-h-20 flex-wrap gap-1 overflow-y-auto">
              {selectedUsers.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => toggleUser(user)}
                  aria-label={`Remove ${getDisplayName(user)} from selection`}
                  className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-xs hover:bg-accent"
                  disabled={pending}
                >
                  <span className="max-w-32 truncate">
                    {getDisplayName(user)}
                  </span>
                  <X className="size-3" />
                </button>
              ))}
            </div>
          )}

          <div className="max-h-62.5 overflow-y-auto">{renderResults()}</div>
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            disabled={selectedIds.length === 0 || pending}
            onClick={() => void addSelected()}
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <UserRoundPlus />
            )}
            {pending ? "Adding..." : `Add selected (${selectedIds.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
