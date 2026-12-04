import * as React from "react"

import {
  Search,
  Loader2,
  Clock,
  Users,
  UserRoundPlus,
  UserRoundX,
  Send,
  Check,
  X,
} from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

import { useFindUser } from "@/hooks/use-user"
import { useDebounce } from "@/hooks/use-debounce"

import {
  useAddFriend,
  useAcceptFriend,
  useRejectFriend,
  useCancelFriend,
  useListFriends,
  useRemoveFriend,
} from "@/hooks/use-friend"

import type { FindUser } from "@/schemas/user.schema"

import { FindFriendItem } from "./find-friend-item"
import { FriendListItem, type FriendListItemData } from "./friend-list-item"

type FindFriendDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function LoadingState({ text }: { text: string }) {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {text}
      </div>
    </div>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex h-full items-center justify-center">
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  )
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <p className="text-sm text-destructive">Something went wrong.</p>

      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

export function FindFriendDialog({
  open,
  onOpenChange,
}: FindFriendDialogProps) {
  const [search, setSearch] = React.useState("")

  const debouncedSearch = useDebounce(search, 350)

  const {
    data: searchData,
    isPending: searchPending,
    // isFetching: searchFetching,
    isError: searchError,
    refetch: refetchSearch,
  } = useFindUser(debouncedSearch)

  // Friends
  const {
    data: friendsData,
    isPending: friendsPending,
    isError: friendsError,
    refetch: refetchFriends,
  } = useListFriends(
    {
      status: "accepted",
    },
    open
  )

  // Pending requests
  const {
    data: pendingData,
    isPending: pendingLoading,
    isError: pendingError,
    refetch: refetchPending,
  } = useListFriends(
    {
      status: "pending",
    },
    open
  )

  const addFriend = useAddFriend()
  const acceptFriend = useAcceptFriend()
  const rejectFriend = useRejectFriend()
  const cancelFriend = useCancelFriend()
  const removeFriend = useRemoveFriend()

  const searchUsers: FindUser[] = searchData?.items ?? []

  const friends: FriendListItemData[] = friendsData?.items ?? []

  const pending: FriendListItemData[] = pendingData?.items ?? []

  // Incoming / outgoing
  const incoming = pending.filter((item) => item.direction === "incoming")

  const outgoing = pending.filter((item) => item.direction === "outgoing")

  const isSearching = search.trim() !== debouncedSearch.trim()

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSearch("")
    }

    onOpenChange(nextOpen)
  }

  const handleAdd = (userId: string) => {
    addFriend.mutate(userId)
  }

  const handleAccept = (requestId: string | null) => {
    if (requestId) acceptFriend.mutate(requestId)
  }

  const handleReject = (requestId: string | null) => {
    if (requestId) rejectFriend.mutate(requestId)
  }

  const handleCancel = (requestId: string | null) => {
    if (requestId) cancelFriend.mutate(requestId)
  }

  const handleRemove = (friendId: string | null) => {
    if (friendId) removeFriend.mutate(friendId)
  }

  const renderSearchResults = () => {
    if (!search.trim()) {
      return <EmptyState text="Search for users to add as friends." />
    }

    if (isSearching) {
      return (
        <div className="flex h-full items-center justify-center">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="size-4" />
            Waiting for search...
          </div>
        </div>
      )
    }

    if (searchPending) {
      return <LoadingState text="Searching users..." />
    }

    if (searchError) {
      return <ErrorState onRetry={() => refetchSearch()} />
    }

    if (!searchUsers.length) {
      return <EmptyState text="No users found." />
    }

    return (
      <div className="space-y-1">
        {searchUsers.map((user) => (
          <FindFriendItem
            key={user.id}
            user={user}
            isAdding={addFriend.isPending && addFriend.variables === user.id}
            isAccepting={
              acceptFriend.isPending &&
              acceptFriend.variables === user.friendRequestId
            }
            isRejecting={
              rejectFriend.isPending &&
              rejectFriend.variables === user.friendRequestId
            }
            isCancelling={
              cancelFriend.isPending &&
              cancelFriend.variables === user.friendRequestId
            }
            isRemoving={
              removeFriend.isPending &&
              removeFriend.variables === user.friendRequestId
            }
            onAdd={handleAdd}
            onAccept={handleAccept}
            onReject={handleReject}
            onCancel={handleCancel}
            onRemove={handleRemove}
          />
        ))}
      </div>
    )
  }

  const renderFriends = () => {
    if (friendsPending) {
      return <LoadingState text="Loading friends..." />
    }

    if (friendsError) {
      return <ErrorState onRetry={() => refetchFriends()} />
    }

    if (!friends.length) {
      return <EmptyState text="You don't have any friends yet." />
    }

    return (
      <div className="space-y-1">
        {friends.map((item) => (
          <FriendListItem
            key={item.id}
            item={item}
            action={
              <Button
                variant="destructive"
                size="sm"
                disabled={
                  removeFriend.isPending && removeFriend.variables === item.id
                }
                onClick={() => handleRemove(item.id)}
              >
                {removeFriend.isPending &&
                removeFriend.variables === item.id ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <UserRoundX className="size-4" />
                )}
                Unfriend
              </Button>
            }
          />
        ))}
      </div>
    )
  }

  const renderIncoming = () => {
    if (pendingLoading) {
      return <LoadingState text="Loading requests..." />
    }

    if (pendingError) {
      return <ErrorState onRetry={() => refetchPending()} />
    }

    if (!incoming.length) {
      return <EmptyState text="No incoming friend requests." />
    }

    return (
      <div className="space-y-1">
        {incoming.map((item) => (
          <FriendListItem
            key={item.id}
            item={item}
            action={
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  disabled={
                    acceptFriend.isPending && acceptFriend.variables === item.id
                  }
                  onClick={() => handleAccept(item.id)}
                >
                  {acceptFriend.isPending &&
                  acceptFriend.variables === item.id ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Check className="size-4" />
                  )}
                  Accept
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  className="size-8"
                  disabled={
                    rejectFriend.isPending && rejectFriend.variables === item.id
                  }
                  onClick={() => handleReject(item.id)}
                  title="Reject request"
                >
                  {rejectFriend.isPending &&
                  rejectFriend.variables === item.id ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <X className="size-4" />
                  )}
                </Button>
              </div>
            }
          />
        ))}
      </div>
    )
  }

  const renderOutgoing = () => {
    if (pendingLoading) {
      return <LoadingState text="Loading requests..." />
    }

    if (pendingError) {
      return <ErrorState onRetry={() => refetchPending()} />
    }

    if (!outgoing.length) {
      return <EmptyState text="No sent friend requests." />
    }

    return (
      <div className="space-y-1">
        {outgoing.map((item) => (
          <FriendListItem
            key={item.id}
            item={item}
            action={
              <Button
                variant="outline"
                size="sm"
                disabled={
                  cancelFriend.isPending && cancelFriend.variables === item.id
                }
                onClick={() => handleCancel(item.id)}
              >
                {cancelFriend.isPending &&
                cancelFriend.variables === item.id ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <X className="size-4" />
                )}
                Cancel
              </Button>
            }
          />
        ))}
      </div>
    )
  }

  const isSearchLoading =
    search.trim().length > 0 && (isSearching || (searchPending && !searchData))

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex h-140 max-h-[90dvh] w-110 flex-col gap-0 overflow-hidden sm:w-160 sm:max-w-200">
        <DialogHeader className="shrink-0 pb-4">
          <DialogTitle>Friends</DialogTitle>
          <DialogDescription>
            Find people and manage your friend requests.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="search" className="flex min-h-0 flex-1 flex-col">
          <TabsList className="grid h-auto w-full shrink-0 grid-cols-4">
            <TabsTrigger value="search" className="gap-1 px-1">
              <Search className="size-3.5" />
              Search
            </TabsTrigger>

            <TabsTrigger value="friends" className="gap-1 px-1">
              <Users className="size-3.5" />
              Friends
            </TabsTrigger>

            <TabsTrigger value="incoming" className="gap-1 px-1">
              <UserRoundPlus className="size-3.5" />
              Received
            </TabsTrigger>

            <TabsTrigger value="outgoing" className="gap-1 px-1">
              <Send className="size-3.5" />
              Sent
            </TabsTrigger>
          </TabsList>

          {/* Search */}
          <TabsContent
            value="search"
            className="mt-3 flex min-h-0 flex-1 flex-col"
          >
            <div className="relative shrink-0">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                placeholder="Search users..."
                className="pr-9 pl-9"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              {isSearchLoading && (
                <Loader2 className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
              )}
            </div>

            <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
              {renderSearchResults()}
            </div>
          </TabsContent>

          {/* Friends */}
          <TabsContent
            value="friends"
            className="mt-3 min-h-0 flex-1 overflow-y-auto"
          >
            {renderFriends()}
          </TabsContent>

          {/* Incoming */}
          <TabsContent
            value="incoming"
            className="mt-3 min-h-0 flex-1 overflow-y-auto"
          >
            {renderIncoming()}
          </TabsContent>

          {/* Outgoing */}
          <TabsContent
            value="outgoing"
            className="mt-3 min-h-0 flex-1 overflow-y-auto"
          >
            {renderOutgoing()}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
