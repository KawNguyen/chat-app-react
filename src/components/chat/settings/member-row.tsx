import { Shield, ShieldCheck, UserRoundX } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { ConversationMember } from "@/schemas/converastion.schema"
import type { EditableRole } from "@/hooks/use-conversation"
import { getInitials, getMemberName } from "@/lib/utils"

type Props = {
  member: ConversationMember
  memberId: string
  isCurrentUser: boolean
  canEditRole: boolean
  canRemove: boolean
  rolePending: boolean
  removePending: boolean
  onUpdateRole: (member: ConversationMember, role: EditableRole) => void
  onRemove: (member: ConversationMember) => void
}

function RoleBadge({ role }: { role: ConversationMember["role"] }) {
  return (
    <Badge
      variant={role === "member" ? "outline" : "secondary"}
      className="capitalize"
    >
      {role === "owner" ? (
        <ShieldCheck aria-hidden="true" />
      ) : role === "admin" ? (
        <Shield aria-hidden="true" />
      ) : null}
      {role}
    </Badge>
  )
}

export function MemberRow({
  member,
  memberId,
  isCurrentUser,
  canEditRole,
  canRemove,
  rolePending,
  removePending,
  onUpdateRole,
  onRemove,
}: Props) {
  const name = getMemberName(member)

  return (
    <li className="flex items-center gap-3 px-3 py-2.5">
      <Avatar className="size-9">
        <AvatarImage src={member.user?.avatarUrl ?? undefined} alt={name} />
        <AvatarFallback>{getInitials(name)}</AvatarFallback>
      </Avatar>

      <div className="flex min-w-0 flex-1 items-center gap-2">
        <p className="truncate text-sm font-medium">{name}</p>
        {isCurrentUser && (
          <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
            You
          </span>
        )}
      </div>

      {canEditRole ? (
        <>
          <label className="sr-only" htmlFor={`member-role-${memberId}`}>
            Role for {name}
          </label>
          <Select
            value={member.role}
            disabled={rolePending}
            onValueChange={(role) => {
              if (role === "admin" || role === "member") {
                onUpdateRole(member, role)
              }
            }}
          >
            <SelectTrigger
              id={`member-role-${memberId}`}
              size="sm"
              className="w-28 text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="member">Member</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </>
      ) : (
        <RoleBadge role={member.role} />
      )}
      {canRemove && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Remove ${name} from conversation`}
          title={`Remove ${name}`}
          disabled={removePending}
          onClick={() => onRemove(member)}
        >
          <UserRoundX />
        </Button>
      )}
    </li>
  )
}
