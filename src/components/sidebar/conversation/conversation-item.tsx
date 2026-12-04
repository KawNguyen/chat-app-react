import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"

import { Marker, MarkerContent } from "@/components/ui/marker"
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { useTyping } from "@/hooks/use-typing"
import type { Conversation } from "@/schemas/converastion.schema"

type ConversationItemProps = {
  conversation: Conversation
  displayName: string
  avatarUrl: string | null
  isOnline: boolean
  isActive: boolean
  onClick: () => void
}

export function ConversationItem({
  conversation,
  displayName,
  avatarUrl,
  isOnline,
  isActive,
  onClick,
}: ConversationItemProps) {
  const { typingUsers } = useTyping(conversation.id)

  const lastMessage = conversation.lastMessage

  const lastMessageSender =
    lastMessage?.sender?.displayName ||
    lastMessage?.sender?.username ||
    lastMessage?.sender?.email ||
    "Unknown"

  const lastMessageTime = lastMessage?.createdAt ?? conversation.createdAt

  const unreadCount = conversation.unreadCount ?? 0
  const isTyping = typingUsers.length > 0

  const typingLabel = typingUsers
    .map(
      (user: { username?: string | null; email?: string | null }) =>
        user.username || user.email || "Someone"
    )
    .join(", ")

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        onClick={onClick}
        className="h-18 max-h-18 min-h-18 items-center gap-3 overflow-hidden rounded-xl px-2.5 py-2"
      >
        <Avatar className="size-11 shrink-0">
          <AvatarImage src={avatarUrl ?? undefined} alt={displayName} />

          <AvatarFallback className="text-xs font-semibold">
            {displayName.slice(0, 2).toUpperCase()}
          </AvatarFallback>

          {conversation.type === "direct" && isOnline && (
            <AvatarBadge className="border-2 border-background bg-green-500" />
          )}
        </Avatar>

        <div className="grid h-full min-w-0 flex-1 grid-rows-[1fr_1fr] gap-0 text-left">
          <div className="flex min-w-0 items-center justify-between gap-2 overflow-hidden">
            <span className="truncate text-sm font-semibold">
              {displayName}
            </span>

            <time className="shrink-0 text-[10px] text-muted-foreground tabular-nums">
              {lastMessageTime
                ? new Date(lastMessageTime).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : ""}
            </time>
          </div>

          <div className="flex min-w-0 items-center justify-between gap-2 overflow-hidden">
            <div className="flex h-5 min-w-0 flex-1 items-center overflow-hidden">
              {isTyping ? (
                <Marker role="status" className="max-w-full min-w-0">
                  <MarkerContent className="max-w-full min-w-0 shimmer overflow-hidden">
                    <span className="truncate text-xs text-muted-foreground">
                      {typingLabel} {typingUsers.length === 1 ? "is" : "are"}{" "}
                      typing...
                    </span>
                  </MarkerContent>
                </Marker>
              ) : (
                <span className="truncate text-xs text-muted-foreground">
                  {lastMessage
                    ? `${lastMessageSender}: ${lastMessage.content}`
                    : "No messages yet"}
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground tabular-nums">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </div>
        </div>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
