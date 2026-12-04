import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { FriendItem } from "@/schemas/friend.schema"
import type { ReactNode } from "react"

export type FriendListItemData = FriendItem

type Props = {
  item: FriendListItemData
  action?: ReactNode
}

export function FriendListItem({ item, action }: Props) {
  const user = item.user

  const displayName =
    user.displayName || user.username || user.email.split("@")[0]

  const initials = displayName.slice(0, 2).toUpperCase()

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

      {action}
    </div>
  )
}
