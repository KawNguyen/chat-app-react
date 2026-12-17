import { userService } from "@/service/user.service"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { userKeys } from "@/lib/friend-cache"

export function useUser() {
  const query = useQuery({
    queryKey: ["auth", "me"],
    queryFn: userService.me,
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

  return {
    user: query.data ?? null,
    isAuthenticated: !!query.data,
    isLoading: query.isPending,
    isFetching: query.isFetching,
    error: query.error,
  }
}

export function useChangeUsername() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: userService.changeUsername,
    onSuccess: async (user) => {
      queryClient.setQueryData(["auth", "me"], user)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.find }),
        queryClient.invalidateQueries({ queryKey: ["friends"] }),
        queryClient.invalidateQueries({ queryKey: ["conversations"] }),
      ])
    },
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: userService.updateProfile,
    onSuccess: async (user) => {
      queryClient.setQueryData(["auth", "me"], user)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.find }),
        queryClient.invalidateQueries({ queryKey: ["friends"] }),
        queryClient.invalidateQueries({ queryKey: ["conversations"] }),
        queryClient.invalidateQueries({ queryKey: ["messages"] }),
      ])
    },
  })
}

export function useUploadAvatar() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: userService.uploadAvatar,
    onSuccess: async (user) => {
      queryClient.setQueryData(["auth", "me"], user)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.find }),
        queryClient.invalidateQueries({ queryKey: ["conversations"] }),
        queryClient.invalidateQueries({ queryKey: ["messages"] }),
      ])
    },
  })
}

export function useFindUser(
  query: string,
  page: number = 1,
  limit: number = 24
) {
  const keyword = query.trim()

  return useQuery({
    queryKey: [...userKeys.find, keyword, page, limit],
    queryFn: () => userService.find(keyword, page, limit),
    enabled: keyword.length > 0,
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
