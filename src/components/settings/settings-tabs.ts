import {
  KeyRound,
  MonitorSmartphone,
  UserRound,
  UserRoundPen,
} from "lucide-react"

export const settingsTabs = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "image", label: "Profile image", icon: UserRoundPen },
  { id: "password", label: "Password", icon: KeyRound },
  { id: "sessions", label: "Sessions", icon: MonitorSmartphone },
] as const

export type SettingsTab = (typeof settingsTabs)[number]["id"]
