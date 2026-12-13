import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, Phone, Settings, UserRoundGroup, Video } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useIsMobile } from "@/hooks/use-mobile"
import { SidebarTrigger } from "@/components/ui/sidebar"
import type { ConversationMember } from "@/schemas/converastion.schema"
import { ConversationSettingsDialog } from "./settings/conversation-settings-dialog"

type ChatHeaderProps = {
  conversationId: string
  title: string
  isGroup: boolean
  avatarUrl?: string | null
  members: ConversationMember[]
  currentUserId?: string
  onRenameGroup: (name: string) => void
  isRenamingGroup: boolean
  unreadCount: number
}

export function ChatHeader({
  conversationId,
  title,
  isGroup,
  avatarUrl,
  members,
  currentUserId,
  onRenameGroup,
  isRenamingGroup,
  unreadCount,
}: ChatHeaderProps) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const isMobile = useIsMobile()
  const navigate = useNavigate()

  return (
    <>
      <header className="flex shrink-0 items-center gap-3 border-b bg-background/80 px-4 py-3 backdrop-blur-sm">
        {isMobile ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Back to conversations${unreadCount > 0 ? `, ${unreadCount} unread messages` : ""}`}
            className="relative"
            onClick={() => navigate("/")}
          >
            <ArrowLeft />
            {unreadCount > 0 && (
              <Badge
                aria-hidden="true"
                className="absolute -top-1 -right-1 z-10 h-4 min-w-4 rounded-full bg-green-500 px-1 py-0 text-[10px] leading-none text-white"
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </Badge>
            )}
          </Button>
        ) : (
          <SidebarTrigger />
        )}
        <Avatar>
          <AvatarImage src={avatarUrl ?? undefined} alt={title} />
          <AvatarFallback>
            {isGroup ? (
              <UserRoundGroup className="size-5" />
            ) : (
              title.slice(0, 2).toUpperCase()
            )}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold sm:text-base">
            {title}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Voice call unavailable"
            title="Voice calls are not available yet"
            disabled
          >
            <Phone />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Video call unavailable"
            title="Video calls are not available yet"
            disabled
          >
            <Video />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Conversation settings"
            title="Conversation settings"
            onClick={() => setIsDetailsOpen(true)}
          >
            <Settings />
          </Button>
        </div>
      </header>

      <ConversationSettingsDialog
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        conversationId={conversationId}
        title={title}
        isGroup={isGroup}
        avatarUrl={avatarUrl}
        members={members}
        currentUserId={currentUserId}
        onRenameGroup={onRenameGroup}
        isRenamingGroup={isRenamingGroup}
        onConversationRemoved={() => navigate("/")}
      />
    </>
  )
}
