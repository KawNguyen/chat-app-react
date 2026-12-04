import type { FriendStatus } from "@/schemas/enum.schema"
import type { OnlineFriendStatus } from "@/schemas/friend.schema"
import { FriendService } from "@/service/friend.service"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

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

export const useListFriends = (params?: ListFriendsParams, enabled = true) => {
  return useQuery({
    queryKey: friendKeys.list(params),
    queryFn: () => FriendService.list(params),
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled,
  })
}

export const useOnlineFriendStatuses = () =>
  useQuery<OnlineFriendStatus[]>({
    queryKey: friendKeys.online,
    queryFn: async () => [],
    enabled: false,
  })

function useInvalidateFriendQueries() {
  const queryClient = useQueryClient()

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: friendKeys.all,
      }),
      queryClient.invalidateQueries({
        queryKey: userKeys.find,
      }),
    ])
  }
}

export const useAddFriend = () => {
  const invalidate = useInvalidateFriendQueries()

  return useMutation({
    mutationFn: FriendService.add,
    onSuccess: invalidate,
    onError: invalidate,
  })
}

export const useAcceptFriend = () => {
  const invalidate = useInvalidateFriendQueries()

  return useMutation({
    mutationFn: FriendService.accept,
    onSuccess: invalidate,
  })
}

export const useRejectFriend = () => {
  const invalidate = useInvalidateFriendQueries()

  return useMutation({
    mutationFn: FriendService.reject,
    onSuccess: invalidate,
  })
}

export const useCancelFriend = () => {
  const invalidate = useInvalidateFriendQueries()

  return useMutation({
    mutationFn: FriendService.cancel,
    onSuccess: invalidate,
  })
}

/** Unfriend (FriendService.remove). */
export const useRemoveFriend = () => {
  const invalidate = useInvalidateFriendQueries()

  return useMutation({
    mutationFn: FriendService.remove,
    onSuccess: invalidate,
  })
}
