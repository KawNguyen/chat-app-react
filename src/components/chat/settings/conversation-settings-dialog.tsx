import { useState } from "react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { useIsMobile } from "@/hooks/use-mobile"
import { useAvatarUpload, useMemberRole } from "@/hooks/use-conversation"
import type { ConversationMember } from "@/schemas/converastion.schema"

import type { ConversationSettingsTab } from "@/constants/conversation-setting"
import { getPermissions } from "@/lib/utils"
import { ConversationSettingsContent } from "./conversation-settings-content"

type ConversationSettingsDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  conversationId: string
  title: string
  isGroup: boolean
  avatarUrl?: string | null
  members: ConversationMember[]
  currentUserId?: string
  onRenameGroup: (name: string) => void
  isRenamingGroup: boolean
}

export function ConversationSettingsDialog({
  open,
  onOpenChange,
  conversationId,
  title,
  isGroup,
  avatarUrl,
  members,
  currentUserId,
  onRenameGroup,
  isRenamingGroup,
}: ConversationSettingsDialogProps) {
  const [activeTab, setActiveTab] = useState<ConversationSettingsTab>("general")
  const isMobile = useIsMobile()
  const avatar = useAvatarUpload(conversationId)
  const role = useMemberRole(conversationId)
  const { canUpdateAvatar, canChangeRoles } = getPermissions(
    members,
    currentUserId,
    isGroup
  )

  const content = (
    <ConversationSettingsContent
      title={title}
      isGroup={isGroup}
      avatarUrl={avatarUrl}
      members={members}
      currentUserId={currentUserId}
      onRenameGroup={onRenameGroup}
      isRenamingGroup={isRenamingGroup}
      canUpdateAvatar={canUpdateAvatar}
      canChangeRoles={canChangeRoles}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      avatar={avatar}
      roleUpdatePending={role.isPending}
      onUpdateRole={role.updateRole}
    />
  )

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className="inset-0 h-dvh w-screen! max-w-none rounded-none border-0 p-0 sm:max-w-none"
        >
          <SheetTitle className="sr-only">{title} settings</SheetTitle>
          <SheetDescription className="sr-only">
            Manage the conversation details and members.
          </SheetDescription>
          {content}
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex! gap-0! overflow-hidden p-0 md:h-140 md:max-h-[85dvh] md:max-w-3xl">
        <DialogTitle className="sr-only">{title} settings</DialogTitle>
        <DialogDescription className="sr-only">
          Manage the conversation details and members.
        </DialogDescription>
        {content}
      </DialogContent>
    </Dialog>
  )
}