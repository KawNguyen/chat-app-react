import { Settings2, UsersRound } from "lucide-react"

export const MAX_AVATAR_SIZE = 10 * 1024 * 1024
export const ACCEPTED_AVATAR_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]

export const conversationTabs = [
  { id: "general", label: "General", icon: Settings2 },
  { id: "members", label: "Members", icon: UsersRound },
] as const

export type ConversationSettingsTab = (typeof conversationTabs)[number]["id"]
