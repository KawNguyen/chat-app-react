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
import {
  useAvatarUpload,
  useConversationManagement,
  useMemberRole,
} from "@/hooks/use-conversation"
import type { ConversationMember } from "@/schemas/converastion.schema"

import type { ConversationSettingsTab } from "@/constants/conversation-setting"
import { getPermissions } from "@/lib/utils"
import { ConversationSettingsContent } from "./conversation-settings-content"
import { toast } from "@/components/ui/toast"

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
  onConversationRemoved: () => void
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
  onConversationRemoved,
}: ConversationSettingsDialogProps) {
  const [activeTab, setActiveTab] = useState<ConversationSettingsTab>("general")
  const isMobile = useIsMobile()
  const avatar = useAvatarUpload(conversationId)
  const role = useMemberRole(conversationId)
  const management = useConversationManagement(conversationId)
  const {
    canUpdateAvatar,
    canChangeRoles,
    canManageMembers,
    canLeaveGroup,
    canDeleteGroup,
  } = getPermissions(members, currentUserId, isGroup)

  const addMembers = async (userIds: string[]) => {
    const result = await management.addMembers.mutateAsync(userIds)
    toast.add({
      title: "Members added",
      description: `${result.added.length} member${result.added.length === 1 ? "" : "s"} added to the conversation.`,
      type: "success",
    })
  }

  const removeMember = async (userId: string) => {
    await management.removeMember.mutateAsync(userId)
    toast.add({
      title: "Member removed",
      description: "The member can no longer access this conversation.",
      type: "success",
    })
  }

  const leaveGroup = async () => {
    await management.leave.mutateAsync()
    onConversationRemoved()
  }

  const deleteGroup = async () => {
    await management.remove.mutateAsync()
    onConversationRemoved()
  }

  const content = (
    <ConversationSettingsContent
      title={title}
      isGroup={isGroup}
      avatarUrl={avatarUrl}
      members={members}
      currentUserId={currentUserId}
      onRenameGroup={onRenameGroup}
      isRenamingGroup={isRenamingGroup}
      canManageMembers={canManageMembers}
      canUpdateAvatar={canUpdateAvatar}
      canChangeRoles={canChangeRoles}
      canLeaveGroup={canLeaveGroup}
      canDeleteGroup={canDeleteGroup}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      avatar={avatar}
      roleUpdatePending={role.isPending}
      addMembersPending={management.addMembers.isPending}
      removeMemberPending={management.removeMember.isPending}
      leavePending={management.leave.isPending}
      deleteGroupPending={management.remove.isPending}
      onAddMembers={addMembers}
      onRemoveMember={removeMember}
      onLeaveGroup={leaveGroup}
      onDeleteGroup={deleteGroup}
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
