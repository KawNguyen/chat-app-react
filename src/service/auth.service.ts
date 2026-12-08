import { instance } from "@/lib/axios-instance"
import type { SignInFormValues, signUpRequest } from "@/schemas/auth.schema"

export const authService = {
  signUp: async (data: signUpRequest) => {
    const res = await instance.post("/auth/sign-up", data)
    return res.data
  },

  signIn: async (data: SignInFormValues) => {
    const res = await instance.post("/auth/sign-in", data)
    return res.data
  },

  signout: async () => {
    const res = await instance.post("/auth/sign-out")
    return res.data
  },

  signoutEverywhere: async () => {
    const res = await instance.post("/auth/sign-out-everywhere")
    return res.data
  },

  changePassword: async (data: {
    currentPassword: string
    newPassword: string
  }) => {
    const res = await instance.patch("/auth/password/change", data)
    return res.data
  },
}
