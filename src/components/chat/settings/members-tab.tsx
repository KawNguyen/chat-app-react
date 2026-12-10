import { useMemo, useState } from "react"
import { Search } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import type { ConversationMember } from "@/schemas/converastion.schema"
import type { EditableRole } from "@/hooks/use-conversation"
import { getMemberId, getMemberName } from "@/lib/utils"
import { MemberRow } from "./member-row"

type Props = {
  members: ConversationMember[]
  currentUserId?: string
  canChangeRoles: boolean
  rolePending: boolean
  onUpdateRole: (member: ConversationMember, role: EditableRole) => void
}

const SEARCH_THRESHOLD = 6

const ROLE_GROUPS = [
  { role: "owner", label: "Owner" },
  { role: "admin", label: "Admins" },
  { role: "member", label: "Members" },
] as const

export function MembersTab({
  members,
  currentUserId,
  canChangeRoles,
  rolePending,
  onUpdateRole,
}: Props) {
  const [query, setQuery] = useState("")

  const entries = useMemo(
    () =>
      members.map((member) => ({
        member,
        memberId: getMemberId(member) ?? member.id,
        name: getMemberName(member),
      })),
    [members]
  )

  const normalizedQuery = query.trim().toLowerCase()
  const filtered = normalizedQuery
    ? entries.filter((entry) =>
        entry.name.toLowerCase().includes(normalizedQuery)
      )
    : entries

  if (!members.length) {
    return (
      <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
        Member information is unavailable.
      </p>
    )
  }

  return (
    <section className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">
        {canChangeRoles
          ? "Change a member's role from the dropdown next to their name."
          : "Roles decide who can edit the group. Only the owner can change them."}
      </p>

      {members.length > SEARCH_THRESHOLD && (
        <InputGroup>
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder="Search members"
            aria-label="Search members"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </InputGroup>
      )}

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          No member matches “{query.trim()}”.
        </p>
      ) : (
        ROLE_GROUPS.map(({ role, label }) => {
          const group = filtered.filter((entry) => entry.member.role === role)
          if (group.length === 0) return null

          return (
            <div key={role} className="flex flex-col gap-1.5">
              <h3 className="px-1 text-sm font-medium">
                {label}
                <span className="ml-1.5 font-normal text-muted-foreground">
                  {group.length}
                </span>
              </h3>
              <ul className="divide-y rounded-xl border">
                {group.map(({ member, memberId }) => (
                  <MemberRow
                    key={memberId}
                    member={member}
                    memberId={memberId}
                    isCurrentUser={memberId === currentUserId}
                    canEditRole={canChangeRoles && member.role !== "owner"}
                    rolePending={rolePending}
                    onUpdateRole={onUpdateRole}
                  />
                ))}
              </ul>
            </div>
          )
        })
      )}
    </section>
  )
}