import { useMemo, useState } from "react"
import { Search, UserRoundPlus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import type { ConversationMember } from "@/schemas/converastion.schema"
import type { EditableRole } from "@/hooks/use-conversation"
import { getMemberId, getMemberName } from "@/lib/utils"
import { MemberRow } from "./member-row"
import { AddMembersDialog } from "./add-members-dialog"
import { ConfirmActionDialog } from "./confirm-action-dialog"

type Props = {
  members: ConversationMember[]
  currentUserId?: string
  currentRole?: ConversationMember["role"]
  canManageMembers: boolean
  canChangeRoles: boolean
  rolePending: boolean
  addingMembers: boolean
  removingMember: boolean
  onAddMembers: (userIds: string[]) => Promise<void>
  onRemoveMember: (userId: string) => Promise<void>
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
  currentRole,
  canManageMembers,
  canChangeRoles,
  rolePending,
  addingMembers,
  removingMember,
  onAddMembers,
  onRemoveMember,
  onUpdateRole,
}: Props) {
  const [query, setQuery] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [memberToRemove, setMemberToRemove] =
    useState<ConversationMember | null>(null)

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

      {canManageMembers && (
        <div>
          <Button
            type="button"
            size="sm"
            onClick={() => setIsAddDialogOpen(true)}
            disabled={addingMembers}
          >
            <UserRoundPlus />
            Add members
          </Button>
          <AddMembersDialog
            open={isAddDialogOpen}
            onOpenChange={setIsAddDialogOpen}
            existingMemberIds={members
              .map(getMemberId)
              .filter((id): id is string => Boolean(id))}
            onAddMembers={onAddMembers}
          />
        </div>
      )}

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
                    canRemove={
                      canManageMembers &&
                      !!currentUserId &&
                      memberId !== currentUserId &&
                      member.role !== "owner" &&
                      (currentRole === "owner" || member.role === "member")
                    }
                    rolePending={rolePending}
                    removePending={removingMember}
                    onUpdateRole={onUpdateRole}
                    onRemove={setMemberToRemove}
                  />
                ))}
              </ul>
            </div>
          )
        })
      )}

      <ConfirmActionDialog
        open={memberToRemove !== null}
        onOpenChange={(open) => {
          if (!open) setMemberToRemove(null)
        }}
        title="Remove member?"
        description={`Remove ${memberToRemove ? getMemberName(memberToRemove) : "this member"} from the conversation? They will no longer see its messages.`}
        confirmLabel="Remove member"
        onConfirm={async () => {
          const userId = memberToRemove && getMemberId(memberToRemove)
          if (!userId) throw new Error("Member ID is unavailable.")
          await onRemoveMember(userId)
        }}
      />
    </section>
  )
}
