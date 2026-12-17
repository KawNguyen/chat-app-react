import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { Marker, MarkerContent } from "@/components/ui/marker"
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { useTyping } from "@/hooks/use-typing"
import type { Conversation } from "@/schemas/converastion.schema"
import { Bell, BellOff, MoreHorizontal, Pin, PinOff } from "lucide-react"

type ConversationItemProps = {
  conversation: Conversation
  displayName: string
  avatarUrl: string | null
  isOnline: boolean
  isActive: boolean
  isMuted: boolean
  isPinned: boolean
  isUpdatingPreferences: boolean
  onClick: () => void
  onToggleMute: () => void
  onTogglePin: () => void
}

export function ConversationItem({
  conversation,
  displayName,
  avatarUrl,
  isOnline,
  isActive,
  isMuted,
  isPinned,
  isUpdatingPreferences,
  onClick,
  onToggleMute,
  onTogglePin,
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
    <SidebarMenuItem className="group/item relative">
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
            <div className="flex min-w-0 items-center gap-2 overflow-hidden">
              <span className="truncate text-sm font-semibold">
                {displayName}
              </span>
              <span className="flex shrink-0 items-center gap-1 text-muted-foreground">
                {isPinned && (
                  <Pin className="size-3 rotate-45" aria-label="Pinned" />
                )}
                {isMuted && <BellOff className="size-3" aria-label="Muted" />}
              </span>
            </div>

            {/* Spacer giữ chỗ cho nút options (size-6 = icon-xs) */}
            <div className="size-6 shrink-0" aria-hidden />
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

            {unreadCount > 0 ? (
              <Badge className="bg-green-500">
                {unreadCount > 9 ? "9+" : unreadCount}
              </Badge>
            ) : (
              <time className="shrink-0 text-[10px] text-muted-foreground tabular-nums">
                {lastMessageTime
                  ? new Date(lastMessageTime).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""}
              </time>
            )}
          </div>
        </div>
      </SidebarMenuButton>

      {/* Nút options nằm NGOÀI SidebarMenuButton, đặt absolute đè lên spacer */}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Options for ${displayName}`}
              disabled={isUpdatingPreferences}
              className="absolute top-2.5 right-2.5"
            >
              <MoreHorizontal />
            </Button>
          }
        />
        <DropdownMenuContent className="w-max" side="right" align="start">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Options</DropdownMenuLabel>
            <DropdownMenuItem onClick={onTogglePin}>
              {isPinned ? <PinOff /> : <Pin className="rotate-45" />}
              {isPinned ? "Unpin" : "Pin"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onToggleMute}>
              {isMuted ? <Bell /> : <BellOff />}
              {isMuted ? "Unmute" : "Mute"}
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}
