import * as React from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
} from "@/components/ui/sidebar"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Search, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { useListFriends, useOnlineFriendStatuses } from "@/hooks/use-friend"
import {
  setConversationUnreadCount,
  useConversation,
} from "@/hooks/use-conversation"
import { useUser } from "@/hooks/use-user"
import { useNavigate, useParams } from "react-router-dom"
import { ConversationItem } from "./conversation-item"
import type { Conversation } from "@/schemas/converastion.schema"
import { SettingsDialog } from "@/components/settings/settings-dialog"

type ConversationRow = {
  conversation: Conversation
  displayName: string
  avatarUrl: string | null
  isOnline: boolean
  isMuted: boolean
  isPinned: boolean
}

type ConversationSidebarProps = {
  activeConversation: string | null
  onSelectConversation: (id: string) => void
  mobilePage?: boolean
}

export function ConversationSidebar({
  activeConversation,
  onSelectConversation,
  mobilePage = false,
}: ConversationSidebarProps) {
  const [search, setSearch] = React.useState("")
  const [openConversationError, setOpenConversationError] =
    React.useState(false)
  const [settingsOpen, setSettingsOpen] = React.useState(false)
  const navigate = useNavigate()
  const { id: routeConversationId } = useParams<{ id: string }>()
  const { user } = useUser()
  const { data: friendsData } = useListFriends({
    status: "accepted",
    page: 1,
    limit: 100,
  })
  const { data: onlineStatuses = [] } = useOnlineFriendStatuses()
  const {
    createDirect,
    conversations: conversationsQuery,
    updatePreferences,
  } = useConversation(undefined, { page: 1, limit: 100 })
  const onlineIds = React.useMemo(
    () =>
      new Set(
        onlineStatuses
          .filter((status) => status.online)
          .map((status) => status.userId)
      ),
    [onlineStatuses]
  )
  const onlineFriends = React.useMemo(
    () =>
      (friendsData?.items ?? []).filter((friend) =>
        onlineIds.has(friend.user.id)
      ),
    [friendsData?.items, onlineIds]
  )
  const conversations = React.useMemo<ConversationRow[]>(
    () =>
      (conversationsQuery.data?.items ?? [])
        .map((conversation) => {
          const otherMember = conversation.members?.find(
            (member) => (member.userId ?? member.user?.id) !== user?.id
          )
          const currentMember = conversation.members?.find(
            (member) => (member.userId ?? member.user?.id) === user?.id
          )
          const friendId = otherMember?.userId ?? otherMember?.user?.id
          const friend = friendsData?.items.find(
            (item) => item.user.id === friendId
          )
          const name =
            conversation.name?.trim() ||
            otherMember?.user?.displayName ||
            otherMember?.user?.username ||
            otherMember?.user?.email ||
            friend?.user.displayName ||
            friend?.user.username ||
            friend?.user.email ||
            "Conversation"
          return {
            conversation,
            displayName: name,
            avatarUrl:
              conversation.type === "group"
                ? (conversation.avatarUrl ?? null)
                : (otherMember?.user?.avatarUrl ??
                  friend?.user.avatarUrl ??
                  null),
            isOnline: friendId ? onlineIds.has(friendId) : false,
            isMuted: currentMember?.isMuted ?? false,
            isPinned: currentMember?.isPinned ?? false,
          }
        })
        .sort((a, b) => Number(b.isPinned) - Number(a.isPinned)),
    [conversationsQuery.data?.items, friendsData?.items, onlineIds, user?.id]
  )

  const openFriendConversation = async (userId: string) => {
    setOpenConversationError(false)
    try {
      const conversation = await createDirect.mutateAsync(userId)
      navigate(`/chat/${conversation.id}`)
    } catch (error) {
      console.error("[sidebar] failed to open friend conversation", error)
      setOpenConversationError(true)
    }
  }

  const filteredConversations = React.useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return conversations.filter((row) =>
      row.displayName.toLowerCase().includes(keyword)
    )
  }, [conversations, search])

  return (
    <Sidebar
      collapsible="none"
      className={
        mobilePage
          ? "flex h-full w-full min-w-0 md:hidden"
          : "hidden flex-1 md:flex"
      }
      style={mobilePage ? { width: "100%" } : undefined}
    >
      <SidebarHeader className="border-b p-3">
        <div className="flex items-center gap-2">
          <InputGroup className="min-w-0 flex-1">
            <InputGroupInput
              placeholder="Search conversations..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
          </InputGroup>
          {mobilePage && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Profile settings"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings />
            </Button>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="border-b px-0 pb-3">
          <div className="flex items-center justify-between px-4 pb-2">
            <h2 className="text-sm font-semibold">Active now</h2>
            <span className="text-xs text-muted-foreground">
              {onlineFriends.length}
            </span>
          </div>
          {onlineFriends.length > 0 ? (
            <SidebarGroupContent>
              <div className="overflow-x-auto px-2">
                <div className="flex min-w-max gap-2">
                  {onlineFriends.map(({ user }) => {
                    const name = user.displayName || user.username || user.email
                    return (
                      <button
                        key={user.id}
                        type="button"
                        className="flex w-14 shrink-0 flex-col items-center gap-1 rounded-md p-1 text-center transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
                        disabled={createDirect.isPending}
                        onClick={() => void openFriendConversation(user.id)}
                        title={`Message ${name}`}
                      >
                        <Avatar className="size-10 shrink-0">
                          <AvatarImage
                            src={user.avatarUrl ?? undefined}
                            alt={name}
                          />
                          <AvatarFallback>
                            {name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                          <AvatarBadge className="bg-green-500" />
                        </Avatar>
                        <span className="w-full truncate text-[11px]">
                          {name.length > 5 ? `${name.slice(0, 5)}…` : name}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </SidebarGroupContent>
          ) : (
            <p className="px-4 text-xs text-muted-foreground">
              No friends online right now.
            </p>
          )}
          {openConversationError && (
            <p role="alert" className="px-4 pt-2 text-xs text-destructive">
              Could not open this conversation. Please try again.
            </p>
          )}
        </SidebarGroup>

        <SidebarGroup className="px-0">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1 px-2">
              {conversationsQuery.isPending && (
                <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                  Loading conversations...
                </p>
              )}
              {conversationsQuery.isError && (
                <div className="px-4 py-6 text-center text-sm text-destructive">
                  <p role="alert">Could not load conversations.</p>
                  <button
                    type="button"
                    className="mt-2 text-primary hover:underline"
                    onClick={() => void conversationsQuery.refetch()}
                  >
                    Try again
                  </button>
                </div>
              )}
              {updatePreferences.isError && (
                <p role="alert" className="px-4 pb-2 text-xs text-destructive">
                  Could not update conversation preferences. Please try again.
                </p>
              )}
              {filteredConversations.map((conversation) => (
                <ConversationItem
                  key={conversation.conversation.id}
                  conversation={conversation.conversation}
                  displayName={conversation.displayName}
                  avatarUrl={conversation.avatarUrl}
                  isOnline={conversation.isOnline}
                  isMuted={conversation.isMuted}
                  isPinned={conversation.isPinned}
                  isUpdatingPreferences={updatePreferences.isPending}
                  isActive={
                    routeConversationId
                      ? routeConversationId === conversation.conversation.id
                      : activeConversation === conversation.conversation.id
                  }
                  onClick={() => {
                    setConversationUnreadCount(
                      conversation.conversation.id,
                      0
                    )
                    onSelectConversation(conversation.conversation.id)
                    navigate(`/chat/${conversation.conversation.id}`)
                  }}
                  onToggleMute={() =>
                    updatePreferences.mutate({
                      conversationId: conversation.conversation.id,
                      isMuted: !conversation.isMuted,
                      isPinned: conversation.isPinned,
                    })
                  }
                  onTogglePin={() =>
                    updatePreferences.mutate({
                      conversationId: conversation.conversation.id,
                      isMuted: conversation.isMuted,
                      isPinned: !conversation.isPinned,
                    })
                  }
                />
              ))}

              {!conversationsQuery.isPending &&
                !conversationsQuery.isError &&
                filteredConversations.length === 0 && (
                  <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                    {conversations.length === 0
                      ? "No conversations yet."
                      : "No conversations found."}
                  </div>
                )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {mobilePage && user && (
        <SettingsDialog
          user={user}
          open={settingsOpen}
          onOpenChange={setSettingsOpen}
        />
      )}
    </Sidebar>
  )
}
