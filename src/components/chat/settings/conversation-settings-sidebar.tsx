import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  conversationTabs,
  type ConversationSettingsTab,
} from "@/constants/conversation-setting"
import { getInitials } from "@/lib/utils"

type Props = {
  title: string
  isGroup: boolean
  avatarUrl?: string | null
  activeTab: ConversationSettingsTab
  memberCount: number
  onTabChange: (tab: ConversationSettingsTab) => void
}

export function ConversationSettingsSidebar({
  title,
  isGroup,
  avatarUrl,
  activeTab,
  memberCount,
  onTabChange,
}: Props) {
  return (
    <Sidebar collapsible="none" className="hidden border-r md:flex">
      <SidebarHeader className="border-b pl-3">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={avatarUrl ?? undefined} alt={title} />
            <AvatarFallback>{getInitials(title)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{title}</p>
            <p className="truncate text-xs text-muted-foreground">
              {isGroup ? "Group conversation" : "Private conversation"}
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {conversationTabs.map((tab) => (
                <SidebarMenuItem key={tab.id}>
                  <SidebarMenuButton
                    isActive={activeTab === tab.id}
                    onClick={() => onTabChange(tab.id)}
                  >
                    <tab.icon />
                    <span>{tab.label}</span>
                  </SidebarMenuButton>
                  {tab.id === "members" && (
                    <SidebarMenuBadge>{memberCount}</SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
