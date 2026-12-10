import type { CSSProperties } from "react"

import { SidebarProvider } from "@/components/ui/sidebar"
import type { ConversationMember } from "@/schemas/converastion.schema"
import type { AvatarUpload, EditableRole } from "@/hooks/use-conversation"
import {
  conversationTabs,
  type ConversationSettingsTab,
} from "@/constants/conversation-setting"
import { ConversationSettingsSidebar } from "./conversation-settings-sidebar"
import { ConversationSettingsHeader } from "./conversation-settings-header"
import { ConversationSettingsMobileNav } from "./conversation-settings-mobile-nav"
import { GeneralTab } from "./general-tab"
import { MembersTab } from "./members-tab"

type Props = {
  title: string
  isGroup: boolean
  avatarUrl?: string | null
  members: ConversationMember[]
  currentUserId?: string
  onRenameGroup: (name: string) => void
  isRenamingGroup: boolean
  canUpdateAvatar: boolean
  canChangeRoles: boolean
  activeTab: ConversationSettingsTab
  onTabChange: (tab: ConversationSettingsTab) => void
  avatar: AvatarUpload
  roleUpdatePending: boolean
  onUpdateRole: (member: ConversationMember, role: EditableRole) => void
}

const SECTION_DESCRIPTIONS: Partial<Record<ConversationSettingsTab, string>> = {
  general: "Photo, name and what you can change.",
  members: "Who is in this conversation and what they can do.",
}

export function ConversationSettingsContent({
  title,
  isGroup,
  avatarUrl,
  members,
  currentUserId,
  onRenameGroup,
  isRenamingGroup,
  canUpdateAvatar,
  canChangeRoles,
  activeTab,
  onTabChange,
  avatar,
  roleUpdatePending,
  onUpdateRole,
}: Props) {
  const activeSection = conversationTabs.find((tab) => tab.id === activeTab)

  return (
    <SidebarProvider
      className="h-full min-h-0! w-full items-start overflow-hidden"
      style={{ "--sidebar-width": "14rem" } as CSSProperties}
    >
      <ConversationSettingsSidebar
        title={title}
        isGroup={isGroup}
        avatarUrl={avatarUrl}
        activeTab={activeTab}
        memberCount={members.length}
        onTabChange={onTabChange}
      />

      <main className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <ConversationSettingsHeader
          section={activeSection?.label}
          description={SECTION_DESCRIPTIONS[activeTab]}
        />
        <ConversationSettingsMobileNav
          activeTab={activeTab}
          memberCount={members.length}
          onTabChange={onTabChange}
        />

        <div className="min-h-0 flex-1 overflow-y-auto message-scrollbar">
          <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 sm:p-6">
            {activeTab === "general" && (
              <GeneralTab
                title={title}
                isGroup={isGroup}
                avatarUrl={avatarUrl}
                previewUrl={avatar.previewUrl}
                memberCount={members.length}
                onRenameGroup={onRenameGroup}
                isRenamingGroup={isRenamingGroup}
                canUpdateAvatar={canUpdateAvatar}
                canChangeRoles={canChangeRoles}
                fileInputRef={avatar.fileInputRef}
                uploadPending={avatar.isPending}
                onSelectAvatar={avatar.selectAvatar}
                onConfirmAvatar={avatar.confirmAvatar}
                onCancelAvatar={avatar.cancelAvatar}
              />
            )}
            {activeTab === "members" && (
              <MembersTab
                members={members}
                currentUserId={currentUserId}
                canChangeRoles={canChangeRoles}
                rolePending={roleUpdatePending}
                onUpdateRole={onUpdateRole}
              />
            )}
          </div>
        </div>
      </main>
    </SidebarProvider>
  )
}