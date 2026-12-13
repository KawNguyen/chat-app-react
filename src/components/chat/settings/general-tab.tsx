import type { ComponentProps } from "react"
import { ConversationProfileCard } from "./conversation-profile-card"
import { PermissionsCard } from "./permission-card"
import { GroupActionsCard } from "./group-actions-card"

type Props = ComponentProps<typeof ConversationProfileCard> &
  ComponentProps<typeof PermissionsCard> & {
    canLeaveGroup: boolean
    canDeleteGroup: boolean
    leavePending: boolean
    deletePending: boolean
    onLeaveGroup: () => Promise<void>
    onDeleteGroup: () => Promise<void>
  }

export function GeneralTab(props: Props) {
  return (
    <>
      <ConversationProfileCard {...props} />
      <PermissionsCard
        isGroup={props.isGroup}
        canUpdateAvatar={props.canUpdateAvatar}
        canChangeRoles={props.canChangeRoles}
      />
      <GroupActionsCard
        canLeave={props.canLeaveGroup}
        canDelete={props.canDeleteGroup}
        leavePending={props.leavePending}
        deletePending={props.deletePending}
        onLeave={props.onLeaveGroup}
        onDelete={props.onDeleteGroup}
      />
    </>
  )
}
