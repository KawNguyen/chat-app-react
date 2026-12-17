import { ImageIcon, Lock, ShieldCheck, UserCog } from "lucide-react"
import type { ComponentType } from "react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type Props = {
  isGroup: boolean
  canUpdateAvatar: boolean
  canChangeRoles: boolean
}

type RowProps = {
  icon: ComponentType<{ className?: string }>
  title: string
  description: string
  allowed: boolean
  deniedLabel: string
}

function PermissionRow({
  icon: Icon,
  title,
  description,
  allowed,
  deniedLabel,
}: RowProps) {
  return (
    <li className="flex items-center gap-3 p-4">
      <div
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          allowed
            ? "bg-primary/10 text-primary"
            : "bg-muted text-muted-foreground"
        )}
      >
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Badge variant={allowed ? "default" : "outline"} className="shrink-0">
        {allowed ? "You can" : deniedLabel}
      </Badge>
    </li>
  )
}

export function PermissionsCard({
  isGroup,
  canUpdateAvatar,
  canChangeRoles,
}: Props) {
  return (
    <section
      aria-labelledby="permissions-heading"
      className="flex flex-col gap-3"
    >
      <h3 id="permissions-heading" className="text-sm font-medium">
        What you can do here
      </h3>

      <ul className="divide-y rounded-xl border">
        {isGroup ? (
          <>
            <PermissionRow
              icon={ImageIcon}
              title="Change photo and name"
              description="Update how this group looks to everyone."
              allowed={canUpdateAvatar}
              deniedLabel="Admins only"
            />
            <PermissionRow
              icon={canChangeRoles ? ShieldCheck : UserCog}
              title="Change member roles"
              description="Promote members to admin or move them back."
              allowed={canChangeRoles}
              deniedLabel="Owner only"
            />
          </>
        ) : (
          <li className="flex items-center gap-3 p-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Lock className="size-4" />
            </div>
            <p className="text-sm text-muted-foreground">
              Conversation details are visible to its members.
            </p>
          </li>
        )}
      </ul>
    </section>
  )
}
