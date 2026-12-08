import { queryClient } from "@/lib/query-client"
import type { SignInFormValues, signUpRequest } from "@/schemas/auth.schema"
import { authService } from "@/service/auth.service"
import { useMutation } from "@tanstack/react-query"

export const useAuth = () => {
  const signUp = useMutation({
    mutationFn: async (data: signUpRequest) => authService.signUp(data),
  })

  const signIn = useMutation({
    mutationFn: async (data: SignInFormValues) => authService.signIn(data),
    onSuccess: (user) => {
      queryClient.setQueryData(["auth", "me"], user)
    },
  })

  const changePassword = useMutation({
    mutationFn: authService.changePassword,
  })

  const signout = useMutation({
    mutationFn: async () => authService.signout(),
    onSuccess: () => {
      queryClient.setQueryData(["auth", "me"], null)
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "auth",
      })
    },
  })

  const signoutEverywhere = useMutation({
    mutationFn: async () => authService.signoutEverywhere(),
    onSuccess: () => {
      queryClient.setQueryData(["auth", "me"], null)
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "auth",
      })
    },
  })

  return {
    signUp,
    signIn,
    changePassword,
    signout,
    signoutEverywhere,
  }
}
