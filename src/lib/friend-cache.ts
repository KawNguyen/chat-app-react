import { queryClient } from "@/lib/query-client"
import type { FriendStatus } from "@/schemas/enum.schema"
import type { FriendEvent, FriendList } from "@/schemas/friend.schema"
import type { FindUsersResponse } from "@/schemas/user.schema"

export type ListFriendsParams = {
  status?: FriendStatus
  query?: string
  page?: number
  limit?: number
}

export const friendKeys = {
  all: ["friends"] as const,
  lists: () => [...friendKeys.all, "list"] as const,
  list: (params?: ListFriendsParams) =>
    [...friendKeys.lists(), params] as const,
  online: ["friends", "online"] as const,
}

export const userKeys = {
  find: ["user", "find"] as const,
}

type FriendEventKind = "requested" | "responded" | "deleted"

export function updateFriendCaches(
  event: FriendEvent,
  kind: FriendEventKind,
  currentUserId: string
) {
  const otherUser =
    event.requesterId === currentUserId ? event.addressee : event.requester
  const desiredStatus = kind === "deleted" ? null : event.status
  const friendshipStatus =
    kind === "deleted" || event.status === "rejected"
      ? null
      : event.status === "pending"
        ? event.requesterId === currentUserId
          ? "pending_sent"
          : "pending_received"
        : event.status

  queryClient.setQueriesData<FindUsersResponse>(
    { queryKey: userKeys.find },
    (current) =>
      current && {
        ...current,
        items: current.items.map((user) =>
          user.id === otherUser.id
            ? {
                ...user,
                friendshipStatus: friendshipStatus ?? "none",
                friendRequestId: friendshipStatus ? event.friendId : null,
              }
            : user
        ),
      }
  )

  const cachedLists = queryClient.getQueriesData<FriendList>({
    queryKey: friendKeys.lists(),
  })

  for (const [queryKey, current] of cachedLists) {
    if (!current) continue

    const params =
      typeof queryKey[2] === "object" && queryKey[2] !== null
        ? (queryKey[2] as ListFriendsParams)
        : undefined
    const listStatus = params?.status ?? "accepted"
    const shouldInclude =
      desiredStatus === listStatus &&
      matchesSearch(otherUser.email, otherUser.username, params?.query)
    const existingIndex = current.items.findIndex(
      (item) => item.user.id === otherUser.id
    )
    const hasExisting = existingIndex !== -1
    const page = params?.page ?? 1
    const limit = params?.limit ?? 24
    const items = [...current.items]

    if (shouldInclude && desiredStatus) {
      const item = {
        id: event.friendId,
        status: desiredStatus,
        createdAt: event.createdAt,
        direction:
          desiredStatus === "pending"
            ? event.requesterId === currentUserId
              ? ("outgoing" as const)
              : ("incoming" as const)
            : undefined,
        user: otherUser,
      }

      if (hasExisting) {
        items[existingIndex] = { ...items[existingIndex], ...item }
      } else if (page === 1) {
        const insertIndex = items.findIndex(
          (existing) =>
            (existing.createdAt?.getTime() ?? 0) < event.createdAt.getTime()
        )
        items.splice(insertIndex === -1 ? items.length : insertIndex, 0, item)
        items.length = Math.min(items.length, limit)
      }
    } else if (hasExisting) {
      items.splice(existingIndex, 1)
    }

    const total = Math.max(
      0,
      current.meta.total +
        (shouldInclude && !hasExisting ? 1 : 0) -
        (!shouldInclude && hasExisting ? 1 : 0)
    )

    queryClient.setQueryData<FriendList>(queryKey, {
      ...current,
      items,
      meta: {
        ...current.meta,
        total,
        totalPages: Math.ceil(total / Math.max(1, limit)),
      },
    })
  }
}

function matchesSearch(
  email: string,
  username: string | null | undefined,
  query?: string
) {
  const search = query?.trim().toLocaleLowerCase()
  if (!search) return true

  return [email, username].some((value) =>
    value?.toLocaleLowerCase().includes(search)
  )
}
