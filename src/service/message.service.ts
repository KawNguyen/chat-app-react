import { instance } from "@/lib/axios-instance"
import {
  MessageListSchema,
  MessageSchema,
  MarkReadResultSchema,
  type SendMessagePayload,
} from "@/schemas/message.schema"

export interface MessagesParams {
  before?: Date
  after?: Date
  limit?: number
}

export const messageService = {
  messages: async (conversationId: string, params: MessagesParams = {}) => {
    const res = await instance.get(
      `/conversations/${conversationId}/messages`,
      {
        params,
      }
    )

    return MessageListSchema.parse(res.data).items
  },

  send: async (conversationId: string, body: SendMessagePayload) => {
    const res = await instance.post(
      `/conversations/${conversationId}/messages`,
      body
    )

    return MessageSchema.parse(res.data)
  },

  edit: async (messageId: string, content: string) => {
    const res = await instance.patch(`/messages/${messageId}`, { content })

    return MessageSchema.parse(res.data)
  },

  remove: async (messageId: string) => {
    await instance.delete(`/messages/${messageId}`)
  },

  markRead: async (conversationId: string, messageId: string) => {
    const res = await instance.post(
      `/conversations/${conversationId}/read`,
      { messageId }
    )

    return MarkReadResultSchema.parse(res.data)
  },
}
