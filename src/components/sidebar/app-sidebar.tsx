import * as React from "react"
import { ContactRound, UserPlus, UserRoundGroup } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

import { NavUser } from "./nav-user"
import { FindFriendDialog } from "./dialog/find-friend/find-friend-dialog"
import { CreateGroupDialog } from "./dialog/create-group-dialog"
import { ConversationSidebar } from "./conversation/conversation-sidebar"
import { useUser } from "@/hooks/use-user"
import { useConversation } from "@/hooks/use-conversation"
import { useNavigate } from "react-router-dom"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useUser()

  const [activeConversation, setActiveConversation] = React.useState<
    string | null
  >(null)
  const [openFindFriend, setOpenFindFriend] = React.useState(false)
  const [openCreateGroup, setOpenCreateGroup] = React.useState(false)

  const { setOpen } = useSidebar()
  const navigate = useNavigate()
  const { createGroup } = useConversation()

  const handleCreateGroup = async (data: {
    name: string
    memberIds: string[]
  }) => {
    const conversation = await createGroup.mutateAsync(data)
    setActiveConversation(conversation.id)
    setOpen(true)
    navigate(`/chat/${conversation.id}`)
  }

  return (
    <>
      <Sidebar
        collapsible="icon"
        className="overflow-hidden *:data-[sidebar=sidebar]:flex-row"
        {...props}
      >
        <Sidebar collapsible="none" className="w-max border-r">
          <SidebarHeader className="border-b py-3">
            <Avatar>
              <AvatarImage
                src={user.avatarUrl ?? undefined}
                alt={user.username || user.email}
              />
              <AvatarFallback>
                {(user.username?.trim() || user.email)
                  .slice(0, 2)
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent className="px-1.5 md:px-0">
                <SidebarMenu className="gap-1.5">
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip={{ children: "Messages", hidden: false }}
                      isActive
                      onClick={() => {
                        setActiveConversation(null)
                        setOpen(true)
                      }}
                      className="px-2.5 md:px-2"
                    >
                      <ContactRound />
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip={{ children: "Find friends", hidden: false }}
                      onClick={() => setOpenFindFriend(true)}
                      className="px-2.5 md:px-2"
                    >
                      <UserPlus />
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip={{ children: "Create group", hidden: false }}
                      onClick={() => setOpenCreateGroup(true)}
                      className="px-2.5 md:px-2"
                    >
                      <UserRoundGroup />
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            <SidebarMenuItem>
              <NavUser user={user} />
            </SidebarMenuItem>
          </SidebarFooter>
        </Sidebar>

        <ConversationSidebar
          activeConversation={activeConversation}
          onSelectConversation={setActiveConversation}
        />
      </Sidebar>

      <FindFriendDialog
        open={openFindFriend}
        onOpenChange={setOpenFindFriend}
      />

      <CreateGroupDialog
        open={openCreateGroup}
        onOpenChange={setOpenCreateGroup}
        onCreate={handleCreateGroup}
      />
    </>
  )
}
