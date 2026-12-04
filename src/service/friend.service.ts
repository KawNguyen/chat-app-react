import { instance } from "@/lib/axios-instance"
import type { FriendStatus } from "@/schemas/enum.schema"
import { FriendListSchema, FriendRequestSchema } from "@/schemas/friend.schema"

const path = "/friends"

export const FriendService = {
  list: async (params?: {
    status?: FriendStatus
    query?: string
    page?: number
    limit?: number
  }) => {
    const response = await instance.get(path, { params })
    return FriendListSchema.parse(response.data)
  },

  add: async (addresseeId: string) => {
    const response = await instance.post(`${path}/requests`, {
      addresseeId,
    })
    return FriendRequestSchema.parse(response.data)
  },

  accept: async (requestId: string) => {
    const response = await instance.post(`${path}/requests/${requestId}/accept`)
    return FriendRequestSchema.parse(response.data)
  },

  reject: async (requestId: string) => {
    const response = await instance.post(`${path}/requests/${requestId}/reject`)
    return FriendRequestSchema.parse(response.data)
  },

  // 204 No Content
  cancel: async (requestId: string) => {
    await instance.delete(`${path}/requests/${requestId}`)
  },

  // 204 No Content
  remove: async (friendId: string) => {
    await instance.delete(`${path}/${friendId}`)
  },
}
