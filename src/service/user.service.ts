import { instance } from "@/lib/axios-instance"
import { FindUsersResponseSchema } from "@/schemas/user.schema"

export const userService = {
  me: async () => {
    const res = await instance.get("/user/me")
    return res.data
  },

  changeUsername: async (username: string) => {
    await instance.patch("/user/username", { username })
    return userService.me()
  },

  updateProfile: async (profile: { username?: string; avatar?: File }) => {
    const formData = new FormData()
    if (profile.username !== undefined) {
      formData.append("username", profile.username)
    }
    if (profile.avatar) {
      formData.append("file", profile.avatar)
    }

    const response = await instance.patch("/user/me/profile", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    return response.data
  },

  uploadAvatar: async (file: File) => {
    const formData = new FormData()
    formData.append("file", file)
    const response = await instance.post("/user/me/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    return response.data
  },

  find: async (query: string, page = 1, limit = 24) => {
    const response = await instance.get("/user", {
      params: {
        query,
        page,
        limit,
      },
    })

    return FindUsersResponseSchema.parse(response.data)
  },
}
