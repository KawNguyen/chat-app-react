import {
  UserPlus,
  Loader2,
  UserRoundCheck,
  CheckCheck,
  UserRoundX,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

import type { FindUser } from "@/schemas/user.schema"

type Props = {
  user: FindUser
  isAdding: boolean
  isAccepting: boolean
  isRejecting: boolean
  isCancelling: boolean
  isRemoving: boolean
  onAdd: (id: string) => void
  onAccept: (id: string | null) => void
  onReject: (id: string | null) => void
  onCancel: (id: string | null) => void
  onRemove: (id: string | null) => void
}

export function FindFriendItem({
  user,
  isAdding,
  isAccepting,
  isRejecting,
  isCancelling,
  isRemoving,
  onAdd,
  onAccept,
  onReject,
  onCancel,
  onRemove,
}: Props) {
  const displayName =
    user.displayName ||
    user.username ||
    user.email.split("@")[0] ||
    "Unknown user"

  const requestId = user.friendRequestId

  const initials = displayName.slice(0, 2).toUpperCase()

  const renderAction = () => {
    switch (user.friendshipStatus) {
      case "accepted":
        return (
          <div className="flex items-center gap-1">
            <Button variant="secondary" size="sm" disabled>
              <UserRoundCheck className="size-4" />
              Friends
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={isRemoving || !requestId}
              onClick={() => onRemove(requestId)}
            >
              {isRemoving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <UserRoundX className="size-4" />
              )}
              Unfriend
            </Button>
          </div>
        )

      case "pending_sent":
        return (
          <Button
            variant="outline"
            size="sm"
            disabled={isCancelling || !requestId}
            onClick={() => onCancel(requestId)}
          >
            {isCancelling ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <X className="size-4" />
            )}
            Cancel
          </Button>
        )

      case "pending_received":
        return (
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              disabled={isAccepting || isRejecting || !requestId}
              onClick={() => onAccept(requestId)}
            >
              {isAccepting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <CheckCheck className="size-4" />
              )}
              Accept
            </Button>

            <Button
              variant="outline"
              size="icon"
              className="size-8"
              disabled={isAccepting || isRejecting || !requestId}
              onClick={() => onReject(requestId)}
              title="Reject request"
            >
              {isRejecting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <X className="size-4" />
              )}
            </Button>
          </div>
        )

      default:
        return (
          <Button size="sm" disabled={isAdding} onClick={() => onAdd(user.id)}>
            {isAdding ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <UserPlus className="size-4" />
            )}
            Add
          </Button>
        )
    }
  }

  return (
    <div className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted/50">
      <Avatar className="size-10 shrink-0">
        <AvatarImage src={user.avatarUrl ?? undefined} alt={displayName} />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{displayName}</p>
        <p className="truncate text-xs text-muted-foreground">
          {user.username ? `@${user.username}` : user.email}
        </p>
      </div>

      {renderAction()}
    </div>
  )
}
