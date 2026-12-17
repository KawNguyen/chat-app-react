import { Button } from "@/components/ui/button"
import {
  conversationTabs,
  type ConversationSettingsTab,
} from "@/constants/conversation-setting"

type Props = {
  activeTab: ConversationSettingsTab
  memberCount: number
  onTabChange: (tab: ConversationSettingsTab) => void
}

export function ConversationSettingsMobileNav({
  activeTab,
  memberCount,
  onTabChange,
}: Props) {
  return (
    <nav
      aria-label="Conversation settings"
      className="flex shrink-0 gap-2 overflow-x-auto border-b px-4 py-2 md:hidden"
    >
      {conversationTabs.map((tab) => {
        const isActive = activeTab === tab.id
        return (
          <Button
            key={tab.id}
            variant={isActive ? "secondary" : "ghost"}
            size="sm"
            className="rounded-full"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onTabChange(tab.id)}
          >
            <tab.icon />
            {tab.label}
            {tab.id === "members" && (
              <span className="text-xs text-muted-foreground">
                {memberCount}
              </span>
            )}
          </Button>
        )
      })}
    </nav>
  )
}
