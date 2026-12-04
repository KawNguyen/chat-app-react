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
