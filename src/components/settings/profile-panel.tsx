import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { SettingsUser } from "./settings.types"

export function ProfilePanel({ user }: { user: SettingsUser }) {
  const username = user.username?.trim() || "Not set"

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          Your account information used across the app.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5 sm:grid-cols-2">
        <ProfileValue label="Username" value={username} />
        <ProfileValue label="Email" value={user.email} />
        <ProfileValue
          label="Email verification"
          value={user.emailVerified ? "Verified" : "Not verified"}
        />
      </CardContent>
    </Card>
  )
}

function ProfileValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-sm font-medium">{label}</p>
      <p className="text-sm text-muted-foreground">{value}</p>
    </div>
  )
}
