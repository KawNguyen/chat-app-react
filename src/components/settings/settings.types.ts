export type SettingsUser = {
  username: string | null
  email: string
  emailVerified?: boolean
  avatarUrl?: string | null
}

export type SettingsDialogProps = {
  user: SettingsUser
  open: boolean
  onOpenChange: (open: boolean) => void
}
