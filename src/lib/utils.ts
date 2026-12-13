import type { ConversationMember } from "@/schemas/converastion.schema"
export { cn } from "cn"

export const formatTime = (date: Date) => {
  return date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function getMemberName(member: ConversationMember) {
  return (
    member.user?.displayName ||
    member.user?.username ||
    member.user?.email ||
    "Member"
  )
}

export function getMemberId(member: ConversationMember) {
  return member.userId ?? member.user?.id
}

export function getInitials(name: string) {
  return name.slice(0, 2).toUpperCase()
}

export function getPermissions(
  members: ConversationMember[],
  currentUserId: string | undefined,
  isGroup: boolean
) {
  const currentRole = members.find(
    (member) => getMemberId(member) === currentUserId
  )?.role

  return {
    canUpdateAvatar:
      isGroup && (currentRole === "owner" || currentRole === "admin"),
    canChangeRoles: isGroup && currentRole === "owner",
    canManageMembers:
      isGroup && (currentRole === "owner" || currentRole === "admin"),
    canLeaveGroup: isGroup && currentRole !== undefined,
    canDeleteGroup: isGroup && currentRole === "owner",
    currentRole,
  }
}
