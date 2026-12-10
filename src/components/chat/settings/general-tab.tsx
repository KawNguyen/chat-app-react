import type { ComponentProps } from "react"
import { ConversationProfileCard } from "./conversation-profile-card"
import { PermissionsCard } from "./permission-card"

type Props = ComponentProps<typeof ConversationProfileCard> &
  ComponentProps<typeof PermissionsCard>

export function GeneralTab(props: Props) {
  return (
    <>
      <ConversationProfileCard {...props} />
      <PermissionsCard
        isGroup={props.isGroup}
        canUpdateAvatar={props.canUpdateAvatar}
        canChangeRoles={props.canChangeRoles}
      />
    </>
  )
}