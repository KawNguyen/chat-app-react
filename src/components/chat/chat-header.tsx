import { useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  ArrowLeft,
  Phone,
  Settings2,
  UserRoundGroup,
  Video,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useIsMobile } from "@/hooks/use-mobile"
import { SidebarTrigger } from "@/components/ui/sidebar"

type ChatHeaderProps = {
  title: string
  isGroup: boolean
  avatarUrl?: string | null
  members: string[]
}

export function ChatHeader({
  title,
  isGroup,
  avatarUrl,
  members,
}: ChatHeaderProps) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const isMobile = useIsMobile()
  const navigate = useNavigate()
  const subtitle = isGroup ? "Group chat" : "Direct message"

  return (
    <>
      <header className="flex shrink-0 items-center gap-3 border-b bg-background/80 px-4 py-3 backdrop-blur-sm sm:px-6">
        {isMobile ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Back to conversations"
            onClick={() => navigate("/")}
          >
            <ArrowLeft />
          </Button>
        ) : (
          <SidebarTrigger />
        )}
        <Avatar>
          {!isGroup && <AvatarImage src={avatarUrl ?? undefined} alt={title} />}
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
            <Settings2 />
          </Button>
        </div>
      </header>

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{subtitle}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <h2 className="text-sm font-medium">People in this conversation</h2>
            {members.length > 0 ? (
              <ul className="max-h-60 space-y-1 overflow-y-auto">
                {members.map((member, index) => (
                  <li
                    key={`${member}-${index}`}
                    className="rounded-lg px-3 py-2 text-sm text-muted-foreground"
                  >
                    {member}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Member information is unavailable.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
