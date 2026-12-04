import { queryClient } from "@/lib/query-client"
import type { Message } from "@/schemas/message.schema"
import type { InfiniteData } from "@tanstack/react-query"

export type MessagePages = InfiniteData<Message[], string | undefined>

export const messageKeys = {
  all: ["messages"] as const,
  list: (conversationId: string) =>
    [...messageKeys.all, conversationId] as const,
}

export function upsertMessage(message: Message) {
  queryClient.setQueryData<MessagePages>(
    messageKeys.list(message.conversationId),
    (old) => {
      if (!old) return old
      const exists = old.pages.some((page) =>
        page.some((m) => m.id === message.id)
      )
      if (exists) {
        return {
          ...old,
          pages: old.pages.map((page) =>
            page.map((m) => (m.id === message.id ? message : m))
          ),
        }
      }
      const [first = [], ...rest] = old.pages
      return { ...old, pages: [[message, ...first], ...rest] }
    }
  )
}

export function removeMessage(conversationId: string, messageId: string) {
  queryClient.setQueryData<MessagePages>(
    messageKeys.list(conversationId),
    (old) =>
      old && {
        ...old,
        pages: old.pages.map((page) => page.filter((m) => m.id !== messageId)),
      }
  )
}

export const newestCreatedAt = (data?: MessagePages) =>
  data?.pages[0]?.[0]?.createdAt
