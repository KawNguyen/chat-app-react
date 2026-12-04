import { useInfiniteQuery, useMutation } from "@tanstack/react-query"
import { useMemo } from "react"

import {
  messageKeys,
  removeMessage as removeMessageFromCache,
  upsertMessage,
} from "@/lib/message-cache"
import type { SendMessagePayload } from "@/schemas/message.schema"
import { messageService } from "@/service/message.service"
import { invalidateConversationLists } from "./use-conversation"

export function useMessage(conversationId?: string) {
  const messagesQuery = useInfiniteQuery({
    queryKey: messageKeys.list(conversationId ?? ""),
    enabled: !!conversationId,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => {
      if (!conversationId) {
        throw new Error("A conversation is required to load messages.")
      }

      return messageService.messages(conversationId, {
        before: pageParam ? new Date(pageParam) : undefined,
        limit: 30,
      })
    },
    getNextPageParam: (lastPage) =>
      lastPage.length === 30
        ? lastPage[lastPage.length - 1]?.createdAt.toISOString()
        : undefined,
  })

  const sendMessage = useMutation({
    mutationFn: (body: SendMessagePayload) => {
      if (!conversationId) {
        throw new Error("A conversation is required to send a message.")
      }

      return messageService.send(conversationId, body)
    },
    onSuccess: async (message) => {
      upsertMessage(message)
      await invalidateConversationLists()
    },
  })

  const editMessage = useMutation({
    mutationFn: ({
      messageId,
      content,
    }: {
      messageId: string
      content: string
    }) => messageService.edit(messageId, content),
    onSuccess: upsertMessage,
  })

  const removeMessage = useMutation({
    mutationFn: (messageId: string) => messageService.remove(messageId),
    onSuccess: (_data, messageId) => {
      if (conversationId) {
        removeMessageFromCache(conversationId, messageId)
      }
    },
  })

  const markRead = useMutation({
    mutationFn: (messageId: string) => {
      if (!conversationId) {
        throw new Error("A conversation is required to mark messages as read.")
      }

      return messageService.markRead(conversationId, messageId)
    },
  })

  const messages = useMemo(
    () =>
      [...(messagesQuery.data?.pages ?? [])]
        .reverse()
        .flatMap((page) => [...page].reverse()),
    [messagesQuery.data?.pages]
  )

  return {
    messagesQuery,
    messages,
    sendMessage,
    editMessage,
    removeMessage,
    markRead,
  }
}
